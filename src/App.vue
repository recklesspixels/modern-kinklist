<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import type { InKinkCategory, InKink, ExKinkCategory, ExKink } from './types/kinks';
import type { Rating } from './types/ratings';
import { getDefaultKinkContent, getDefaultRatings, getDefaultRatingName, ratingPresets, categoryPresets } from './data/default';
import { generateKinklistImages, type ImageStyle } from './util/generateImage';
import { downloadImages } from './util/downloadImage';
import { generateId } from './util/idGenerator';
import { APP_TITLE } from './version';
import { showDialog, useDialogHost } from './components/Dialogs/useDialog';

import Category from './components/Category.vue';
import Legend from './components/Legend.vue';
import DownloadButton from './components/DownloadButton.vue';
import Icon from './components/Icon.vue';
import EditCategoryDialog from './components/Dialogs/EditCategoryDialog.vue';
import ImageStyleDialog from './components/Dialogs/ImageStyleDialog.vue';
import PromptDialog from './components/Dialogs/PromptDialog.vue';
import SettingsDialog from './components/Dialogs/SettingsDialog.vue';
import StructureDialog from './components/Dialogs/StructureDialog.vue';

const { activeDialog, closeDialog } = useDialogHost();

const ratings = ref<Rating[]>(getDefaultRatings());
const categories = ref<InKinkCategory[]>([]);
const username = ref('');
const darkMode = ref(false);
const splitImages = ref(false);
const imageStyle = ref<ImageStyle | 'ask'>('classic');
const numColumns = ref(4);

// Load settings early so dark mode is applied before first paint
loadSettings();
categories.value = getDefaultKinkContent(getDefaultRatingName(ratings.value));

const columns = computed((): InKinkCategory[][] => {
  const cats = categories.value;
  const headingHeight = 108;
  const rowHeight = 27;
  const totalHeight =
    cats.length * headingHeight +
    cats.flatMap(c => c.kinks).length * rowHeight;

  const avgColHeight = totalHeight / numColumns.value;
  const cols: InKinkCategory[][] = [];
  let colHeight = 0;
  let col: InKinkCategory[] = [];
  cols.push(col);
  for (const cat of cats) {
    const catHeight = headingHeight + cat.kinks.length * rowHeight;
    if (colHeight + catHeight / 2 > avgColHeight) {
      col = [];
      cols.push(col);
      colHeight = 0;
    }
    col.push(cat);
    colHeight += catHeight;
  }
  return cols;
});

function updateNumColumns() {
  const screenWidth = Math.min(window.innerWidth, 1740);
  numColumns.value = Math.max(1, Math.floor(screenWidth / 420));
}

async function exportImage() {
  let style: ImageStyle;
  if (imageStyle.value === 'ask') {
    const result = await showDialog<ImageStyle | false>(ImageStyleDialog, {});
    if (!result) return;
    style = result;
  } else {
    style = imageStyle.value;
  }
  const canvases = generateKinklistImages(categories.value, ratings.value, username.value, splitImages.value, style);
  downloadImages(canvases);
}

function ratingScaleLabel(): string {
  const current = ratings.value;
  const preset = ratingPresets.find(p =>
    p.ratings.length === current.length &&
    p.ratings.every((r, i) => r.name === current[i].name && r.color === current[i].color),
  );
  return preset ? preset.name.toLowerCase() : 'custom';
}

function categoryPresetLabel(): string {
  const current = categories.value;
  const preset = categoryPresets.find(p => {
    const expected = p.build(getDefaultRatingName(ratings.value));
    if (expected.length !== current.length) return false;
    return expected.every((eCat, i) => {
      const cCat = current[i];
      return eCat.name === cCat.name
        && eCat.subcategories.length === cCat.subcategories.length
        && eCat.subcategories.every((s, j) => s === cCat.subcategories[j])
        && eCat.kinks.length === cCat.kinks.length
        && eCat.kinks.every((eKink, k) => eKink.name === cCat.kinks[k].name);
    });
  });
  return preset ? preset.name.toLowerCase() : 'custom';
}

function usernameSlug(): string {
  return username.value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatTimestamp(): string {
  const now = new Date();
  return now.getFullYear().toString()
    + String(now.getMonth() + 1).padStart(2, '0')
    + String(now.getDate()).padStart(2, '0')
    + String(now.getHours()).padStart(2, '0')
    + String(now.getMinutes()).padStart(2, '0')
    + String(now.getSeconds()).padStart(2, '0');
}

function downloadJson() {
  const data = {
    username: username.value,
    ratings: ratings.value,
    settings: {
      darkMode: darkMode.value,
      splitImages: splitImages.value,
      imageStyle: imageStyle.value,
    },
    categories: categories.value.map((cat): ExKinkCategory => ({
      name: cat.name,
      subcategories: cat.subcategories,
      kinks: cat.kinks.map((kink): ExKink => ({
        name: kink.name,
        ratings: kink.ratings,
        ...(kink.comment ? { comment: kink.comment } : {}),
      })),
    })),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const name = usernameSlug();
  const nameSegment = name ? `${name}-` : '';
  link.download = `kinklist-${nameSegment}${ratingScaleLabel()}-ratings-${categoryPresetLabel()}-categories-${formatTimestamp()}.json`;
  document.body.appendChild(link);
  link.click();
  requestAnimationFrame(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });
}

function loadJson() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = () => {
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        username.value = data.username || '';
        ratings.value = data.ratings || getDefaultRatings();
        if (data.settings) {
          if (typeof data.settings.darkMode === 'boolean') darkMode.value = data.settings.darkMode;
          if (typeof data.settings.splitImages === 'boolean') splitImages.value = data.settings.splitImages;
          if (['classic', 'faceoff', 'ask'].includes(data.settings.imageStyle)) imageStyle.value = data.settings.imageStyle;
          saveSettings();
        }
        categories.value = (data.categories || []).map((cat: ExKinkCategory): InKinkCategory => ({
          id: generateId(),
          name: cat.name,
          subcategories: cat.subcategories,
          kinks: cat.kinks.map((kink: ExKink): InKink => ({
            id: generateId(),
            name: kink.name,
            ratings: kink.ratings,
            ...(kink.comment ? { comment: kink.comment } : {}),
          })),
        }));
      } catch (e) {
        console.error('Failed to load kinklist data', e);
      }
    };
    reader.readAsText(file);
  };
  input.click();
}

function removeCategory(category: InKinkCategory) {
  categories.value = categories.value.filter(c => c !== category);
}

async function addKink(category: InKinkCategory) {
  const newKinkName = await showDialog<false | string>(PromptDialog, {
    title: 'Add Kink',
    inputLabel: 'Kink Name:',
    value: '',
  });
  if (newKinkName) {
    category.kinks.push({
      id: generateId(),
      name: newKinkName,
      ratings: category.subcategories.reduce((map: Record<string, string>, sub: string) => {
        return { ...map, [sub]: getDefaultRatingName(ratings.value) };
      }, {}),
    });
  }
}

function removeKink(category: InKinkCategory, kink: InKink) {
  category.kinks = category.kinks.filter(ck => ck.id !== kink.id);
}

function updateRatings(newRatings: Rating[]) {
  ratings.value = newRatings.map(r => ({ ...r }));
  for (const category of categories.value) {
    for (const kink of category.kinks) {
      kink.ratings = category.subcategories.reduce((ratingMap: Record<string, string>, subcategory) => {
        const rating = newRatings.some(nr => nr.name === kink.ratings[subcategory])
          ? kink.ratings[subcategory]
          : newRatings[0].name;
        return { ...ratingMap, [subcategory]: rating };
      }, {});
    }
  }
}

function applyRatingPreset(presetName: string) {
  const preset = ratingPresets.find(p => p.name === presetName);
  if (!preset) return;
  ratings.value = preset.ratings.map(r => ({ ...r }));
  for (const category of categories.value) {
    for (const kink of category.kinks) {
      kink.ratings = category.subcategories.reduce((map: Record<string, string>, sub: string) => {
        return { ...map, [sub]: getDefaultRatingName(ratings.value) };
      }, {});
    }
  }
}

async function showSettings() {
  await showDialog(SettingsDialog, {
    darkMode: darkMode.value,
    splitImages: splitImages.value,
    imageStyle: imageStyle.value,
  }, {
    update: ({ key, value }: { key: string; value: boolean | string }) => {
      if (key === 'darkMode') darkMode.value = value as boolean;
      else if (key === 'splitImages') splitImages.value = value as boolean;
      else if (key === 'imageStyle') imageStyle.value = value as ImageStyle | 'ask';
      saveSettings();
    },
  } as Record<string, (...args: never[]) => void>);
}

async function editStructure() {
  await showDialog(StructureDialog, {
    categories: categories.value,
    defaultRating: getDefaultRatingName(ratings.value),
  }, {
    applyCategoryPreset: (presetName: string) => {
      const preset = categoryPresets.find(p => p.name === presetName);
      if (!preset) return;
      // Splice in place to preserve the array reference shared with the dialog
      categories.value.splice(0, categories.value.length, ...preset.build(getDefaultRatingName(ratings.value)));
    },
    addCategory: async () => {
      type Result = false | Pick<InKinkCategory, 'name' | 'subcategories'>;
      const result = await showDialog<Result>(EditCategoryDialog, {});
      if (!result) {
        // Reopen the structure dialog after EditCategoryDialog closes
        editStructure();
        return;
      }
      categories.value.push({
        id: generateId(),
        name: result.name,
        subcategories: result.subcategories,
        kinks: [],
      });
      // Reopen the structure dialog after adding
      editStructure();
    },
  } as Record<string, (...args: never[]) => void>);
}

function loadSettings() {
  try {
    const saved = localStorage.getItem('kinklist-settings');
    if (saved) {
      const settings = JSON.parse(saved);
      if (typeof settings.darkMode === 'boolean') darkMode.value = settings.darkMode;
      if (typeof settings.splitImages === 'boolean') splitImages.value = settings.splitImages;
      if (['classic', 'faceoff', 'ask'].includes(settings.imageStyle)) imageStyle.value = settings.imageStyle;
    }
  } catch {
    // ignore
  }
}

function saveSettings() {
  localStorage.setItem('kinklist-settings', JSON.stringify({
    darkMode: darkMode.value,
    splitImages: splitImages.value,
    imageStyle: imageStyle.value,
  }));
}

watch(darkMode, (value) => {
  if (value) document.documentElement.classList.add('dark');
  else document.documentElement.classList.remove('dark');
}, { immediate: true });

onMounted(() => {
  document.title = APP_TITLE;
  updateNumColumns();
  window.addEventListener('resize', updateNumColumns);
});

onUnmounted(() => {
  window.removeEventListener('resize', updateNumColumns);
});
</script>

<template>
  <div class="flex flex-col gap-5 min-h-screen bg-surface-page font-sans text-text-primary">
    <!-- Sticky top: Header + Rating Scale + Kinks heading -->
    <div class="sticky top-0 z-10 flex flex-col gap-5 bg-surface-page">
      <!-- Header -->
      <header class="bg-surface-header shadow-sm">
        <div class="flex items-center gap-4 px-6 py-3 max-w-435 mx-auto flex-wrap max-lg:flex-col max-lg:items-stretch">
          <h1 class="text-lg font-medium text-text-primary whitespace-nowrap">{{ APP_TITLE }}</h1>
          <input
            v-model="username"
            type="text"
            placeholder="Enter Username"
            class="h-9 rounded-lg border border-transparent bg-black/5 dark:bg-white/10 px-3 text-base text-text-primary placeholder:text-text-secondary outline-none hover:border-border focus:border-primary focus:ring-2 focus:ring-primary/50 transition-colors"
          />
          <div class="flex-1 max-lg:hidden" />
          <div class="flex items-center gap-2 max-lg:justify-center flex-wrap">
            <button
              class="h-9 rounded-full bg-ink px-5 text-sm font-medium text-ink-contrast hover:opacity-90 transition-opacity"
              @click="loadJson()"
            >
              Load JSON
            </button>
            <button
              class="h-9 rounded-full bg-ink px-5 text-sm font-medium text-ink-contrast hover:opacity-90 transition-opacity"
              @click="downloadJson()"
            >
              Download JSON
            </button>
            <DownloadButton :label="splitImages ? 'Export Images' : 'Export Image'" @click="exportImage()" />
            <button
              class="flex items-center justify-center size-9 rounded-lg text-text-secondary hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              @click="showSettings()"
            >
              <Icon name="settings" class="size-5" />
              <span class="sr-only">Settings</span>
            </button>
          </div>
        </div>
      </header>

      <!-- Rating Scale -->
      <div class="px-6 max-w-435 w-full mx-auto -mt-1">
        <Legend :ratings="ratings" @update-ratings="updateRatings($event)" @apply-rating-preset="applyRatingPreset($event)" />
      </div>

      <!-- Kinks heading -->
      <div class="px-6 max-w-435 w-full mx-auto">
        <div class="flex items-center gap-3 py-3">
          <div class="flex-1 h-px bg-border" />
          <div class="flex items-center gap-1 -mr-1.5">
            <h2 class="text-lg font-medium text-text-primary">Kinks</h2>
            <button
              class="flex items-center justify-center size-8 rounded-md text-text-secondary opacity-50 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition"
              @click="editStructure()"
            >
              <Icon name="edit" class="size-4.5" />
              <span class="sr-only">Edit Structure</span>
            </button>
          </div>
          <div class="flex-1 h-px bg-border" />
        </div>
      </div>
    </div>

    <!-- Body -->
    <main class="flex gap-5 px-6 pb-8 max-w-435 w-full mx-auto">
      <div v-for="(col, i) in columns" :key="`col-${i}`" class="flex flex-col gap-5 flex-1">
        <Category
          v-for="category in col"
          :key="category.name"
          :category="category"
          :ratings="ratings"
          @remove-category="removeCategory(category)"
          @add-kink="addKink(category)"
          @remove-kink="removeKink(category, $event)"
        />
      </div>
    </main>

    <!-- Dialog host -->
    <Teleport to="body">
      <component
        v-if="activeDialog"
        :is="activeDialog.component"
        v-bind="activeDialog.props"
        v-on="{ ...activeDialog.listeners, close: closeDialog }"
      />
    </Teleport>
  </div>
</template>

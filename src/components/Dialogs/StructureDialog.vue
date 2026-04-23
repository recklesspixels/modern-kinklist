<script setup lang="ts">
import { ref, computed } from 'vue';
import { VueDraggable } from 'vue-draggable-plus';
import type { InKinkCategory } from '../../types/kinks';
import { categoryPresets } from '../../data/default';
import Icon from '../Icon.vue';
import Dialog from './Dialog.vue';

const props = defineProps<{
  categories: InKinkCategory[];
  defaultRating: string;
}>();

const emit = defineEmits<{
  close: [];
  applyCategoryPreset: [presetName: string];
  addCategory: [];
}>();

// Wrap the prop array in a computed with getter/setter so VueDraggable can reorder it.
// The setter splices the original array in place, preserving the parent's reactive reference.
const localCategories = computed({
  get: () => props.categories,
  set: (newOrder: InKinkCategory[]) => {
    props.categories.splice(0, props.categories.length, ...newOrder);
  },
});

const columnCount = computed(() => {
  const count = localCategories.value.length;
  if (count <= 4) return 1;
  if (count <= 10) return 2;
  return 3;
});

// Compare current categories to each preset (by structure, ignoring ids and ratings)
const matchedPresetName = computed(() => {
  const current = localCategories.value;
  const preset = categoryPresets.find(p => {
    const expected = p.build(props.defaultRating);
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
  return preset ? preset.name : '';
});

const warningMessage = ref('');
let warningTimer: ReturnType<typeof setTimeout> | null = null;

function showWarning(message: string) {
  warningMessage.value = message;
  if (warningTimer) clearTimeout(warningTimer);
  warningTimer = setTimeout(() => { warningMessage.value = ''; }, 3000);
}

// Map from VueDraggable DOM elements to category IDs for move validation
const elToCategoryId = new Map<HTMLElement, string>();

function registerKinkList(el: HTMLElement | null, categoryId: string) {
  if (el) elToCategoryId.set(el, categoryId);
}

function checkKinkMove(evt: { from: HTMLElement; to: HTMLElement }): boolean {
  const fromCatId = elToCategoryId.get(evt.from);
  const toCatId = elToCategoryId.get(evt.to);
  if (fromCatId === toCatId) return true;

  const fromCat = localCategories.value.find(c => c.id === fromCatId);
  const toCat = localCategories.value.find(c => c.id === toCatId);
  if (!fromCat || !toCat) return false;

  const match = fromCat.subcategories.length === toCat.subcategories.length &&
    fromCat.subcategories.every((s, i) => s === toCat.subcategories[i]);

  if (!match) {
    showWarning('Kinks can only be moved to a category with the same subcategories as its current category.');
    return false;
  }
  return true;
}

function onPresetChange(event: Event) {
  const select = event.target as HTMLSelectElement;
  const value = select.value;
  if (value) {
    emit('applyCategoryPreset', value);
  }
}

function onButtonClick(name: string) {
  if (name === 'ok') emit('close');
}
</script>

<template>
  <Dialog titleText="Edit Structure" :buttons="['!OK']" @button-click="onButtonClick">
    <div class="px-5 py-4 min-w-75">
      <!-- Category preset -->
      <div class="flex items-center gap-3 mb-4">
        <label for="structurepreset" class="text-base text-text-primary whitespace-nowrap">Category Preset</label>
        <select
          id="structurepreset"
          class="flex-1 rounded-lg border border-border bg-surface-card px-3 py-1.5 text-sm text-text-primary outline-none focus:ring-2 focus:ring-primary/50"
          :value="matchedPresetName"
          @change="onPresetChange"
        >
          <option v-if="!matchedPresetName" value="" disabled>Custom Preset</option>
          <option v-for="preset in categoryPresets" :key="preset.name" :value="preset.name">{{ preset.name }}</option>
        </select>
      </div>

      <!-- Warning message -->
      <div v-if="warningMessage" class="text-sm text-amber-600 dark:text-amber-400 mb-3">
        {{ warningMessage }}
      </div>

      <!-- Category list with CSS columns -->
      <VueDraggable
        v-model="localCategories"
        handle=".category-drag-handle"
        :animation="200"
        :style="{ columnCount: columnCount, columnGap: '1rem' }"
        class="min-w-0"
      >
        <div v-for="category in localCategories" :key="category.id" class="rounded-lg bg-surface-page p-2 mb-2 break-inside-avoid">
          <!-- Category header -->
          <div class="flex items-center gap-2 py-1">
            <div class="category-drag-handle flex items-center justify-center size-7 cursor-move text-text-secondary/50 hover:text-text-secondary shrink-0">
              <Icon name="drag_indicator" class="size-4" />
            </div>
            <div class="flex flex-col">
              <span class="text-sm font-medium text-text-primary">{{ category.name }}</span>
              <span class="text-xs text-text-secondary">{{ category.subcategories.join(', ') }}</span>
            </div>
          </div>

          <!-- Kink list (nested sortable) -->
          <VueDraggable
            :ref="(el: any) => registerKinkList(el?.$el ?? el, category.id)"
            v-model="category.kinks"
            group="kinks"
            handle=".kink-drag-handle"
            :animation="200"
            :move="checkKinkMove"
            class="flex flex-col gap-0.5 ml-7 min-h-4"
          >
            <div
              v-for="kink in category.kinks"
              :key="kink.id"
              class="flex items-center gap-2 py-0.5 px-1 -mx-1 rounded-md"
            >
              <div class="kink-drag-handle flex items-center justify-center size-5 cursor-move text-text-secondary/40 hover:text-text-secondary shrink-0">
                <Icon name="drag_indicator" class="size-3" />
              </div>
              <span class="text-xs text-text-primary">{{ kink.name }}</span>
            </div>
          </VueDraggable>
        </div>
      </VueDraggable>

      <!-- Add Category button -->
      <button
        class="flex items-center gap-1.5 mt-3 ml-1 text-sm text-text-secondary hover:text-text-primary transition-colors"
        @click="emit('addCategory')"
      >
        <Icon name="add" class="size-4" />
        Add Category
      </button>
    </div>
  </Dialog>
</template>

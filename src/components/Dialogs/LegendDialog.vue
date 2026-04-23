<script setup lang="ts">
import { ref, computed } from 'vue';
import { VueDraggable } from 'vue-draggable-plus';
import type { Rating } from '../../types/ratings';
import { APP_TITLE } from '../../version';
import { ratingPresets } from '../../data/default';
import Icon from '../Icon.vue';
import Dialog from './Dialog.vue';

const props = defineProps<{
  ratings: Rating[];
}>();

const emit = defineEmits<{
  close: [result: Rating[] | false];
  applyRatingPreset: [presetName: string];
}>();

const model = ref<Rating[]>(props.ratings.map(r => ({ ...r })));

const matchedPresetName = computed(() => {
  const current = model.value;
  const preset = ratingPresets.find(p =>
    p.ratings.length === current.length &&
    p.ratings.every((r, i) => r.name === current[i].name && r.color === current[i].color),
  );
  return preset ? preset.name : '';
});

function remove(index: number) {
  model.value.splice(index, 1);
}

function add() {
  model.value.push({ name: '', color: '#000000' });
}

function onPresetChange(event: Event) {
  const select = event.target as HTMLSelectElement;
  const value = select.value;
  if (!value) return;
  const preset = ratingPresets.find(p => p.name === value);
  if (!preset) return;
  // Update local model so the dialog reflects the preset immediately
  model.value = preset.ratings.map(r => ({ ...r }));
  // Also tell App.vue to apply it to the underlying data
  emit('applyRatingPreset', value);
}

function onButtonClick(name: string) {
  if (name === 'cancel') emit('close', false);
  else if (name === 'ok') emit('close', model.value.map(r => ({ ...r })).filter(r => r.name));
}
</script>

<template>
  <Dialog titleText="Edit Ratings" :buttons="['Cancel', '!OK']" @button-click="onButtonClick">
    <div class="flex flex-col gap-2 px-5 py-4 min-w-75">
      <!-- Rating preset -->
      <div class="flex items-center gap-3 mb-3">
        <label for="ratingpreset" class="text-base text-text-primary whitespace-nowrap">Rating Scale Preset</label>
        <select
          id="ratingpreset"
          class="flex-1 rounded-lg border border-border bg-surface-card px-3 py-1.5 text-sm text-text-primary outline-none focus:ring-2 focus:ring-primary/50"
          :value="matchedPresetName"
          @change="onPresetChange"
        >
          <option v-if="!matchedPresetName" value="" disabled>Custom Preset</option>
          <option v-for="preset in ratingPresets" :key="preset.name" :value="preset.name">{{ preset.name }}</option>
        </select>
      </div>

      <p class="text-sm text-text-secondary leading-relaxed mt-0">
        <strong class="text-text-primary">Warning:</strong> Though you can edit the ratings and colors for {{ APP_TITLE }},
        the current selection of colors was made to be distinguishable by people with
        colorblindness. Changing these colors is therefore discouraged.
      </p>
      <!-- Column headers -->
      <div class="flex items-center gap-2 px-1">
        <div class="size-7 shrink-0" />
        <span class="flex-1 text-xs text-text-secondary">Name</span>
        <span class="w-28 text-xs text-text-secondary">Color</span>
        <div class="size-7 shrink-0 flex items-center justify-center">
          <button
            class="flex items-center justify-center size-7 rounded-md text-text-secondary hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            @click="add()"
          >
            <Icon name="add" class="size-4" />
            <span class="sr-only">Add Rating</span>
          </button>
        </div>
      </div>
      <VueDraggable
        v-model="model"
        handle=".drag-handle"
        :animation="200"
        tag="ul"
        class="flex flex-col gap-1 p-0 m-0"
      >
        <li
          v-for="(rating, i) in model"
          :key="rating.name + rating.color + i"
          class="flex items-center gap-2 list-none rounded-lg px-1 py-1.5 -mx-1"
        >
          <div class="drag-handle flex items-center justify-center size-7 cursor-move text-text-secondary/50 hover:text-text-secondary shrink-0">
            <Icon name="drag_indicator" class="size-4" />
          </div>
          <input
            v-model="model[i].name"
            type="text"
            placeholder="Name"
            class="flex-1 rounded-lg border border-border bg-surface-card px-2 py-1.5 text-base text-text-primary outline-none focus:ring-2 focus:ring-primary/50"
          >
          <div class="flex items-center w-32 rounded-lg border border-border bg-surface-card overflow-hidden focus-within:ring-2 focus-within:ring-primary/50">
            <label
              class="flex items-center justify-center w-8 self-stretch shrink-0 cursor-pointer border-r border-border"
              :style="{ backgroundColor: model[i].color }"
            >
              <input
                type="color"
                :value="model[i].color"
                @input="model[i].color = ($event.target as HTMLInputElement).value"
                class="sr-only"
              >
            </label>
            <input
              v-model="model[i].color"
              type="text"
              placeholder="#000000"
              class="flex-1 min-w-0 border-none bg-transparent px-2 py-1.5 text-base text-text-primary outline-none"
            >
          </div>
          <button
            class="flex items-center justify-center size-7 rounded-md text-danger hover:bg-danger/10 transition-colors shrink-0"
            @click="remove(i)"
          >
            <Icon name="close" class="size-4" />
            <span class="sr-only">Remove Rating</span>
          </button>
        </li>
      </VueDraggable>
      <p class="mt-3 text-xs text-text-secondary">
        Pure black (<code>#000000</code>) and pure white (<code>#ffffff</code>) are displayed as the current theme's ink color — white in dark mode, black in light mode. The stored value and exports keep whichever you picked.
      </p>
    </div>
  </Dialog>
</template>

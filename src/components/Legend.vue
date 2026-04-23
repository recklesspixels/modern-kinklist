<script setup lang="ts">
import type { Rating } from '../types/ratings';
import { showDialog } from './Dialogs/useDialog';
import LegendDialog from './Dialogs/LegendDialog.vue';
import Icon from './Icon.vue';

const props = defineProps<{
  ratings: Rating[];
}>();

const emit = defineEmits<{
  'update-ratings': [ratings: Rating[]];
  'apply-rating-preset': [presetName: string];
}>();

async function editRatings() {
  const newRatings = await showDialog<Rating[] | false>(LegendDialog, { ratings: props.ratings }, {
    applyRatingPreset: (presetName: string) => {
      emit('apply-rating-preset', presetName);
    },
  } as Record<string, (...args: never[]) => void>);
  if (newRatings) {
    emit('update-ratings', newRatings);
  }
}
</script>

<template>
  <div class="rounded-xl bg-surface-card shadow-sm px-3 py-3 flex items-center gap-3 flex-wrap">
    <div class="flex items-center gap-1">
      <h2 class="text-lg font-medium text-text-primary whitespace-nowrap">Rating Scale</h2>
      <button
        class="flex items-center justify-center size-8 rounded-md text-text-secondary opacity-50 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition"
        @click="editRatings()"
      >
        <Icon name="edit" class="size-4.5" />
        <span class="sr-only">Edit Ratings</span>
      </button>
    </div>
    <dl class="flex gap-2 m-0 ml-auto flex-wrap max-sm:gap-y-1.5">
      <div
        v-for="(rating, index) in ratings"
        :key="`rating-${index}`"
        :style="{ '--color': rating.color === '#000000' || rating.color === '#ffffff' ? 'var(--color-ink)' : rating.color }"
        class="flex items-center gap-1.5 rounded-full border border-border bg-surface-page px-2.5 py-1"
      >
        <dt>
          <span
            class="block size-5 rounded-full border-2"
            :style="{ borderColor: 'var(--color)', backgroundColor: 'var(--color)' }"
          ></span>
        </dt>
        <dd class="text-sm text-text-primary m-0">{{ rating.name }}</dd>
      </div>
    </dl>
  </div>
</template>

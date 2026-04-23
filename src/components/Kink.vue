<script setup lang="ts">
import type { InKink, InKinkCategory } from '../types/kinks';
import type { Rating } from '../types/ratings';
import { contrastColor } from '../util/contrastColor';
import { showDialog } from './Dialogs/useDialog';
import CommentDialog from './Dialogs/CommentDialog.vue';
import PromptDialog from './Dialogs/PromptDialog.vue';
import Icon from './Icon.vue';

const props = defineProps<{
  kink: InKink;
  category: InKinkCategory;
  ratings: Rating[];
}>();

const emit = defineEmits<{
  remove: [];
}>();

async function edit() {
  const result = await showDialog<string | false>(PromptDialog, {
    title: 'Edit Kink',
    inputLabel: 'Kink Name:',
    value: props.kink.name,
  });
  if (result !== false) {
    if (!result) emit('remove');
    else props.kink.name = result;
  }
}

async function addComment() {
  await showDialog(CommentDialog, { category: props.category, kink: props.kink });
  if (!props.kink.comment?.trim()) {
    props.kink.comment = undefined;
  }
}
</script>

<template>
  <section class="group relative grid grid-cols-[1fr_auto] grid-rows-[auto_auto] gap-x-2 gap-y-1 px-3 py-3.5 isolate">
    <!-- Hover highlight -->
    <div class="absolute inset-0 -z-10 bg-black/3 dark:bg-white/3 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

    <!-- Name -->
    <header class="flex items-center col-start-1 row-start-1">
      <h3 class="text-[15px] font-medium text-text-primary">{{ kink.name }}</h3>
    </header>

    <!-- Actions -->
    <div class="flex gap-0.5 col-start-2 row-start-1">
      <button
        @click="addComment()"
        :class="[
          'relative flex items-center justify-center size-5 rounded-[5px] transition-opacity',
          kink.comment
            ? 'bg-amber-400 text-amber-900 opacity-100'
            : 'bg-gray-400 text-white opacity-0 group-hover:opacity-100'
        ]"
      >
        <Icon name="chat_bubble_filled" class="size-3.5" />
        <span class="sr-only">{{ kink.comment ? 'Edit Comment' : 'Add Comment' }}</span>
      </button>
      <button
        @click="edit()"
        class="relative flex items-center justify-center size-5 rounded-[5px] bg-blue-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Icon name="edit" class="size-3.5" />
        <span class="sr-only">Edit Kink</span>
      </button>
      <button
        @click="emit('remove')"
        class="relative flex items-center justify-center size-5 rounded-[5px] bg-red-400 text-white opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Icon name="close" class="size-3.5" />
        <span class="sr-only">Remove Kink</span>
      </button>
    </div>

    <!-- Ratings -->
    <div class="flex gap-6 col-span-2 row-start-2">
      <div v-for="subcategory in category.subcategories" :key="subcategory" class="flex flex-col gap-1.5">
        <div v-if="category.subcategories.length > 1" class="text-xs text-text-secondary">{{ subcategory }}</div>
        <div class="flex gap-1">
          <div
            v-for="rating in ratings"
            :key="`kink:${kink.name}-sub:${subcategory}-${rating.name}`"
            :style="{
              '--color': rating.color === '#000000' || rating.color === '#ffffff' ? 'var(--color-ink)' : rating.color,
              '--check-color': rating.color === '#000000' || rating.color === '#ffffff' ? 'var(--color-ink-contrast)' : contrastColor(rating.color),
            }"
          >
            <label
              :title="rating.name"
              class="relative block size-5.5 cursor-pointer rounded-full border-2 transition-colors"
              :style="{
                borderColor: 'var(--color)',
                backgroundColor: kink.ratings[subcategory] === rating.name ? 'var(--color)' : 'transparent',
              }"
            >
              <input
                v-model="kink.ratings[subcategory]"
                :value="rating.name"
                :name="`${category.name}-kink:${kink.name}-sub:${subcategory}`"
                type="radio"
                class="hidden"
              />
              <Icon
                v-if="kink.ratings[subcategory] === rating.name"
                name="check_small"
                class="absolute inset-0 size-full pointer-events-none"
                :style="{ color: 'var(--check-color)' }"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

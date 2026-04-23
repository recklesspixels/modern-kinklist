<script setup lang="ts">
import type { InKink, InKinkCategory } from '../types/kinks';
import type { Rating } from '../types/ratings';
import { getDefaultRatingName } from '../data/default';
import { showDialog } from './Dialogs/useDialog';
import EditCategoryDialog from './Dialogs/EditCategoryDialog.vue';
import Kink from './Kink.vue';
import Icon from './Icon.vue';

const props = defineProps<{
  category: InKinkCategory;
  ratings: Rating[];
}>();

const emit = defineEmits<{
  'remove-category': [];
  'add-kink': [];
  'remove-kink': [kink: InKink];
}>();

async function editCategory() {
  type Result = false | Pick<InKinkCategory, 'name' | 'subcategories'>;
  const result = await showDialog<Result>(EditCategoryDialog, {
    category: props.category,
  });
  if (!result) return;

  props.category.name = result.name;
  props.category.subcategories = result.subcategories;
  props.category.kinks = props.category.kinks.map((kink): InKink => ({
    ...kink,
    ratings: result.subcategories.reduce((ratings: Record<string, string>, subcategory) => ({
      ...ratings,
      [subcategory]: kink.ratings[subcategory] || getDefaultRatingName(props.ratings),
    }), {}),
  }));
}
</script>

<template>
  <section class="rounded-xl bg-surface-card shadow-sm pb-2">
    <header class="flex items-center gap-1 px-3 pt-4 pb-3 border-b border-border">
      <h2 class="flex-1 text-base font-medium text-text-primary">{{ category.name }}</h2>
      <button
        class="flex items-center justify-center size-8 rounded-md text-text-secondary opacity-50 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition"
        @click="emit('add-kink')"
      >
        <Icon name="add" class="size-4.5" />
        <span class="sr-only">Add Kink</span>
      </button>
      <button
        class="flex items-center justify-center size-8 rounded-md text-text-secondary opacity-50 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition"
        @click="editCategory()"
      >
        <Icon name="edit" class="size-4.5" />
        <span class="sr-only">Edit Category</span>
      </button>
      <button
        class="flex items-center justify-center size-8 rounded-md text-text-secondary opacity-50 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition"
        @click="emit('remove-category')"
      >
        <Icon name="close" class="size-4.5" />
        <span class="sr-only">Remove Category</span>
      </button>
    </header>
    <div class="flex flex-col">
      <Kink
        v-for="kink in category.kinks"
        :key="`${category.id}-${kink.id}`"
        :kink="kink"
        :category="category"
        :ratings="ratings"
        @remove="emit('remove-kink', kink)"
      />
    </div>
  </section>
</template>

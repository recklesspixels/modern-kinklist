<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import type { InKinkCategory } from '../../types/kinks';
import Icon from '../Icon.vue';
import Dialog from './Dialog.vue';

const props = defineProps<{
  category?: InKinkCategory;
}>();

const emit = defineEmits<{
  close: [result: Pick<InKinkCategory, 'name' | 'subcategories'> | false];
}>();

const input = ref<HTMLInputElement | null>(null);
const categoryName = ref(props.category?.name ?? '');
const subcategories = ref(props.category?.subcategories.slice() ?? ['General']);

const title = computed(() => props.category ? 'Edit Category' : 'New Category');

function addSubcategory() {
  subcategories.value.push('');
}

function removeSubcategory(index: number) {
  subcategories.value.splice(index, 1);
}

function onButtonClick(name: string) {
  if (name === 'cancel') {
    emit('close', false);
  } else if (name === 'ok') {
    emit('close', {
      name: categoryName.value,
      subcategories: subcategories.value,
    });
  }
}

onMounted(() => {
  input.value?.focus();
});
</script>

<template>
  <Dialog :titleText="title" :buttons="['Cancel', '!OK']" @button-click="onButtonClick">
    <div class="flex flex-col gap-2 px-5 py-4 w-75">
      <div class="flex flex-col gap-1">
        <label for="NameInput" class="text-sm text-text-secondary">Category Name:</label>
        <input
          id="NameInput"
          ref="input"
          v-model="categoryName"
          type="text"
          class="rounded-lg border border-border bg-surface-card px-3 py-2 text-base text-text-primary outline-none focus:ring-2 focus:ring-primary/50"
        >
      </div>

      <div class="flex items-center gap-2 mt-3">
        <span class="flex-1 text-sm text-text-secondary">Subcategories</span>
        <button
          class="flex items-center justify-center size-7 rounded-md text-text-secondary hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          @click="addSubcategory()"
        >
          <Icon name="add" class="size-4" />
          <span class="sr-only">Add Subcategory</span>
        </button>
      </div>
      <ul class="flex flex-col gap-2 p-0 m-0">
        <li v-for="(_, i) in subcategories" :key="`subcategory-${i}`" class="flex gap-2 list-none">
          <input
            v-model="subcategories[i]"
            class="flex-1 rounded-lg border border-border bg-surface-card px-3 py-2 text-base text-text-primary outline-none focus:ring-2 focus:ring-primary/50"
          >
          <button
            class="flex items-center justify-center size-8 rounded-md text-text-secondary hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            @click="removeSubcategory(i)"
          >
            <Icon name="close" class="size-4" />
            <span class="sr-only">Remove Subcategory</span>
          </button>
        </li>
      </ul>
    </div>
  </Dialog>
</template>

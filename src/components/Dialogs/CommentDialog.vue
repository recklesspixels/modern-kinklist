<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import type { InKink, InKinkCategory } from '../../types/kinks';
import Dialog from './Dialog.vue';

const props = defineProps<{
  category: InKinkCategory;
  kink: InKink;
}>();

const emit = defineEmits<{
  close: [];
}>();

const textarea = ref<HTMLTextAreaElement | null>(null);
const commentText = ref(props.kink.comment || '');

const isExisting = computed(() => !!props.kink.comment);

const dialogButtons = computed(() => {
  if (isExisting.value) return ['-Delete', 'Cancel', '!OK'];
  return ['Cancel', '!OK'];
});

function onButtonClick(name: string) {
  if (name === 'cancel') {
    emit('close');
  } else if (name === 'ok') {
    props.kink.comment = commentText.value.trim() || undefined;
    emit('close');
  } else if (name === 'delete') {
    props.kink.comment = undefined;
    emit('close');
  }
}

onMounted(() => {
  textarea.value?.focus();
});
</script>

<template>
  <Dialog
    :titleText="`Comment for ${category.name}: ${kink.name}`"
    :buttons="dialogButtons"
    @button-click="onButtonClick"
  >
    <div class="px-5 py-4">
      <textarea
        ref="textarea"
        v-model="commentText"
        class="w-full min-w-100 h-25 rounded-lg border border-border bg-surface-card px-3 py-2 text-base text-text-primary font-sans outline-none focus:ring-2 focus:ring-primary/50 resize-y"
      />
    </div>
  </Dialog>
</template>

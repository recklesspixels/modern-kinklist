<script setup lang="ts">
import { ref, onMounted } from 'vue';
import Dialog from './Dialog.vue';

const props = defineProps<{
  title: string;
  inputLabel: string;
  value: string;
}>();

const emit = defineEmits<{
  close: [result: string | false];
}>();

const input = ref<HTMLInputElement | null>(null);
const model = ref(props.value);

function onButtonClick(name: string) {
  if (name === 'cancel') emit('close', false);
  else if (name === 'ok') emit('close', model.value);
}

onMounted(() => {
  input.value?.focus();
});
</script>

<template>
  <Dialog :titleText="title" :buttons="['Cancel', '!OK']" @button-click="onButtonClick">
    <div class="flex flex-col gap-1 px-5 py-4 w-75">
      <label for="PromptInput" class="text-sm text-text-secondary">{{ inputLabel }}</label>
      <input
        id="PromptInput"
        ref="input"
        v-model="model"
        type="text"
        class="rounded-lg border border-border bg-surface-card px-3 py-2 text-base text-text-primary outline-none focus:ring-2 focus:ring-primary/50"
        @keydown.enter="emit('close', model)"
      >
    </div>
  </Dialog>
</template>

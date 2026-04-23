<script setup lang="ts">
import { computed } from 'vue';
import {
  Dialog as HDialog,
  DialogPanel,
  DialogTitle,
  TransitionRoot,
  TransitionChild,
} from '@headlessui/vue';

interface DialogButton {
  text: string;
  variant: 'primary' | 'secondary' | 'danger';
  align: 'left' | 'right';
}

const props = defineProps<{
  titleText: string;
  buttons?: string[];
}>();

const emit = defineEmits<{
  'button-click': [name: string];
}>();

const parsedButtons = computed<DialogButton[]>(() => {
  if (!props.buttons) return [];
  return props.buttons.map((raw): DialogButton => {
    if (raw.startsWith('!')) {
      return { text: raw.slice(1), variant: 'primary', align: 'right' };
    }
    if (raw.startsWith('-')) {
      return { text: raw.slice(1), variant: 'danger', align: 'left' };
    }
    return { text: raw, variant: 'secondary', align: 'right' };
  });
});

const leftButtons = computed(() => parsedButtons.value.filter(b => b.align === 'left'));
const rightButtons = computed(() => parsedButtons.value.filter(b => b.align === 'right'));

const buttonClasses: Record<string, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'border border-border bg-surface-card text-text-primary hover:bg-black/5 dark:hover:bg-white/10',
  danger: 'bg-danger text-white hover:bg-danger-hover',
};
</script>

<template>
  <TransitionRoot appear :show="true">
    <HDialog class="relative z-1000" @close="() => {}">
      <!-- Backdrop -->
      <div class="fixed top-0 left-0 h-full w-screen bg-black/40 backdrop-blur-sm" />

      <!-- Panel -->
      <div class="fixed top-0 left-0 h-full w-screen flex items-center justify-center p-4">
        <TransitionChild
          enter="duration-200 ease-out"
          enter-from="opacity-0 scale-95"
          enter-to="opacity-100 scale-100"
          leave="duration-150 ease-in"
          leave-from="opacity-100 scale-100"
          leave-to="opacity-0 scale-95"
        >
          <DialogPanel
            class="relative max-h-[calc(100vh-60px)] min-w-65 max-w-200 flex flex-col rounded-2xl bg-surface-dialog text-text-primary shadow-xl"
          >
            <div class="flex items-center px-5 pt-5 pb-4 border-b border-border shrink-0">
              <DialogTitle class="flex-1 text-lg font-medium leading-tight">
                {{ titleText }}
              </DialogTitle>
            </div>
            <div class="overflow-y-auto">
              <slot />
            </div>
            <div v-if="buttons?.length" class="flex items-center gap-2 px-5 py-4 shrink-0 border-t border-border">
              <button
                v-for="button in leftButtons"
                :key="button.text"
                :class="['rounded-lg px-4 py-2 text-sm font-medium transition-colors', buttonClasses[button.variant]]"
                @click="emit('button-click', button.text.toLowerCase())"
              >
                {{ button.text }}
              </button>
              <div class="flex-1" />
              <button
                v-for="button in rightButtons"
                :key="button.text"
                :class="['rounded-lg px-4 py-2 text-sm font-medium transition-colors', buttonClasses[button.variant]]"
                @click="emit('button-click', button.text.toLowerCase())"
              >
                {{ button.text }}
              </button>
            </div>
          </DialogPanel>
        </TransitionChild>
      </div>
    </HDialog>
  </TransitionRoot>
</template>

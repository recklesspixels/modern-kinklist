<script setup lang="ts">
defineProps<{
  label?: string;
}>();

const emit = defineEmits<{
  click: [];
}>();
</script>

<template>
  <button
    class="inline-flex items-center justify-center h-9 rounded-full bg-ink px-5 text-sm font-medium text-ink-contrast hover:opacity-90 transition-opacity"
    @click="emit('click')"
  >
    {{ label ?? 'Download Image' }}
  </button>
</template>

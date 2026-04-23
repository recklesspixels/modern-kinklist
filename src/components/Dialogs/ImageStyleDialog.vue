<script setup lang="ts">
import { ref } from 'vue';
import Dialog from './Dialog.vue';

const emit = defineEmits<{
  close: [result: 'classic' | 'faceoff' | false];
}>();

const selected = ref<'classic' | 'faceoff'>('classic');

function onButtonClick(name: string) {
  if (name === 'cancel') emit('close', false);
  else if (name === 'ok') emit('close', selected.value);
}
</script>

<template>
  <Dialog titleText="Image Style" :buttons="['Cancel', '!OK']" @button-click="onButtonClick">
    <div class="flex flex-col gap-3 px-5 py-4 min-w-55">
      <label class="flex items-center gap-2 text-base text-text-primary cursor-pointer">
        <input v-model="selected" type="radio" value="classic" name="imageStyle" class="accent-primary">
        Classic
      </label>
      <label class="flex items-center gap-2 text-base text-text-primary cursor-pointer">
        <input v-model="selected" type="radio" value="faceoff" name="imageStyle" class="accent-primary">
        Face-Off
      </label>
    </div>
  </Dialog>
</template>

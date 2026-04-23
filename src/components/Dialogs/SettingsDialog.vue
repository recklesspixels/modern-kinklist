<script setup lang="ts">
import { ref } from 'vue';
import { Switch } from '@headlessui/vue';
import Dialog from './Dialog.vue';

const props = defineProps<{
  darkMode: boolean;
  splitImages: boolean;
  imageStyle: 'classic' | 'faceoff' | 'ask';
}>();

const emit = defineEmits<{
  close: [];
  update: [payload: { key: string; value: boolean | string }];
}>();

const localDarkMode = ref(props.darkMode);
const localSplitImages = ref(props.splitImages);
const localImageStyle = ref(props.imageStyle);

function updateSetting(key: string, value: boolean | string) {
  if (key === 'darkMode') localDarkMode.value = value as boolean;
  else if (key === 'splitImages') localSplitImages.value = value as boolean;
  else if (key === 'imageStyle') localImageStyle.value = value as 'classic' | 'faceoff' | 'ask';
  emit('update', { key, value });
}

function onButtonClick(name: string) {
  if (name === 'ok') emit('close');
}
</script>

<template>
  <Dialog titleText="Settings" :buttons="['!OK']" @button-click="onButtonClick">
    <div class="px-5 py-4 min-w-75 space-y-5">
      <!-- Appearance -->
      <div>
        <h3 class="text-sm font-medium text-text-primary mb-3">Appearance</h3>
        <div class="flex items-center justify-between rounded-lg bg-surface-page px-3 py-2.5">
          <span class="text-sm text-text-primary">Dark Mode</span>
          <Switch
            :model-value="localDarkMode"
            @update:model-value="updateSetting('darkMode', $event)"
            :class="localDarkMode ? 'bg-primary' : 'bg-black/20 dark:bg-white/20'"
            class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            <span
              :class="localDarkMode ? 'translate-x-5' : 'translate-x-0.5'"
              class="pointer-events-none mt-0.5 inline-block size-5 rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out"
            />
          </Switch>
        </div>
      </div>

      <!-- Image Export -->
      <div>
        <h3 class="text-sm font-medium text-text-primary mb-3">Image Export</h3>
        <div class="space-y-2">
          <div class="flex items-center justify-between rounded-lg bg-surface-page px-3 py-2.5">
            <span class="text-sm text-text-primary">Split Image Export (2 Pages)</span>
            <Switch
              :model-value="localSplitImages"
              @update:model-value="updateSetting('splitImages', $event)"
              :class="localSplitImages ? 'bg-primary' : 'bg-black/20 dark:bg-white/20'"
              class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <span
                :class="localSplitImages ? 'translate-x-5' : 'translate-x-0.5'"
                class="pointer-events-none mt-0.5 inline-block size-5 rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out"
              />
            </Switch>
          </div>

          <div class="flex items-center gap-3 rounded-lg bg-surface-page px-3 py-2.5">
            <span class="text-sm text-text-primary">Image Style</span>
            <div class="flex items-center gap-3 ml-auto">
              <label class="flex items-center gap-1.5 text-sm text-text-primary cursor-pointer">
                <input type="radio" name="imageStyle" value="classic" :checked="localImageStyle === 'classic'" @change="updateSetting('imageStyle', 'classic')" class="accent-primary">
                Classic
              </label>
              <label class="flex items-center gap-1.5 text-sm text-text-primary cursor-pointer">
                <input type="radio" name="imageStyle" value="faceoff" :checked="localImageStyle === 'faceoff'" @change="updateSetting('imageStyle', 'faceoff')" class="accent-primary">
                Face-Off
              </label>
              <label class="flex items-center gap-1.5 text-sm text-text-primary cursor-pointer">
                <input type="radio" name="imageStyle" value="ask" :checked="localImageStyle === 'ask'" @change="updateSetting('imageStyle', 'ask')" class="accent-primary">
                Ask Each Time
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Dialog>
</template>

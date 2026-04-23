<script setup lang="ts">
import Dialog from './Dialog.vue';

const emit = defineEmits<{
  close: [];
}>();

function onButtonClick(name: string) {
  if (name === 'ok') emit('close');
}
</script>

<template>
  <Dialog titleText="About" :buttons="['!OK']" @button-click="onButtonClick">
    <div class="w-[min(80vw,650px)] min-w-100 px-5 py-4 text-sm leading-relaxed text-text-primary">
      <p class="mt-0">
        Kinklist was created by Goctionni to help people easily and quickly communicate their
        preferences. It is open source under the MIT license. You are thus free modify source
        code in any way you wish. Credit is appreciated but not required.
      </p>
      <p>
        If you have questions about kinklist, or suggestions, you can leave me a message on
        Reddit (/u/Goctionni) or an issue on Github. I always enjoy hearing of people using
        things I made, so if you're using Kinklist for your community- hearing about that is
        also just lovely.
      </p>
      <ul class="space-y-1">
        <li><a href="https://github.com/Goctionni/kinklist-v2" target="_blank" class="text-primary hover:underline">Github</a></li>
        <li><a href="https://www.reddit.com/user/Goctionni/" target="_blank" class="text-primary hover:underline">reddit.com/u/Goctionni</a></li>
        <li>Discord: Goctionni#9137</li>
      </ul>
    </div>
  </Dialog>
</template>

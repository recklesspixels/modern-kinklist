import { shallowRef, type Component } from 'vue';

interface DialogState {
  component: Component;
  props: Record<string, unknown>;
  listeners: Record<string, (...args: never[]) => void>;
  resolve: (value: unknown) => void;
}

const activeDialog = shallowRef<DialogState | null>(null);

export function showDialog<T = void>(
  component: Component,
  props: Record<string, unknown> = {},
  listeners: Record<string, (...args: never[]) => void> = {},
): Promise<T> {
  return new Promise((resolve) => {
    activeDialog.value = {
      component,
      props,
      listeners,
      resolve: resolve as (value: unknown) => void,
    };
  });
}

export function useDialogHost() {
  function closeDialog(result?: unknown) {
    if (activeDialog.value) {
      activeDialog.value.resolve(result);
      activeDialog.value = null;
    }
  }
  return { activeDialog, closeDialog };
}

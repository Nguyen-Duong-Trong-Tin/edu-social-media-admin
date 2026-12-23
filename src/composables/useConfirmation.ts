import { ref } from 'vue';

export interface IConfirmation {
  title: string;
  description: string;
  confirmText: string;
  dangerous: boolean;
  // Asks for a reason under this label
  reasonLabel?: string;
  action: (reason: string) => Promise<unknown>;
}

// One ConfirmDialog for several questions: <ConfirmDialog v-model:open="isOpen" v-bind="confirmation" />
export const useConfirmation = () => {
  const isOpen = ref(false);
  const confirmation = ref<IConfirmation>({
    title: '', description: '', confirmText: '', dangerous: false, action: async () => { },
  });

  const ask = (value: IConfirmation) => {
    confirmation.value = value;
    isOpen.value = true;
  };

  return { isOpen, confirmation, ask };
};

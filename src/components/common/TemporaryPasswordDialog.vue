<template>
  <BaseDialog :open="!!password" title="Mật khẩu tạm" keepOnOutsideClick
    :description="`Gửi mật khẩu này cho ${owner}. Mọi thiết bị của họ đã bị đăng xuất.`" @update:open="forget">
    <div class="flex flex-col gap-3 px-6 py-4">
      <div class="flex items-center gap-2">
        <input ref="passwordInput" :value="password" readonly aria-label="Mật khẩu tạm"
          class="h-10 min-w-0 flex-1 rounded-md border border-input bg-neutral-50 px-3 font-mono text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          @focus="passwordInput?.select()" />
        <Button variant="outline" class="h-10" @click="copy">
          <component :is="isCopied ? Check : Copy" class="size-4" aria-hidden="true" />
          {{ isCopied ? 'Đã sao chép' : 'Sao chép' }}
        </Button>
      </div>
      <p class="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">Mật khẩu này chỉ hiện một lần.</p>
    </div>
    <div class="flex justify-end border-t border-neutral-100 px-6 py-4">
      <Button @click="forget">Xong</Button>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { Check, Copy } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { Button } from '@/components/ui/button';
import BaseDialog from './BaseDialog.vue';

// The password only lives here, until the dialog closes
const password = ref('');
const owner = ref('');
const isCopied = ref(false);
const passwordInput = useTemplateRef('passwordInput');

const show = (ownerName: string, temporaryPassword: string) => {
  isCopied.value = false;
  owner.value = ownerName;
  password.value = temporaryPassword;
};
defineExpose({ show });

const copy = async () => {
  try {
    await navigator.clipboard.writeText(password.value);
    isCopied.value = true;
  } catch {
    passwordInput.value?.select();
    toast.error('Trình duyệt không cho sao chép. Hãy nhấn Ctrl+C hoặc ⌘C.');
  }
};

const forget = () => { password.value = ''; };
</script>

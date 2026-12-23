<template>
  <DropdownMenuRoot v-if="account" :modal="false">
    <DropdownMenuTrigger
      class="flex shrink-0 items-center gap-2 rounded-lg p-1 text-left outline-none transition-colors hover:bg-neutral-100 focus-visible:ring-3 focus-visible:ring-ring/50"
      aria-label="Tài khoản của tôi">
      <UserAvatar :name="account.fullName" :src="account.avatar" />
      <span class="hidden flex-col leading-tight md:flex">
        <span class="text-sm font-semibold text-neutral-800">{{ account.fullName }}</span>
        <span class="text-xs text-neutral-500">{{ account.roleName }}</span>
      </span>
      <ChevronDown class="size-4 text-neutral-500" aria-hidden="true" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent align="end" :side-offset="6"
        class="z-40 w-60 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg">
        <DropdownMenuLabel class="border-b border-neutral-100 px-2.5 pb-2 pt-1 mb-1.5">
          <span class="block truncate text-sm font-semibold text-neutral-800">{{ account.fullName }}</span>
          <span class="block truncate text-xs font-normal text-neutral-500">{{ account.userName }} · {{ account.roleName
          }}</span>
        </DropdownMenuLabel>
        <DropdownMenuItem v-for="item in items" :key="item.label"
          class="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm outline-none data-[highlighted]:bg-neutral-100"
          :class="item.isDangerous ? 'text-red-600' : 'text-neutral-700'" @select="item.onSelect">
          <component :is="item.icon" class="size-4" aria-hidden="true" /> {{ item.label }}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>

  <FormDialog v-model:open="isRenaming" title="Đổi tên hiển thị"
    description="Tên này hiện trên trang quản trị và trong nhật ký thao tác." :action="rename">
    <FormField v-slot="{ id }" label="Tên hiển thị" required>
      <Input :id="id" v-model="fullName" required maxlength="100" />
    </FormField>
  </FormDialog>

  <FormDialog v-model:open="isChangingPassword" title="Đổi mật khẩu" submitText="Đổi mật khẩu"
    description="Các thiết bị khác đang đăng nhập bằng tài khoản này sẽ bị đăng xuất." :action="changePassword">
    <FormField v-slot="{ id }" label="Mật khẩu hiện tại" required>
      <Input :id="id" v-model="passwords.current" type="password" required autocomplete="current-password" />
    </FormField>
    <FormField v-slot="{ id }" label="Mật khẩu mới" hint="Ít nhất 8 ký tự." required>
      <Input :id="id" v-model="passwords.next" type="password" required minlength="8"
        autocomplete="new-password" />
    </FormField>
    <FormField v-slot="{ id }" label="Nhập lại mật khẩu mới" required>
      <Input :id="id" v-model="passwords.repeated" type="password" required autocomplete="new-password" />
    </FormField>
  </FormDialog>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import {
  DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger,
} from 'reka-ui';
import { ChevronDown, KeyRound, LogOut, PenLine } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { changePasswordApi, loginAuthApi, logoutAuthApi, updateProfileApi } from '@/apis/auth';
import FormDialog, { FormError } from '@/components/common/FormDialog.vue';
import FormField from '@/components/common/FormField.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { Input } from '@/components/ui/input';
import { useAccount } from '@/composables/useAccount';
import { clearSession, LOGIN_PATH, saveSession } from '@/utils/session';

const { account, set } = useAccount();

const isRenaming = ref(false);
const isChangingPassword = ref(false);
const fullName = ref('');
const passwords = reactive({ current: '', next: '', repeated: '' });

const rename = async () => {
  const { data } = await updateProfileApi({ fullName: fullName.value.trim() });
  set(data);
  toast.success('Đã đổi tên hiển thị.');
};

const changePassword = async () => {
  if (passwords.next !== passwords.repeated) throw new FormError('Mật khẩu nhập lại không khớp.');
  const userName = account.value!.userName;
  await changePasswordApi({ currentPassword: passwords.current, newPassword: passwords.next });
  // That ended every session, this one too
  const { data } = await loginAuthApi({ userName, password: passwords.next });
  saveSession(data.accessToken, data.refreshToken);
  toast.success('Đã đổi mật khẩu.');
};

const logout = async () => {
  try {
    await logoutAuthApi();
  } catch {
    // The token may already be revoked; the session on this device still ends
  }
  clearSession();
  window.location.assign(LOGIN_PATH);
};

const items = [
  {
    label: 'Đổi tên hiển thị', icon: PenLine, isDangerous: false, onSelect: () => {
      fullName.value = account.value?.fullName ?? '';
      isRenaming.value = true;
    },
  },
  {
    label: 'Đổi mật khẩu', icon: KeyRound, isDangerous: false, onSelect: () => {
      Object.assign(passwords, { current: '', next: '', repeated: '' });
      isChangingPassword.value = true;
    },
  },
  { label: 'Đăng xuất', icon: LogOut, isDangerous: true, onSelect: logout },
];
</script>

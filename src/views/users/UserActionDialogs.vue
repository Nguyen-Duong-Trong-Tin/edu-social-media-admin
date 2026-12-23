<template>
  <FormDialog v-model:open="isFormOpen" :title="editedUser ? 'Sửa người dùng' : 'Thêm người dùng'"
    :submitText="editedUser ? 'Lưu' : 'Thêm'" :action="saveForm">
    <FormField v-slot="{ id }" label="Họ tên" required>
      <Input :id="id" v-model="form.fullName" maxlength="100" required />
    </FormField>
    <template v-if="!editedUser">
      <FormField v-slot="{ id }" label="Email" required>
        <Input :id="id" v-model="form.email" type="email" maxlength="255" autocomplete="off" required />
      </FormField>
      <FormField v-slot="{ id }" label="Mật khẩu" required
        hint="Ít nhất 8 ký tự. Hãy gửi cho người dùng và nhắc họ đổi sau khi đăng nhập.">
        <Input :id="id" v-model="form.password" type="password" minlength="8" autocomplete="new-password" required />
      </FormField>
    </template>
    <FormField v-slot="{ id }" label="Giới thiệu">
      <Textarea :id="id" v-model="form.bio" rows="3" />
    </FormField>
  </FormDialog>

  <FormDialog v-model:open="isLockOpen" :title="`Khoá ${nameOf(targets)}?`" submitText="Khoá" dangerous :action="lock">
    <LockFields v-model:days="lockDays" v-model:reason="lockReason" />
  </FormDialog>

  <ConfirmDialog v-model:open="isConfirmOpen" :title="confirmation.title" :description="confirmation.description"
    :confirmText="confirmation.confirmText" :dangerous="confirmation.isDangerous" :action="confirmation.action" />

  <BaseDialog :open="!!temporaryPassword" title="Mật khẩu tạm" keepOnOutsideClick
    :description="`Gửi mật khẩu này cho ${passwordOwner}. Mọi thiết bị của họ đã bị đăng xuất.`"
    @update:open="forgetPassword">
    <div class="flex flex-col gap-3 px-6 py-4">
      <div class="flex items-center gap-2">
        <input ref="passwordInput" :value="temporaryPassword" readonly aria-label="Mật khẩu tạm"
          class="h-10 min-w-0 flex-1 rounded-md border border-input bg-neutral-50 px-3 font-mono text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          @focus="passwordInput?.select()" />
        <Button variant="outline" class="h-10" @click="copyPassword">
          <component :is="isCopied ? Check : Copy" class="size-4" aria-hidden="true" />
          {{ isCopied ? 'Đã sao chép' : 'Sao chép' }}
        </Button>
      </div>
      <p class="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">Mật khẩu này chỉ hiện một lần.</p>
    </div>
    <div class="flex justify-end border-t border-neutral-100 px-6 py-4">
      <Button @click="forgetPassword">Xong</Button>
    </div>
  </BaseDialog>

  <BulkResultDialog ref="bulkResult" />
</template>

<script setup lang="ts">
import { reactive, ref, useTemplateRef } from 'vue';
import { Check, Copy, KeyRound, Lock, LockOpen, LogOut, Pencil, Trash2 } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import {
  bulkUsersApi, createUserApi, deleteUserApi, forceLogoutUserApi, lockUserApi, resetUserPasswordApi, unlockUserApi,
  updateUserApi,
} from '@/apis/users';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import BaseDialog from '@/components/common/BaseDialog.vue';
import BulkResultDialog from '@/components/common/BulkResultDialog.vue';
import FormDialog from '@/components/common/FormDialog.vue';
import FormField from '@/components/common/FormField.vue';
import LockFields from '@/components/common/LockFields.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DEFAULT_LOCK_DAYS } from '@/configs/locks';
import type { IRowAction } from '@/interfaces/ui';
import type { IUser, IUserBulk } from '@/interfaces/users';
import { formatNumber } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';

type NamedUser = Pick<IUser, 'id' | 'fullName'>;

// Everything an admin can do to users, for the list and for the page of one user
const emit = defineEmits<{ changed: []; deleted: [] }>();

const nameOf = (users: NamedUser[]) =>
  users.length === 1 ? users[0]!.fullName : `${formatNumber(users.length)} người dùng`;

// Add and edit
const isFormOpen = ref(false);
const editedUser = ref<IUser | null>(null);
const form = reactive({ fullName: '', email: '', password: '', bio: '' });

const openForm = (user: IUser | null) => {
  editedUser.value = user;
  Object.assign(form, { fullName: user?.fullName ?? '', email: '', password: '', bio: user?.bio ?? '' });
  isFormOpen.value = true;
};

const saveForm = async () => {
  const fullName = form.fullName.trim();
  const bio = form.bio.trim();
  if (editedUser.value) {
    await updateUserApi(editedUser.value.id, { fullName, bio });
    toast.success('Đã lưu');
  } else {
    await createUserApi({ fullName, email: form.email.trim(), password: form.password, bio });
    form.password = '';
    toast.success(`Đã thêm ${fullName}`);
  }
  emit('changed');
};

// Lock, for one or for many
const isLockOpen = ref(false);
const targets = ref<NamedUser[]>([]);
const lockDays = ref<number | null>(DEFAULT_LOCK_DAYS);
const lockReason = ref('');
const bulkResult = useTemplateRef('bulkResult');

const openLock = (users: NamedUser[]) => {
  targets.value = users;
  lockDays.value = DEFAULT_LOCK_DAYS;
  lockReason.value = '';
  isLockOpen.value = true;
};

const runBulk = async (verb: string, users: NamedUser[], payload: Omit<IUserBulk, 'ids'>) => {
  const { data } = await bulkUsersApi({ ...payload, ids: users.map(({ id }) => id) });
  bulkResult.value?.show(verb, data, (id) => users.find((user) => user.id === id)?.fullName);
};

const lock = async () => {
  const users = targets.value;
  const payload = { reason: lockReason.value.trim(), days: lockDays.value };
  if (users.length === 1) {
    await lockUserApi(users[0]!.id, payload);
    toast.success(`Đã khoá ${users[0]!.fullName}`);
  } else {
    await runBulk('khoá', users, { action: 'LOCK', ...payload });
  }
  emit('changed');
};

// Whatever only needs a yes
interface IConfirmation {
  title: string;
  description: string;
  confirmText: string;
  isDangerous: boolean;
  action: () => Promise<unknown>;
}
const isConfirmOpen = ref(false);
const confirmation = ref<IConfirmation>({
  title: '', description: '', confirmText: '', isDangerous: false, action: async () => { },
});

const ask = (value: IConfirmation) => {
  confirmation.value = value;
  isConfirmOpen.value = true;
};

const openUnlock = (users: NamedUser[]) => ask({
  title: `Mở khoá ${nameOf(users)}?`,
  description: 'Họ đăng nhập lại được ngay.',
  confirmText: 'Mở khoá',
  isDangerous: false,
  action: async () => {
    if (users.length === 1) {
      await unlockUserApi(users[0]!.id);
      toast.success(`Đã mở khoá ${users[0]!.fullName}`);
    } else {
      await runBulk('mở khoá', users, { action: 'UNLOCK' });
    }
    emit('changed');
  },
});

const openDelete = (users: NamedUser[]) => ask({
  title: `Xoá ${nameOf(users)}?`,
  description: 'Họ bị đăng xuất và không đăng nhập được nữa. Có thể khôi phục trong Hệ thống, mục Thùng rác.',
  confirmText: 'Xoá',
  isDangerous: true,
  action: async () => {
    if (users.length === 1) {
      await deleteUserApi(users[0]!.id);
      toast.success(`Đã xoá ${users[0]!.fullName}`);
    } else {
      await runBulk('xoá', users, { action: 'DELETE' });
    }
    emit('deleted');
  },
});

const openForceLogout = (user: IUser) => ask({
  title: `Đăng xuất mọi thiết bị của ${user.fullName}?`,
  description: 'Họ phải đăng nhập lại ở mọi nơi. Mật khẩu không đổi.',
  confirmText: 'Đăng xuất',
  isDangerous: true,
  action: async () => {
    await forceLogoutUserApi(user.id);
    toast.success(`Đã đăng xuất mọi thiết bị của ${user.fullName}`);
    emit('changed');
  },
});

// The password only lives here, until the dialog closes
const temporaryPassword = ref('');
const passwordOwner = ref('');
const isCopied = ref(false);
const passwordInput = useTemplateRef('passwordInput');

const openResetPassword = (user: IUser) => ask({
  title: `Đặt lại mật khẩu của ${user.fullName}?`,
  description: 'Mật khẩu cũ mất hiệu lực ngay và mọi thiết bị bị đăng xuất. Bạn sẽ nhận một mật khẩu tạm để gửi cho họ.',
  confirmText: 'Đặt lại',
  isDangerous: true,
  action: async () => {
    const { data } = await resetUserPasswordApi(user.id);
    isCopied.value = false;
    passwordOwner.value = user.fullName;
    temporaryPassword.value = data.temporaryPassword;
    emit('changed');
  },
});

const copyPassword = async () => {
  try {
    await navigator.clipboard.writeText(temporaryPassword.value);
    isCopied.value = true;
  } catch {
    passwordInput.value?.select();
    toast.error('Trình duyệt không cho sao chép. Hãy nhấn Ctrl+C hoặc ⌘C.');
  }
};

const forgetPassword = () => { temporaryPassword.value = ''; };

const actionsFor = (user: IUser): IRowAction[] => [
  { label: 'Sửa', icon: Pencil, permission: PERMISSIONS.EDIT_USERS, onSelect: () => openForm(user) },
  {
    label: 'Khoá', icon: Lock, permission: PERMISSIONS.LOCK_USERS, isHidden: !user.isActive,
    onSelect: () => openLock([user]),
  },
  {
    label: 'Mở khoá', icon: LockOpen, permission: PERMISSIONS.LOCK_USERS, isHidden: user.isActive,
    onSelect: () => openUnlock([user]),
  },
  {
    label: 'Đặt lại mật khẩu', icon: KeyRound, permission: PERMISSIONS.EDIT_USERS,
    onSelect: () => openResetPassword(user),
  },
  {
    label: 'Đăng xuất mọi thiết bị', icon: LogOut, permission: PERMISSIONS.LOCK_USERS,
    onSelect: () => openForceLogout(user),
  },
  {
    label: 'Xoá', icon: Trash2, permission: PERMISSIONS.DELETE_USERS, isDangerous: true,
    onSelect: () => openDelete([user]),
  },
];

defineExpose({ actionsFor, openCreate: () => openForm(null), openLock, openUnlock, openDelete });
</script>

<template>
  <DataTable :list="list" :columns="COLUMNS" searchPlaceholder="Tìm theo tên, tên đăng nhập"
    emptyText="Chưa có quản trị viên nào.">
    <template #filters>
      <FilterSelect v-if="roles.length" label="Vai trò" :options="roleFilterOptions" :modelValue="list.filters.roleId"
        @update:modelValue="list.setFilter('roleId', $event)" />
      <FilterSelect label="Trạng thái" :options="STATUS_OPTIONS" :modelValue="list.filters.isActive"
        @update:modelValue="list.setFilter('isActive', $event)" />
    </template>
    <template v-if="can(PERMISSIONS.CREATE_ACCOUNTS) && can(PERMISSIONS.VIEW_ROLES)" #actions>
      <Button @click="openForm(null)"><Plus class="size-4" aria-hidden="true" /> Thêm quản trị viên</Button>
    </template>
    <template #cell-fullName="{ row }">
      <div class="flex items-center gap-3">
        <UserAvatar size="sm" :name="row.fullName" :src="row.avatar" />
        <span class="min-w-0 break-words font-medium text-neutral-900">{{ row.fullName }}</span>
        <StatusBadge v-if="isMe(row)" status="info" text="Bạn" />
      </div>
    </template>
    <template #cell-createdAt="{ row }">{{ formatDate(row.createdAt) }}</template>
    <template #cell-isActive="{ row }"><StatusBadge :status="row.isActive ? 'active' : 'locked'" /></template>
    <template v-if="canAny([PERMISSIONS.EDIT_ACCOUNTS, PERMISSIONS.DELETE_ACCOUNTS])" #actionsCell="{ row }">
      <RowActions :label="`Thao tác với ${row.fullName}`" :actions="actionsOf(row)" />
    </template>
  </DataTable>

  <FormDialog v-model:open="isFormOpen" :title="edited ? 'Sửa quản trị viên' : 'Thêm quản trị viên'"
    :submitText="edited ? 'Lưu' : 'Thêm'" :action="save">
    <FormField v-slot="{ id }" label="Họ tên" required>
      <Input :id="id" v-model="form.fullName" maxlength="100" required />
    </FormField>
    <template v-if="!edited">
      <FormField v-slot="{ id }" label="Tên đăng nhập" required>
        <Input :id="id" v-model="form.userName" maxlength="100" autocomplete="off" required />
      </FormField>
      <FormField v-slot="{ id }" label="Mật khẩu" required hint="Ít nhất 8 ký tự. Hãy nhắc họ đổi sau khi đăng nhập.">
        <Input :id="id" v-model="form.password" type="password" minlength="8" maxlength="72"
          autocomplete="new-password" required />
      </FormField>
    </template>
    <FormField v-if="canChooseRole" v-slot="{ id }" label="Vai trò" required
      hint="Chỉ chọn được vai trò không có quyền nào ngoài quyền của bạn.">
      <select :id="id" v-model="form.roleId" required
        class="h-9 rounded-md border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
        <option value="" disabled>Chọn vai trò</option>
        <option v-for="role in roles" :key="role.id" :value="String(role.id)" :disabled="!isGrantable(role)">
          {{ role.name }}
        </option>
      </select>
    </FormField>
  </FormDialog>
  <ConfirmDialog v-model:open="isConfirmOpen" v-bind="confirmation" />
  <TemporaryPasswordDialog ref="passwordDialog" />
</template>

<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from 'vue';
import { KeyRound, Lock, LockOpen, Pencil, Plus, Trash2 } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import {
  createAccountApi, deleteAccountApi, findAccountsApi, lockAccountApi, resetAccountPasswordApi, unlockAccountApi,
  updateAccountApi,
} from '@/apis/accounts';
import { findRolesApi } from '@/apis/roles';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import DataTable from '@/components/common/DataTable.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import FormDialog from '@/components/common/FormDialog.vue';
import FormField from '@/components/common/FormField.vue';
import RowActions from '@/components/common/RowActions.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import TemporaryPasswordDialog from '@/components/common/TemporaryPasswordDialog.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAccount } from '@/composables/useAccount';
import { useConfirmation } from '@/composables/useConfirmation';
import { useListQuery } from '@/composables/useListQuery';
import { useRemote } from '@/composables/useRemote';
import type { IAccount } from '@/interfaces/accounts';
import type { IRole } from '@/interfaces/roles';
import type { IColumn, IRowAction } from '@/interfaces/ui';
import { formatDate } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';

const COLUMNS: IColumn[] = [
  { key: 'fullName', label: 'Tên', sortBy: 'fullName', class: 'min-w-48' },
  { key: 'userName', label: 'Tên đăng nhập', sortBy: 'userName' },
  { key: 'roleName', label: 'Vai trò' },
  { key: 'isActive', label: 'Trạng thái' },
  { key: 'createdAt', label: 'Ngày tạo', sortBy: 'createdAt' },
];
const STATUS_OPTIONS = [
  { value: '', label: 'Mọi trạng thái' },
  { value: 'true', label: 'Hoạt động' },
  { value: 'false', label: 'Bị khoá' },
];

const { account: me, can, canAny } = useAccount();
const isMe = (account: IAccount) => account.id === me.value?.id;

const list = useListQuery({ fetcher: findAccountsApi, filters: { roleId: '', isActive: '' }, sort: 'createdAt,desc' });

const { data: roleList, load: loadRoles } = useRemote(findRolesApi);
if (can(PERMISSIONS.VIEW_ROLES)) loadRoles();
const roles = computed(() => roleList.value?.items ?? []);
const roleFilterOptions = computed(() => [
  { value: '', label: 'Mọi vai trò' }, ...roles.value.map(({ id, name }) => ({ value: String(id), label: name })),
]);
const isGrantable = (role: IRole) => role.permissions.every(({ code }) => can(code));

const isFormOpen = ref(false);
const edited = ref<IAccount | null>(null);
const form = reactive({ fullName: '', userName: '', password: '', roleId: '' });
// Nobody changes their own role
const canChooseRole = computed(() => !!roles.value.length && !(edited.value && isMe(edited.value)));

const openForm = (account: IAccount | null) => {
  edited.value = account;
  Object.assign(form, {
    fullName: account?.fullName ?? '', userName: '', password: '', roleId: account ? String(account.roleId) : '',
  });
  isFormOpen.value = true;
};

const save = async () => {
  const fullName = form.fullName.trim();
  const roleId = Number(form.roleId);
  if (edited.value) {
    // Only what changed: sending a role asks for more than sending a name
    const isRoleChanged = canChooseRole.value && roleId !== edited.value.roleId;
    await updateAccountApi(edited.value.id, { fullName, ...(isRoleChanged ? { roleId } : {}) });
    toast.success('Đã lưu');
  } else {
    await createAccountApi({ fullName, userName: form.userName.trim(), password: form.password, roleId });
    form.password = '';
    toast.success(`Đã thêm ${fullName}`);
  }
  list.reload();
};

const passwordDialog = useTemplateRef('passwordDialog');
const { isOpen: isConfirmOpen, confirmation, ask } = useConfirmation();
const actThen = async (action: Promise<unknown>, message: string) => {
  await action;
  toast.success(message);
  list.reload();
};

const actionsOf = (account: IAccount): IRowAction[] => {
  const { id, fullName, isActive } = account;
  const isMine = isMe(account);
  return [
    { label: 'Sửa', icon: Pencil, permission: PERMISSIONS.EDIT_ACCOUNTS, onSelect: () => openForm(account) },
    {
      label: 'Khoá', icon: Lock, permission: PERMISSIONS.EDIT_ACCOUNTS, isHidden: isMine || !isActive,
      onSelect: () => ask({
        title: `Khoá ${fullName}?`, description: 'Họ bị đăng xuất và không đăng nhập được cho tới khi được mở khoá.',
        confirmText: 'Khoá', dangerous: true, action: () => actThen(lockAccountApi(id), `Đã khoá ${fullName}`),
      }),
    },
    {
      label: 'Mở khoá', icon: LockOpen, permission: PERMISSIONS.EDIT_ACCOUNTS, isHidden: isMine || isActive,
      onSelect: () => ask({
        title: `Mở khoá ${fullName}?`, description: 'Họ đăng nhập lại được ngay.', confirmText: 'Mở khoá',
        dangerous: false, action: () => actThen(unlockAccountApi(id), `Đã mở khoá ${fullName}`),
      }),
    },
    {
      // Their own is changed in the menu of the account, with the current password
      label: 'Đặt lại mật khẩu', icon: KeyRound, permission: PERMISSIONS.EDIT_ACCOUNTS, isHidden: isMine,
      onSelect: () => ask({
        title: `Đặt lại mật khẩu của ${fullName}?`,
        description: 'Mật khẩu cũ mất hiệu lực ngay và mọi thiết bị bị đăng xuất. Bạn sẽ nhận một mật khẩu tạm.',
        confirmText: 'Đặt lại',
        dangerous: true,
        action: async () => {
          const { data } = await resetAccountPasswordApi(id);
          passwordDialog.value?.show(fullName, data.temporaryPassword);
        },
      }),
    },
    {
      label: 'Xoá', icon: Trash2, permission: PERMISSIONS.DELETE_ACCOUNTS, isHidden: isMine, isDangerous: true,
      onSelect: () => ask({
        title: `Xoá ${fullName}?`, description: 'Họ không đăng nhập được nữa. Không khôi phục được.',
        confirmText: 'Xoá', dangerous: true, action: () => actThen(deleteAccountApi(id), `Đã xoá ${fullName}`),
      }),
    },
  ];
};
</script>

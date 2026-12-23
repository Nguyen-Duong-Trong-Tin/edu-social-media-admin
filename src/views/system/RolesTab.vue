<template>
  <div v-if="error && !roles.length" role="alert" class="py-16 text-center">
    <p class="mb-3 text-neutral-600">{{ error }}</p>
    <Button variant="outline" size="sm" @click="load">Thử lại</Button>
  </div>
  <p v-else-if="!roles.length" class="py-16 text-center text-neutral-500" role="status">
    {{ isLoading ? 'Đang tải…' : 'Chưa có vai trò nào.' }}
  </p>

  <div v-else class="grid items-start gap-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
    <section class="rounded-xl border border-neutral-200 bg-white shadow-sm">
      <div v-if="can(PERMISSIONS.CREATE_ROLES)" class="border-b border-neutral-100 p-3">
        <Button class="w-full" @click="openForm(null)"><Plus class="size-4" aria-hidden="true" /> Thêm vai trò</Button>
      </div>
      <ul class="max-h-60 overflow-y-auto p-2 lg:max-h-[70vh]" aria-label="Vai trò">
        <li v-for="role in roles" :key="role.id">
          <button type="button" class="w-full rounded-md px-3 py-2 text-left text-sm"
            :class="role.id === selected?.id ? 'bg-primary/10 text-primary' : 'hover:bg-neutral-100'"
            :aria-current="role.id === selected?.id ? 'true' : undefined" @click="open(role.id)">
            <span class="block break-words font-medium">{{ role.name }}</span>
            <span class="block text-xs text-neutral-500">
              {{ role.permissions.length }} quyền{{ role.id === account?.roleId ? ' · vai trò của bạn' : '' }}
            </span>
          </button>
        </li>
      </ul>
    </section>

    <section v-if="selected" class="min-w-0 rounded-xl border border-neutral-200 bg-white shadow-sm"
      :aria-label="`Quyền của ${selected.name}`">
      <div class="flex flex-wrap items-start gap-2 border-b border-neutral-100 p-4">
        <div class="min-w-0 flex-1 basis-56">
          <h2 class="break-words text-lg font-semibold text-neutral-900">{{ selected.name }}</h2>
          <p v-if="selected.description" class="break-words text-sm text-neutral-600">{{ selected.description }}</p>
        </div>
        <Button v-if="!readonlyReason && roles.length > 1" variant="outline" size="sm" @click="openCopy">
          <Copy class="size-4" aria-hidden="true" /> Sao chép từ vai trò khác
        </Button>
        <RowActions :label="`Thao tác với ${selected.name}`" :actions="actionsOf(selected)" />
      </div>
      <p v-if="readonlyReason" class="bg-neutral-50 px-4 py-2.5 text-sm text-neutral-600">{{ readonlyReason }}</p>

      <PermissionGrid v-model="draft" :permissions="permissions" :readonly="!!readonlyReason" />

      <div v-if="isDirty" class="sticky bottom-0 flex flex-wrap items-center gap-2 rounded-b-xl border-t border-amber-200 bg-amber-50 px-4 py-3">
        <span class="mr-auto text-sm font-medium text-amber-900" role="status">
          {{ draft.size ? 'Có thay đổi chưa lưu' : 'Hãy chọn ít nhất một quyền' }}
        </span>
        <Button variant="outline" size="sm" :disabled="isBusy" @click="resetDraft">Bỏ thay đổi</Button>
        <Button size="sm" :disabled="isBusy || !draft.size" @click="savePermissions">Lưu quyền</Button>
      </div>
    </section>
  </div>

  <FormDialog v-model:open="isFormOpen" :title="edited ? 'Sửa vai trò' : 'Thêm vai trò'"
    :submitText="edited ? 'Lưu' : 'Thêm'" :action="saveRole">
    <FormField v-slot="{ id }" label="Tên vai trò" required>
      <Input :id="id" v-model="form.name" maxlength="100" required />
    </FormField>
    <FormField v-slot="{ id }" label="Mô tả">
      <Textarea :id="id" v-model="form.description" rows="3" />
    </FormField>
  </FormDialog>

  <FormDialog v-model:open="isCopyOpen" title="Sao chép quyền" submitText="Sao chép" :disabled="!copiedRoleId"
    description="Các ô bên dưới đổi theo vai trò được chọn. Chưa lưu cho tới khi bạn nhấn Lưu quyền." :action="copyRole">
    <FormField v-slot="{ id }" label="Vai trò" required>
      <select :id="id" v-model="copiedRoleId" required
        class="h-9 rounded-md border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
        <option value="" disabled>Chọn vai trò</option>
        <option v-for="role in copyableRoles" :key="role.id" :value="String(role.id)">
          {{ role.name }} ({{ role.permissions.length }} quyền)
        </option>
      </select>
    </FormField>
  </FormDialog>

  <ConfirmDialog v-model:open="isConfirmOpen" v-bind="confirmation" />
  <ConfirmDialog v-model:open="isLeaveOpen" v-bind="leaveConfirmation" />
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Copy, Pencil, Plus, Trash2 } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import {
  createRoleApi, deleteRoleApi, findPermissionsApi, findRolesApi, replaceRolePermissionsApi, updateRoleApi,
} from '@/apis/roles';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import FormDialog from '@/components/common/FormDialog.vue';
import FormField from '@/components/common/FormField.vue';
import RowActions from '@/components/common/RowActions.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAccount } from '@/composables/useAccount';
import { useBusyAction } from '@/composables/useBusyAction';
import { useConfirmation } from '@/composables/useConfirmation';
import { useLeaveGuard } from '@/composables/useLeaveGuard';
import { useRemote } from '@/composables/useRemote';
import type { IRole } from '@/interfaces/roles';
import type { IRowAction } from '@/interfaces/ui';
import { formatNumber } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import PermissionGrid from './PermissionGrid.vue';

const route = useRoute();
const router = useRouter();
const { account, can } = useAccount();

const { data: roleList, isLoading, error, load } = useRemote(findRolesApi);
load();
const roles = computed(() => roleList.value?.items ?? []);
const selected = computed(() => roles.value.find(({ id }) => id === Number(route.query.role)) ?? roles.value[0]);
// The open role is in the URL, so the guard below also asks before another one is opened
const open = (id: number) => {
  if (id !== selected.value?.id) return router.push({ path: route.path, query: { tab: 'roles', role: id } });
};

const canReadPermissions = can(PERMISSIONS.VIEW_PERMISSIONS);
const { data: permissionList, load: loadPermissions } = useRemote(findPermissionsApi);
if (canReadPermissions) loadPermissions();
// Without the whole list, at least what the role has
const permissions = computed(() => permissionList.value?.items ?? selected.value?.permissions ?? []);

const readonlyReason = computed(() => {
  const role = selected.value;
  if (!role) return '';
  if (!can(PERMISSIONS.ASSIGN_PERMISSIONS)) return 'Bạn chỉ xem được, không đổi được quyền.';
  if (!canReadPermissions) return 'Cần quyền “Xem danh sách quyền” để đổi quyền của vai trò.';
  if (role.id === account.value?.roleId) return 'Đây là vai trò của bạn, nên bạn không đổi được quyền của nó.';
  if (role.permissions.some(({ code }) => !can(code))) {
    return 'Vai trò này có quyền mà bạn không có, nên bạn không đổi được.';
  }
  return permissionList.value ? '' : 'Đang tải danh sách quyền…';
});

// What is ticked, ahead of what is saved
const draft = ref<Set<string>>(new Set());
const resetDraft = () => { draft.value = new Set(selected.value?.permissions.map(({ code }) => code)); };
// Not when the list is only loaded again: what is ticked stays
watch(() => selected.value?.id, resetDraft, { immediate: true });
const isDirty = computed(() => {
  const saved = selected.value?.permissions ?? [];
  return draft.value.size !== saved.length || saved.some(({ code }) => !draft.value.has(code));
});
const { isOpen: isLeaveOpen, confirmation: leaveConfirmation } = useLeaveGuard(() => isDirty.value);

const { isBusy, run } = useBusyAction();
const savePermissions = () => run(async () => {
  const role = selected.value!;
  const ids = permissions.value.filter(({ code }) => draft.value.has(code)).map(({ id }) => id);
  await replaceRolePermissionsApi(role.id, ids);
  await load();
  resetDraft();
}, `Đã lưu quyền của ${selected.value?.name}`);

// Copy
const isCopyOpen = ref(false);
const copiedRoleId = ref('');
const copyableRoles = computed(() =>
  roles.value.filter(({ id, permissions: owned }) => id !== selected.value?.id && owned.length));
const openCopy = () => {
  copiedRoleId.value = '';
  isCopyOpen.value = true;
};
const copyRole = async () => {
  const codes = roles.value.find(({ id }) => id === Number(copiedRoleId.value))!.permissions.map(({ code }) => code);
  const allowed = codes.filter(can);
  draft.value = new Set(allowed);
  const skipped = codes.length - allowed.length;
  if (skipped) toast.warning(`Đã bỏ qua ${formatNumber(skipped)} quyền mà bạn không có`);
};

// Add, edit, delete
const isFormOpen = ref(false);
const edited = ref<IRole | null>(null);
const form = reactive({ name: '', description: '' });
const openForm = (role: IRole | null) => {
  edited.value = role;
  Object.assign(form, { name: role?.name ?? '', description: role?.description ?? '' });
  isFormOpen.value = true;
};
const saveRole = async () => {
  const payload = { name: form.name.trim(), description: form.description.trim() };
  // The answer replaces the role in the list: loading the list again would lose what is ticked but not saved
  if (edited.value) {
    const role = edited.value;
    await updateRoleApi(role.id, payload);
    Object.assign(role, payload);
    toast.success('Đã lưu');
    return;
  }
  const { data } = await createRoleApi(payload);
  toast.success(`Đã thêm ${payload.name}`);
  await router.push({ path: route.path, query: { tab: 'roles', role: data.id } });
  await load();
};

const { isOpen: isConfirmOpen, confirmation, ask } = useConfirmation();
const actionsOf = (role: IRole): IRowAction[] => [
  { label: 'Sửa tên, mô tả', icon: Pencil, permission: PERMISSIONS.EDIT_ROLES, onSelect: () => openForm(role) },
  {
    label: 'Xoá', icon: Trash2, permission: PERMISSIONS.DELETE_ROLES, isDangerous: true,
    isHidden: role.id === account.value?.roleId,
    onSelect: () => ask({
      title: `Xoá vai trò ${role.name}?`,
      description: 'Chỉ xoá được khi không còn quản trị viên nào dùng. Không khôi phục được.',
      confirmText: 'Xoá',
      dangerous: true,
      action: async () => {
        await deleteRoleApi(role.id);
        resetDraft();
        toast.success(`Đã xoá ${role.name}`);
        await load();
      },
    }),
  },
];
</script>

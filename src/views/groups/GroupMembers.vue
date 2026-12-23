<template>
  <div class="flex flex-col gap-3">
    <p v-if="pendingCount" class="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
      {{ formatNumber(pendingCount) }} người đang chờ duyệt, nằm ở đầu danh sách.
    </p>
    <DataTable :list="list" :columns="COLUMNS" searchPlaceholder="Tìm theo tên, email" emptyText="Nhóm chưa có ai."
      :rowKey="(row) => row.userId">
      <template #filters>
        <FilterSelect label="Vai trò" :options="ROLE_FILTERS" :modelValue="list.filters.role"
          @update:modelValue="list.setFilter('role', $event)" />
        <FilterSelect label="Trạng thái" :options="STATUS_FILTERS" :modelValue="list.filters.status"
          @update:modelValue="list.setFilter('status', $event)" />
      </template>
      <template v-if="canEdit" #actions>
        <Button @click="openAdd"><UserPlus class="size-4" aria-hidden="true" /> Thêm thành viên</Button>
      </template>
      <template #cell-user="{ row }">
        <component :is="can(PERMISSIONS.VIEW_USERS) ? 'router-link' : 'div'" :to="`/users/${row.userId}`"
          class="flex w-fit max-w-full items-center gap-3">
          <UserAvatar :name="row.userFullName" :src="row.userAvatar" />
          <span class="min-w-0">
            <span class="block truncate font-medium text-neutral-900">{{ row.userFullName }}</span>
            <span class="block truncate text-neutral-500">{{ row.userEmail }}</span>
          </span>
        </component>
      </template>
      <template #cell-role="{ row }">{{ GROUP_ROLE_LABELS[row.role] }}</template>
      <template #cell-status="{ row }">
        <StatusBadge :status="row.status === 'PENDING' ? 'pending' : 'success'"
          :text="GROUP_MEMBER_STATUS_LABELS[row.status]" />
      </template>
      <template #cell-joinedAt="{ row }">{{ formatDateTime(row.joinedAt) }}</template>
      <template v-if="canEdit" #actionsCell="{ row }">
        <div v-if="row.status === 'PENDING'" class="flex justify-end gap-2">
          <Button size="sm" :disabled="isBusy" :aria-label="`Duyệt ${row.userFullName}`" @click="approve(row)">
            Duyệt
          </Button>
          <Button size="sm" variant="outline" :aria-label="`Từ chối ${row.userFullName}`" @click="askRefuse(row)">
            Từ chối
          </Button>
        </div>
        <RowActions v-else :label="`Thao tác với ${row.userFullName}`" :actions="actionsOf(row)" />
      </template>
    </DataTable>

    <FormDialog v-model:open="isAddOpen" title="Thêm thành viên" submitText="Thêm" :action="add"
      description="Người này vào nhóm ngay, không cần duyệt.">
      <FormField v-slot="{ id }" label="Người dùng" required>
        <RemoteSelect :id="id" v-model="newMember.userId" :search="searchUsers" withAvatar
          placeholder="Gõ tên hoặc email" />
      </FormField>
      <FormField v-slot="{ id }" label="Vai trò" required>
        <select :id="id" v-model="newMember.role"
          class="h-9 rounded-md border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
          <option v-for="role in ROLES" :key="role" :value="role">{{ GROUP_ROLE_LABELS[role] }}</option>
        </select>
      </FormField>
    </FormDialog>
    <ConfirmDialog v-model:open="isConfirmOpen" v-bind="confirmation" />
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { UserCog, UserMinus, UserPlus } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import {
  addGroupMemberApi, approveGroupMemberApi, changeGroupMemberRoleApi, findGroupMembersApi, removeGroupMemberApi,
} from '@/apis/groups';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import DataTable from '@/components/common/DataTable.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import FormDialog, { FormError } from '@/components/common/FormDialog.vue';
import FormField from '@/components/common/FormField.vue';
import RemoteSelect from '@/components/common/RemoteSelect.vue';
import RowActions from '@/components/common/RowActions.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/composables/useAccount';
import { useBusyAction } from '@/composables/useBusyAction';
import { useConfirmation } from '@/composables/useConfirmation';
import { useListQuery } from '@/composables/useListQuery';
import { GROUP_MEMBER_STATUS_LABELS, GROUP_ROLE_LABELS } from '@/configs/groupLabels';
import type { IGroupMember } from '@/interfaces/groups';
import type { IColumn, IRowAction } from '@/interfaces/ui';
import type { GroupRole } from '@/interfaces/users';
import { formatDateTime, formatNumber } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import { searchUsers } from '@/utils/remoteOptions';

const ROLES: GroupRole[] = ['OWNER', 'TEACHER', 'MEMBER'];
const toOptions = (all: string, labels: Record<string, string>) =>
  [{ value: '', label: all }, ...Object.entries(labels).map(([value, label]) => ({ value, label }))];
const ROLE_FILTERS = toOptions('Mọi vai trò', GROUP_ROLE_LABELS);
const STATUS_FILTERS = toOptions('Mọi trạng thái', GROUP_MEMBER_STATUS_LABELS);
const COLUMNS: IColumn[] = [
  { key: 'user', label: 'Thành viên', class: 'max-w-xs' },
  { key: 'role', label: 'Vai trò' },
  { key: 'status', label: 'Trạng thái' },
  { key: 'joinedAt', label: 'Ngày tham gia' },
];

const props = defineProps<{ groupId: number; pendingCount: number }>();
const emit = defineEmits<{ changed: [] }>();

const { can } = useAccount();
const canEdit = computed(() => can(PERMISSIONS.EDIT_GROUPS));

// Whoever waits comes first: the server sorts them so
const list = useListQuery({
  fetcher: (params) => findGroupMembersApi(props.groupId, params),
  filters: { role: '', status: '' },
});
const onChanged = () => {
  list.reload();
  emit('changed');
};

const { isBusy, run } = useBusyAction();
const approve = ({ userId, userFullName }: IGroupMember) => run(async () => {
  await approveGroupMemberApi(props.groupId, userId);
  onChanged();
}, `Đã duyệt ${userFullName}`);
const changeRole = ({ userId, userFullName }: IGroupMember, role: GroupRole) => run(async () => {
  await changeGroupMemberRoleApi(props.groupId, userId, role);
  onChanged();
}, `${userFullName} giờ là ${GROUP_ROLE_LABELS[role].toLowerCase()}`);

const { isOpen: isConfirmOpen, confirmation, ask } = useConfirmation();
const askRemove = (member: IGroupMember, title: string, description: string, confirmText: string, done: string) => ask({
  title,
  description,
  confirmText,
  dangerous: true,
  action: async () => {
    await removeGroupMemberApi(props.groupId, member.userId);
    toast.success(done);
    onChanged();
  },
});
const askRefuse = (member: IGroupMember) => askRemove(member, `Từ chối ${member.userFullName}?`,
  'Họ có thể xin vào lại sau.', 'Từ chối', `Đã từ chối ${member.userFullName}`);

const actionsOf = (member: IGroupMember): IRowAction[] => [
  ...ROLES.filter((role) => role !== member.role).map((role) => ({
    label: `Đổi thành ${GROUP_ROLE_LABELS[role].toLowerCase()}`, icon: UserCog,
    onSelect: () => changeRole(member, role),
  })),
  {
    label: 'Xoá khỏi nhóm', icon: UserMinus, isDangerous: true,
    onSelect: () => askRemove(member, `Xoá ${member.userFullName} khỏi nhóm?`,
      'Họ không xem được nhóm nữa. Bài viết của họ vẫn còn.', 'Xoá', `Đã xoá ${member.userFullName} khỏi nhóm`),
  },
];

const isAddOpen = ref(false);
const newMember = reactive({ userId: null as number | null, role: 'MEMBER' as GroupRole });
const openAdd = () => {
  Object.assign(newMember, { userId: null, role: 'MEMBER' });
  isAddOpen.value = true;
};
const add = async () => {
  if (!newMember.userId) throw new FormError('Hãy chọn người dùng.');
  await addGroupMemberApi(props.groupId, newMember.userId, newMember.role);
  toast.success('Đã thêm thành viên');
  onChanged();
};
</script>

<template>
  <DataTable :list="list" :columns="COLUMNS" emptyText="Chưa vào nhóm nào." :rowKey="(row) => row.groupId">
    <template #cell-name="{ row }">
      <component :is="can(PERMISSIONS.VIEW_GROUPS) ? 'router-link' : 'span'" :to="`/groups/${row.groupId}`"
        class="flex w-fit items-center gap-3">
        <UserAvatar size="sm" :name="row.name" :src="row.avatar" />
        <span class="font-medium text-neutral-900">{{ row.name }}</span>
        <StatusBadge v-if="!row.isActive" status="hidden" />
      </component>
    </template>
    <template #cell-role="{ row }">{{ GROUP_ROLE_LABELS[row.role] }}</template>
    <template #cell-status="{ row }">
      <StatusBadge :status="row.status === 'PENDING' ? 'pending' : 'success'"
        :text="GROUP_MEMBER_STATUS_LABELS[row.status]" />
    </template>
    <template #cell-joinedAt="{ row }">{{ formatDateTime(row.joinedAt) }}</template>
  </DataTable>
</template>

<script setup lang="ts">
import { findUserGroupsApi } from '@/apis/users';
import DataTable from '@/components/common/DataTable.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { useAccount } from '@/composables/useAccount';
import { useListQuery } from '@/composables/useListQuery';
import { GROUP_MEMBER_STATUS_LABELS, GROUP_ROLE_LABELS } from '@/configs/groupLabels';
import type { IColumn } from '@/interfaces/ui';
import { formatDateTime } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';

const COLUMNS: IColumn[] = [
  { key: 'name', label: 'Nhóm' },
  { key: 'role', label: 'Vai trò' },
  { key: 'status', label: 'Trạng thái' },
  { key: 'joinedAt', label: 'Tham gia lúc' },
];

// Give it a key: it belongs to one user
const props = defineProps<{ userId: number }>();

const { can } = useAccount();
const list = useListQuery({ fetcher: (params) => findUserGroupsApi(props.userId, params) });
</script>

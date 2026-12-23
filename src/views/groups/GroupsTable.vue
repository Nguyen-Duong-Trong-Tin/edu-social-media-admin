<template>
  <DataTable :list="list" :columns="COLUMNS" searchPlaceholder="Tìm theo tên nhóm" emptyText="Chưa có nhóm nào.">
    <template #filters>
      <RemoteFilter placeholder="Mọi chủ đề" :search="searchTopics" :findLabel="findTopicLabel"
        :modelValue="list.filters.groupTopicId" @update:modelValue="list.setFilter('groupTopicId', $event)" />
      <FilterSelect label="Trạng thái" :options="VISIBLE_OPTIONS" :modelValue="list.filters.isActive"
        @update:modelValue="list.setFilter('isActive', $event)" />
      <FilterSelect label="Thành viên chờ duyệt" :options="PENDING_OPTIONS" :modelValue="list.filters.hasPendingMembers"
        @update:modelValue="list.setFilter('hasPendingMembers', $event)" />
    </template>
    <template v-if="can(PERMISSIONS.CREATE_GROUPS)" #actions>
      <Button @click="dialogs?.openCreate()"><Plus class="size-4" aria-hidden="true" /> Thêm nhóm</Button>
    </template>
    <template #cell-name="{ row }">
      <router-link :to="`/groups/${row.id}`" class="flex w-fit max-w-full items-center gap-3 hover:underline">
        <UserAvatar :name="row.name" :src="row.avatar" />
        <span class="truncate font-medium text-neutral-900">{{ row.name }}</span>
      </router-link>
    </template>
    <template #cell-createdAt="{ row }">{{ formatDate(row.createdAt) }}</template>
    <template #cell-isActive="{ row }"><StatusBadge :status="row.isActive ? 'active' : 'hidden'" /></template>
    <template v-if="canAny([PERMISSIONS.EDIT_GROUPS, PERMISSIONS.DELETE_GROUPS])" #actionsCell="{ row }">
      <RowActions :label="`Thao tác với ${row.name}`" :actions="actionsOf(row)" />
    </template>
  </DataTable>
  <GroupActionDialogs ref="dialogs" @changed="list.reload()" @deleted="list.reload()" @created="openCreated" />
</template>

<script setup lang="ts">
import { useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';
import { Eye, Plus } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { findGroupsApi } from '@/apis/groups';
import DataTable from '@/components/common/DataTable.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import RemoteFilter from '@/components/common/RemoteFilter.vue';
import RowActions from '@/components/common/RowActions.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/composables/useAccount';
import { useListQuery } from '@/composables/useListQuery';
import { VISIBLE_OPTIONS } from '@/configs/statusOptions';
import type { IGroup } from '@/interfaces/groups';
import type { IColumn, IRowAction } from '@/interfaces/ui';
import { formatDate } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import { findTopicLabel, searchTopics } from '@/utils/remoteOptions';
import GroupActionDialogs from './GroupActionDialogs.vue';

const COLUMNS: IColumn[] = [
  { key: 'name', label: 'Nhóm', sortBy: 'name', class: 'max-w-sm' },
  { key: 'groupTopicName', label: 'Chủ đề' },
  { key: 'createdAt', label: 'Ngày tạo', sortBy: 'createdAt' },
  { key: 'isActive', label: 'Trạng thái' },
];
const PENDING_OPTIONS = [
  { value: '', label: 'Mọi nhóm' },
  { value: 'true', label: 'Có người chờ duyệt' },
];

const router = useRouter();
const { can, canAny } = useAccount();
const dialogs = useTemplateRef('dialogs');

const list = useListQuery({
  fetcher: findGroupsApi,
  filters: { groupTopicId: '', isActive: '', hasPendingMembers: '' },
  sort: 'createdAt,desc',
});

const actionsOf = (group: IGroup): IRowAction[] => [
  { label: 'Xem', icon: Eye, onSelect: () => router.push(`/groups/${group.id}`) },
  ...(dialogs.value?.actionsFor(group) ?? []),
];

// Nobody is in it yet
const openCreated = (group: IGroup) => {
  toast.success(`Đã thêm ${group.name}. Hãy thêm chủ nhóm.`);
  router.push(`/groups/${group.id}`);
};
</script>

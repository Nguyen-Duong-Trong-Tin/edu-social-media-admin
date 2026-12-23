<template>
  <div class="flex flex-col gap-4 p-4 lg:p-8">
    <PageHeader title="Người dùng">
      <Button v-if="can(PERMISSIONS.EXPORT_DATA)" variant="outline" :disabled="isExporting" @click="exportCsv">
        <LoaderCircle v-if="isExporting" class="size-4 animate-spin" aria-hidden="true" />
        <Download v-else class="size-4" aria-hidden="true" />
        Xuất CSV
      </Button>
      <Button v-if="can(PERMISSIONS.CREATE_USERS)" @click="dialogs?.openCreate()">
        <Plus class="size-4" aria-hidden="true" /> Thêm người dùng
      </Button>
    </PageHeader>

    <DataTable :list="list" :columns="COLUMNS" searchPlaceholder="Tìm theo tên, email" :selectable="canChange"
      emptyText="Chưa có người dùng nào.">
      <template #filters>
        <FilterSelect label="Trạng thái" :options="STATUSES" :modelValue="list.filters.isActive"
          @update:modelValue="list.setFilter('isActive', $event)" />
        <DateRangeFilter label="Tham gia" :from="list.filters.createdFrom" :to="list.filters.createdTo"
          @update:from="list.setFilter('createdFrom', $event)" @update:to="list.setFilter('createdTo', $event)" />
      </template>
      <template #bulk="{ ids }">
        <template v-if="can(PERMISSIONS.LOCK_USERS)">
          <Button size="sm" variant="outline" @click="dialogs?.openLock(rowsOf(ids))">Khoá</Button>
          <Button size="sm" variant="outline" @click="dialogs?.openUnlock(rowsOf(ids))">Mở khoá</Button>
        </template>
        <Button v-if="can(PERMISSIONS.DELETE_USERS)" size="sm" variant="outline" class="text-red-600"
          @click="dialogs?.openDelete(rowsOf(ids))">
          Xoá
        </Button>
      </template>
      <template #cell-fullName="{ row }">
        <router-link :to="`/users/${row.id}`" class="group flex w-fit max-w-full items-center gap-3">
          <UserAvatar :name="row.fullName" :src="row.avatar" />
          <span class="min-w-0">
            <span class="block truncate font-medium text-neutral-900 group-hover:underline">{{ row.fullName }}</span>
            <span class="block truncate text-neutral-500">{{ row.email }}</span>
          </span>
        </router-link>
      </template>
      <template #cell-createdAt="{ row }">{{ formatDate(row.createdAt) }}</template>
      <template #cell-friendCount="{ row }">{{ formatNumber(row.friendCount) }}</template>
      <template #cell-isActive="{ row }">
        <StatusBadge :status="row.isActive ? 'active' : 'locked'" />
        <span v-if="!row.isActive && row.lockedUntil" class="ml-2 text-xs text-neutral-500 whitespace-nowrap">
          đến {{ formatDateTime(row.lockedUntil) }}
        </span>
      </template>
      <template v-if="canChange" #actionsCell="{ row }">
        <RowActions :label="`Thao tác với ${row.fullName}`" :actions="actionsOf(row)" />
      </template>
    </DataTable>

    <UserActionDialogs ref="dialogs" @changed="list.reload()" @deleted="list.reload()" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';
import { Download, Eye, LoaderCircle, Plus } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { exportUsersApi, findUsersApi } from '@/apis/users';
import DataTable from '@/components/common/DataTable.vue';
import DateRangeFilter from '@/components/common/DateRangeFilter.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import RowActions from '@/components/common/RowActions.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/composables/useAccount';
import { useListQuery } from '@/composables/useListQuery';
import type { IColumn, IRowAction } from '@/interfaces/ui';
import type { IUser } from '@/interfaces/users';
import { downloadBlob } from '@/utils/download';
import { getErrorMessage } from '@/utils/errorMessage';
import { formatDate, formatDateTime, formatNumber } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import UserActionDialogs from './UserActionDialogs.vue';

const COLUMNS: IColumn[] = [
  { key: 'fullName', label: 'Người dùng', sortBy: 'fullName', class: 'max-w-xs' },
  { key: 'createdAt', label: 'Ngày tham gia', sortBy: 'createdAt' },
  { key: 'friendCount', label: 'Số bạn' },
  { key: 'isActive', label: 'Trạng thái' },
];
const STATUSES = [
  { value: '', label: 'Mọi trạng thái' },
  { value: 'true', label: 'Hoạt động' },
  { value: 'false', label: 'Bị khoá' },
];
const MAX_EXPORTED = 10_000;

const router = useRouter();
const { can, canAny } = useAccount();
const dialogs = useTemplateRef('dialogs');
const canChange = computed(() =>
  canAny([PERMISSIONS.EDIT_USERS, PERMISSIONS.LOCK_USERS, PERMISSIONS.DELETE_USERS]));

const list = useListQuery({
  fetcher: findUsersApi,
  filters: { isActive: '', createdFrom: '', createdTo: '' },
  sort: 'createdAt,desc',
});

const rowsOf = (ids: number[]) => list.items.filter(({ id }) => ids.includes(id));
const actionsOf = (user: IUser): IRowAction[] => [
  { label: 'Xem', icon: Eye, onSelect: () => router.push(`/users/${user.id}`) },
  ...(dialogs.value?.actionsFor(user) ?? []),
];

const isExporting = ref(false);
const exportCsv = async () => {
  isExporting.value = true;
  try {
    const { blob, isTruncated } = await exportUsersApi(list.params());
    downloadBlob(blob, `nguoi-dung-${new Date().toLocaleDateString('en-CA')}.csv`);
    if (isTruncated) {
      toast.warning(`Tệp chỉ có ${formatNumber(MAX_EXPORTED)} dòng đầu. Hãy lọc hẹp hơn để xuất phần còn lại.`);
    }
  } catch (error) {
    toast.error(getErrorMessage(error, 'Không xuất được danh sách. Vui lòng thử lại.'));
  } finally {
    isExporting.value = false;
  }
};
</script>

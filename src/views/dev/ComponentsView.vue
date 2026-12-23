<template>
  <div class="flex flex-col gap-8 p-4 lg:p-8">
    <PageHeader title="Component dùng chung" description="Chỉ có khi chạy ở môi trường dev.">
      <FilterSelect v-model="mode" label="Trạng thái bảng" :options="MODES" />
      <Button @click="isFormOpen = true">Mở form</Button>
      <Button variant="outline" @click="isReasonOpen = true">Hỏi lý do</Button>
      <ConfirmDialog title="Xoá mục này?" description="Mục sẽ vào thùng rác và khôi phục được." @confirm="toast('Đã xác nhận')">
        <Button variant="outline">Xác nhận thường</Button>
      </ConfirmDialog>
    </PageHeader>

    <div class="flex flex-wrap items-center gap-2">
      <StatusBadge status="active" />
      <StatusBadge status="hidden" />
      <StatusBadge status="locked" />
      <StatusBadge status="pending" />
      <StatusBadge status="info" text="Thông tin" />
      <UserAvatar name="Nguyễn Văn An" size="sm" />
      <UserAvatar name="Trần Bình" />
      <UserAvatar name="Ảnh hỏng" src="/khong-co.png" size="lg" />
    </div>

    <DetailTabs :tabs="TABS">
      <template #table>
        <DataTable :key="mode" :list="list" :columns="COLUMNS" searchPlaceholder="Tìm theo tên" selectable>
          <template #filters>
            <FilterSelect label="Trạng thái" :options="STATUSES" :modelValue="list.filters.status"
              @update:modelValue="list.setFilter('status', $event)" />
          </template>
          <template #actions><Button size="sm">Thêm</Button></template>
          <template #bulk="{ ids, clear }">
            <Button size="sm" variant="outline" @click="toast(`Dòng ${ids.join(', ')}`); clear()">Làm gì đó</Button>
          </template>
          <template #cell-status="{ row }"><StatusBadge :status="row.status" /></template>
          <template #actionsCell="{ row }"><RowActions :actions="actionsOf(row)" /></template>
        </DataTable>
      </template>
      <template #select>
        <div class="max-w-sm rounded-xl border border-neutral-200 bg-white p-4">
          <FormField v-slot="{ id }" label="Người dùng" hint="Tìm trên server, không chỉ 100 dòng đầu.">
            <RemoteSelect :id="id" v-model="selectedId" :search="searchFake" withAvatar />
          </FormField>
          <p class="mt-2 text-sm text-neutral-500">Đang chọn: {{ selectedId ?? 'chưa có' }}</p>
        </div>
      </template>
    </DetailTabs>

    <FormDialog v-model:open="isFormOpen" title="Form mẫu" description="Để trống tên để xem lỗi." :action="saveFake">
      <FormField v-slot="{ id }" label="Tên" required><Input :id="id" v-model="name" /></FormField>
      <FormField v-slot="{ id }" label="Người dùng">
        <RemoteSelect :id="id" v-model="selectedId" :search="searchFake" withAvatar />
      </FormField>
    </FormDialog>
    <ConfirmDialog v-model:open="isReasonOpen" title="Khoá người dùng?" confirmText="Khoá" reasonLabel="Lý do"
      reasonHint="Người dùng sẽ thấy lý do này khi đăng nhập." requireReason
      description="Người này bị đăng xuất khỏi mọi thiết bị." :action="failFake" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { Pencil, Trash2 } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import DataTable from '@/components/common/DataTable.vue';
import DetailTabs from '@/components/common/DetailTabs.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import FormDialog, { FormError } from '@/components/common/FormDialog.vue';
import FormField from '@/components/common/FormField.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import RemoteSelect from '@/components/common/RemoteSelect.vue';
import RowActions from '@/components/common/RowActions.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useListQuery } from '@/composables/useListQuery';
import type { IColumn, IRowAction, ITab } from '@/interfaces/ui';

interface IRow { id: number; name: string; status: 'active' | 'hidden' }

const MODES = [
  { value: 'data', label: 'Có dữ liệu' }, { value: 'empty', label: 'Trống' },
  { value: 'loading', label: 'Đang tải' }, { value: 'error', label: 'Lỗi' },
];
const STATUSES = [
  { value: '', label: 'Mọi trạng thái' }, { value: 'active', label: 'Hoạt động' }, { value: 'hidden', label: 'Đang ẩn' },
];
const TABS: ITab[] = [{ key: 'table', label: 'Bảng', count: 57 }, { key: 'select', label: 'Ô chọn' }];
const COLUMNS: IColumn[] = [
  { key: 'id', label: 'Mã', sortBy: 'id' }, { key: 'name', label: 'Tên', sortBy: 'name' }, { key: 'status', label: 'Trạng thái' },
];
const ROWS: IRow[] = Array.from({ length: 57 }, (_, index) =>
  ({ id: index + 1, name: `Dòng số ${index + 1}`, status: index % 3 ? 'active' : 'hidden' }));

const mode = ref('data');
const isFormOpen = ref(false);
const isReasonOpen = ref(false);
const name = ref('');
const selectedId = ref<number | null>(null);

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Short texts answer last, to see that late answers are dropped
const fetchFake = async (params: Record<string, unknown>) => {
  const keyword = String(params.keyword ?? '').toLowerCase();
  await wait(mode.value === 'loading' ? 1e9 : Math.max(100, 900 - keyword.length * 200));
  if (mode.value === 'error') throw new Error();
  const [field = 'id', direction] = String(params.sort ?? 'id,asc').split(',') as [keyof IRow, string];
  const rows = mode.value === 'empty' ? [] : ROWS
    .filter((row) => row.name.toLowerCase().includes(keyword) && (!params.status || row.status === params.status))
    .sort((a, b) => (a[field] > b[field] ? 1 : -1) * (direction === 'desc' ? -1 : 1));
  const page = Number(params.page);
  const size = Number(params.size);
  return {
    status: 200, message: '', errors: [],
    data: {
      page, size, items: rows.slice(page * size, (page + 1) * size), totalItems: rows.length,
      totalPages: Math.ceil(rows.length / size),
    },
  };
};
const list = useListQuery<IRow, { status: string }>({ fetcher: fetchFake, filters: { status: '' }, size: 10 });
watch(mode, () => list.reload());

const searchFake = async (q: string) => {
  await wait(300);
  return ROWS.filter((row) => row.name.includes(q)).slice(0, 8)
    .map((row) => ({ id: row.id, label: row.name, subtitle: `dong${row.id}@example.com` }));
};
const saveFake = async () => {
  await wait(600);
  if (!name.value) throw new FormError('Hãy nhập tên.');
  toast.success('Đã lưu.');
};
const failFake = async () => {
  await wait(600);
  throw new Error();
};
const actionsOf = (row: IRow): IRowAction[] => [
  { label: 'Sửa', icon: Pencil, onSelect: () => toast(`Sửa ${row.name}`) },
  { label: 'Cần quyền lạ', permission: 'PERM_NONE', onSelect: () => undefined },
  { label: 'Xoá', icon: Trash2, isDangerous: true, onSelect: () => { isReasonOpen.value = true; } },
];
</script>

<template>
  <DataTable :list="list" :columns="COLUMNS" searchPlaceholder="Tìm theo tiêu đề, nội dung"
    emptyText="Chưa có thông báo nào.">
    <template #actions>
      <Button @click="openForm(null)"><Plus class="size-4" aria-hidden="true" /> Thêm thông báo</Button>
    </template>
    <template #cell-title="{ row }">
      <span class="block break-words font-medium text-neutral-900">{{ row.title }}</span>
      <span class="line-clamp-2 break-words text-neutral-600">{{ row.content }}</span>
    </template>
    <template #cell-level="{ row }">
      <span class="whitespace-nowrap">{{ LEVEL_LABELS[row.level] }}</span>
    </template>
    <template #cell-startsAt="{ row }">
      <span class="whitespace-nowrap">{{ formatDateTime(row.startsAt) }}</span>
    </template>
    <template #cell-endsAt="{ row }">
      <span class="whitespace-nowrap">{{ row.endsAt ? formatDateTime(row.endsAt) : 'Không hết hạn' }}</span>
    </template>
    <template #cell-status="{ row }">
      <StatusBadge v-if="row.isActive" :status="STATUSES[row.status].tone" :text="STATUSES[row.status].label" />
      <StatusBadge v-else status="hidden" />
    </template>
    <template #actionsCell="{ row }">
      <RowActions :label="`Thao tác với ${row.title}`" :actions="actionsOf(row)" />
    </template>
  </DataTable>

  <FormDialog v-model:open="isFormOpen" :title="edited ? 'Sửa thông báo' : 'Thêm thông báo'"
    description="Mọi người dùng thấy thông báo này ở đầu trang web, trừ khi đang trong phòng họp."
    :submitText="edited ? 'Lưu' : 'Thêm'" :action="save">
    <FormField v-slot="{ id }" label="Tiêu đề" required>
      <Input :id="id" v-model="form.title" maxlength="150" required />
    </FormField>
    <FormField v-slot="{ id }" label="Nội dung" required hint="Chữ thuần, tối đa 1.000 ký tự.">
      <Textarea :id="id" v-model="form.content" maxlength="1000" rows="4" required />
    </FormField>
    <FormField v-slot="{ id }" label="Mức độ" hint="Cảnh báo hiện trước thông tin.">
      <select :id="id" v-model="form.level"
        class="h-9 rounded-md border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
        <option v-for="(label, level) in LEVEL_LABELS" :key="level" :value="level">{{ label }}</option>
      </select>
    </FormField>
    <div class="grid gap-4 sm:grid-cols-2">
      <FormField v-slot="{ id }" label="Bắt đầu" required hint="Giờ Việt Nam.">
        <Input :id="id" v-model="form.startsAt" type="datetime-local" required />
      </FormField>
      <FormField v-slot="{ id }" label="Kết thúc" hint="Để trống nếu không hết hạn.">
        <Input :id="id" v-model="form.endsAt" type="datetime-local" :min="form.startsAt" />
      </FormField>
    </div>
    <div class="flex flex-col gap-1.5">
      <p class="text-sm font-medium text-neutral-800">Xem trước</p>
      <AnnouncementPreview :title="form.title" :content="form.content" :level="form.level" />
    </div>
  </FormDialog>
  <ConfirmDialog v-model:open="isConfirmOpen" v-bind="confirmation" />
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import {
  createAnnouncementApi, deleteAnnouncementApi, findAnnouncementsApi, updateAnnouncementApi,
} from '@/apis/announcements';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import DataTable from '@/components/common/DataTable.vue';
import FormDialog from '@/components/common/FormDialog.vue';
import FormField from '@/components/common/FormField.vue';
import RowActions from '@/components/common/RowActions.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useBusyAction } from '@/composables/useBusyAction';
import { useConfirmation } from '@/composables/useConfirmation';
import { useListQuery } from '@/composables/useListQuery';
import type {
  AnnouncementLevel, AnnouncementStatus, IAnnouncement, IAnnouncementSave,
} from '@/interfaces/announcements';
import type { IColumn, IRowAction } from '@/interfaces/ui';
import { formatDateTime } from '@/utils/format';
import AnnouncementPreview from './AnnouncementPreview.vue';

const COLUMNS: IColumn[] = [
  { key: 'title', label: 'Thông báo', sortBy: 'title', class: 'min-w-48 max-w-md' },
  { key: 'level', label: 'Mức độ' },
  { key: 'startsAt', label: 'Bắt đầu', sortBy: 'startsAt' },
  { key: 'endsAt', label: 'Kết thúc' },
  { key: 'status', label: 'Trạng thái' },
];
const LEVEL_LABELS: Record<AnnouncementLevel, string> = { INFO: 'Thông tin', WARNING: 'Cảnh báo' };
const STATUSES: Record<AnnouncementStatus, { label: string; tone: 'info' | 'success' | 'neutral' }> = {
  UPCOMING: { label: 'Sắp hiện', tone: 'info' },
  ACTIVE: { label: 'Đang hiện', tone: 'success' },
  ENDED: { label: 'Đã hết', tone: 'neutral' },
};

const list = useListQuery({ fetcher: findAnnouncementsApi, sort: 'startsAt,desc' });

const isFormOpen = ref(false);
const edited = ref<IAnnouncement | null>(null);
const form = reactive({ title: '', content: '', level: 'INFO' as AnnouncementLevel, startsAt: '', endsAt: '' });

// For datetime-local, in Vietnam wherever the admin is
const nowInVietnam = () =>
  new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(0, 16).replace(' ', 'T');

const openForm = (announcement: IAnnouncement | null) => {
  edited.value = announcement;
  Object.assign(form, {
    title: announcement?.title ?? '',
    content: announcement?.content ?? '',
    level: announcement?.level ?? 'INFO',
    startsAt: announcement?.startsAt.slice(0, 16) ?? nowInVietnam(),
    endsAt: announcement?.endsAt?.slice(0, 16) ?? '',
  });
  isFormOpen.value = true;
};

const save = async () => {
  const payload: IAnnouncementSave = {
    title: form.title.trim(),
    content: form.content.trim(),
    level: form.level,
    startsAt: form.startsAt,
    endsAt: form.endsAt || null,
    isActive: edited.value?.isActive ?? true,
  };
  await (edited.value ? updateAnnouncementApi(edited.value.id, payload) : createAnnouncementApi(payload));
  toast.success(edited.value ? 'Đã lưu' : 'Đã thêm thông báo');
  list.reload();
};

const { run } = useBusyAction();
const setActive = ({ id, title, content, level, startsAt, endsAt }: IAnnouncement, isActive: boolean) =>
  run(async () => {
    await updateAnnouncementApi(id, { title, content, level, startsAt, endsAt, isActive });
    await list.reload();
  }, isActive ? 'Đã hiện lại thông báo' : 'Đã ẩn thông báo');

const { isOpen: isConfirmOpen, confirmation, ask } = useConfirmation();
const actionsOf = (announcement: IAnnouncement): IRowAction[] => [
  { label: 'Sửa', icon: Pencil, onSelect: () => openForm(announcement) },
  { label: 'Ẩn', icon: EyeOff, isHidden: !announcement.isActive, onSelect: () => setActive(announcement, false) },
  { label: 'Hiện lại', icon: Eye, isHidden: announcement.isActive, onSelect: () => setActive(announcement, true) },
  {
    label: 'Xoá', icon: Trash2, isDangerous: true,
    onSelect: () => ask({
      title: `Xoá thông báo ${announcement.title}?`,
      description: 'Người dùng không thấy nữa. Không khôi phục được.',
      confirmText: 'Xoá',
      dangerous: true,
      action: async () => {
        await deleteAnnouncementApi(announcement.id);
        toast.success('Đã xoá thông báo');
        list.reload();
      },
    }),
  },
];
</script>

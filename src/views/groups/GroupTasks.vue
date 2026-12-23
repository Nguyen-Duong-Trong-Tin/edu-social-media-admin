<template>
  <DataTable :list="list" :columns="COLUMNS" searchPlaceholder="Tìm theo tên bài tập" emptyText="Chưa có bài tập nào."
    :onRowClick="open">
    <template #filters>
      <FilterSelect label="Trạng thái" :options="VISIBLE_OPTIONS" :modelValue="list.filters.isActive"
        @update:modelValue="list.setFilter('isActive', $event)" />
    </template>
    <template v-if="can(PERMISSIONS.CREATE_GROUPS)" #actions>
      <Button @click="openForm(null)"><Plus class="size-4" aria-hidden="true" /> Thêm bài tập</Button>
    </template>
    <template #cell-name="{ row }">
      <button type="button" class="block max-w-full truncate text-left font-medium text-neutral-900 hover:underline"
        @click="open(row)">
        {{ row.name }}
      </button>
    </template>
    <template #cell-deadline="{ row }">{{ row.deadline ? formatDateTime(row.deadline) : 'Không hạn' }}</template>
    <template #cell-createdAt="{ row }">{{ formatDateTime(row.createdAt) }}</template>
    <template #cell-isActive="{ row }"><StatusBadge :status="row.isActive ? 'active' : 'hidden'" /></template>
    <template #actionsCell="{ row }">
      <RowActions :label="`Thao tác với ${row.name}`" :actions="actionsOf(row)" />
    </template>
  </DataTable>

  <SidePanel v-model:open="isPanelOpen" :title="opened?.name ?? ''" wide>
    <div v-if="opened" class="flex flex-col gap-4 text-sm">
      <p v-if="opened.description" class="whitespace-pre-line break-words">{{ opened.description }}</p>
      <MediaGallery :images="opened.images" :videos="opened.videos" />
      <p class="text-neutral-500">
        {{ opened.deadline ? `Hạn nộp: ${formatDateTime(opened.deadline)}` : 'Không có hạn nộp' }}.
        Chấm điểm là việc của giáo viên trong nhóm.
      </p>
      <TaskSubmissions :key="opened.id" :task="opened" />
    </div>
  </SidePanel>

  <FormDialog v-model:open="isFormOpen" :title="edited ? 'Sửa bài tập' : 'Thêm bài tập'"
    :submitText="edited ? 'Lưu' : 'Thêm'" :action="save">
    <FormField v-slot="{ id }" label="Tên bài tập" required>
      <Input :id="id" v-model="form.name" maxlength="255" required />
    </FormField>
    <FormField v-slot="{ id }" label="Mô tả">
      <Textarea :id="id" v-model="form.description" rows="4" />
    </FormField>
    <FormField v-slot="{ id }" label="Hạn nộp" :required="!!edited?.deadline"
      :hint="edited?.deadline ? 'Đổi được, nhưng không bỏ được hạn đã đặt.' : 'Để trống nếu không có hạn.'">
      <Input :id="id" v-model="form.deadline" type="datetime-local" :required="!!edited?.deadline" />
    </FormField>
  </FormDialog>
  <ConfirmDialog v-model:open="isConfirmOpen" v-bind="confirmation" />
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { Eye, EyeOff, ListChecks, Pencil, Plus, Trash2 } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { createGroupTaskApi, deleteGroupTaskApi, findGroupTasksApi, updateGroupTaskApi } from '@/apis/groups';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import DataTable from '@/components/common/DataTable.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import FormDialog from '@/components/common/FormDialog.vue';
import FormField from '@/components/common/FormField.vue';
import MediaGallery from '@/components/common/MediaGallery.vue';
import RowActions from '@/components/common/RowActions.vue';
import SidePanel from '@/components/common/SidePanel.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAccount } from '@/composables/useAccount';
import { useBusyAction } from '@/composables/useBusyAction';
import { useConfirmation } from '@/composables/useConfirmation';
import { useListQuery } from '@/composables/useListQuery';
import { VISIBLE_OPTIONS } from '@/configs/statusOptions';
import type { IGroupTask } from '@/interfaces/groups';
import type { IColumn, IRowAction } from '@/interfaces/ui';
import { formatDateTime } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import TaskSubmissions from './TaskSubmissions.vue';

const COLUMNS: IColumn[] = [
  { key: 'name', label: 'Bài tập', sortBy: 'name', class: 'max-w-sm' },
  { key: 'deadline', label: 'Hạn nộp', sortBy: 'deadline' },
  { key: 'createdAt', label: 'Ngày giao', sortBy: 'createdAt' },
  { key: 'isActive', label: 'Trạng thái' },
];
// "2026-01-31T23:59", what the input and the API both understand
const MINUTES_LENGTH = 16;

const props = defineProps<{ groupId: number }>();
const emit = defineEmits<{ changed: [] }>();

const { can } = useAccount();
const list = useListQuery({
  fetcher: (params) => findGroupTasksApi({ ...params, groupId: props.groupId }),
  filters: { isActive: '' },
  sort: 'createdAt,desc',
});

const isPanelOpen = ref(false);
const opened = ref<IGroupTask | null>(null);
const open = (task: IGroupTask) => {
  opened.value = task;
  isPanelOpen.value = true;
};

const isFormOpen = ref(false);
const edited = ref<IGroupTask | null>(null);
const form = reactive({ name: '', description: '', deadline: '' });
const openForm = (task: IGroupTask | null) => {
  edited.value = task;
  Object.assign(form, {
    name: task?.name ?? '', description: task?.description ?? '',
    deadline: task?.deadline?.slice(0, MINUTES_LENGTH) ?? '',
  });
  isFormOpen.value = true;
};
const save = async () => {
  const payload = {
    name: form.name.trim(), description: form.description.trim(), deadline: form.deadline || undefined,
  };
  if (edited.value) {
    await updateGroupTaskApi(edited.value.id, payload);
  } else {
    await createGroupTaskApi({ ...payload, groupId: props.groupId });
    emit('changed');
  }
  toast.success(edited.value ? 'Đã lưu' : `Đã thêm ${payload.name}`);
  list.reload();
};

const { run } = useBusyAction();
const { isOpen: isConfirmOpen, confirmation, ask } = useConfirmation();
const actionsOf = (task: IGroupTask): IRowAction[] => [
  { label: 'Xem bài nộp', icon: ListChecks, onSelect: () => open(task) },
  { label: 'Sửa', icon: Pencil, permission: PERMISSIONS.EDIT_GROUPS, onSelect: () => openForm(task) },
  {
    label: task.isActive ? 'Ẩn' : 'Hiện', icon: task.isActive ? EyeOff : Eye, permission: PERMISSIONS.EDIT_GROUPS,
    onSelect: () => run(async () => {
      await updateGroupTaskApi(task.id, { isActive: !task.isActive });
      list.reload();
    }, task.isActive ? 'Đã ẩn bài tập' : 'Đã hiện lại bài tập'),
  },
  {
    label: 'Xoá', icon: Trash2, permission: PERMISSIONS.DELETE_GROUPS, isDangerous: true,
    onSelect: () => ask({
      title: `Xoá ${task.name}?`,
      description: 'Bài tập biến mất với cả nhóm. Có thể khôi phục trong Hệ thống, mục Thùng rác.',
      confirmText: 'Xoá',
      dangerous: true,
      action: async () => {
        await deleteGroupTaskApi(task.id);
        toast.success(`Đã xoá ${task.name}`);
        list.reload();
        emit('changed');
      },
    }),
  },
];
</script>

<template>
  <DataTable :list="list" :columns="COLUMNS" searchPlaceholder="Tìm theo tên chủ đề" emptyText="Chưa có chủ đề nào.">
    <template v-if="can(PERMISSIONS.CREATE_GROUPS)" #actions>
      <Button @click="openForm(null)"><Plus class="size-4" aria-hidden="true" /> Thêm chủ đề</Button>
    </template>
    <template #cell-name="{ row }"><span class="font-medium text-neutral-900">{{ row.name }}</span></template>
    <template #cell-description="{ row }">
      <span class="line-clamp-2 break-words">{{ row.description || '—' }}</span>
    </template>
    <template v-if="canAny([PERMISSIONS.EDIT_GROUPS, PERMISSIONS.DELETE_GROUPS])" #actionsCell="{ row }">
      <RowActions :label="`Thao tác với ${row.name}`" :actions="actionsOf(row)" />
    </template>
  </DataTable>

  <FormDialog v-model:open="isFormOpen" :title="edited ? 'Sửa chủ đề' : 'Thêm chủ đề'"
    :submitText="edited ? 'Lưu' : 'Thêm'" :action="save">
    <FormField v-slot="{ id }" label="Tên chủ đề" required>
      <Input :id="id" v-model="form.name" maxlength="100" required />
    </FormField>
    <FormField v-slot="{ id }" label="Mô tả">
      <Textarea :id="id" v-model="form.description" rows="3" />
    </FormField>
  </FormDialog>
  <ConfirmDialog v-model:open="isConfirmOpen" v-bind="confirmation" />
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { Pencil, Plus, Trash2 } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { createGroupTopicApi, deleteGroupTopicApi, findGroupTopicsApi, updateGroupTopicApi } from '@/apis/groups';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import DataTable from '@/components/common/DataTable.vue';
import FormDialog from '@/components/common/FormDialog.vue';
import FormField from '@/components/common/FormField.vue';
import RowActions from '@/components/common/RowActions.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAccount } from '@/composables/useAccount';
import { useConfirmation } from '@/composables/useConfirmation';
import { useListQuery } from '@/composables/useListQuery';
import type { IGroupTopic } from '@/interfaces/groups';
import type { IColumn, IRowAction } from '@/interfaces/ui';
import { PERMISSIONS } from '@/utils/permission';

const COLUMNS: IColumn[] = [
  { key: 'name', label: 'Chủ đề', sortBy: 'name' },
  { key: 'description', label: 'Mô tả', class: 'max-w-lg' },
];

const { can, canAny } = useAccount();
const list = useListQuery({ fetcher: findGroupTopicsApi, sort: 'name,asc' });

const isFormOpen = ref(false);
const edited = ref<IGroupTopic | null>(null);
const form = reactive({ name: '', description: '' });

const openForm = (topic: IGroupTopic | null) => {
  edited.value = topic;
  Object.assign(form, { name: topic?.name ?? '', description: topic?.description ?? '' });
  isFormOpen.value = true;
};
const save = async () => {
  const payload = { name: form.name.trim(), description: form.description.trim() };
  await (edited.value ? updateGroupTopicApi(edited.value.id, payload) : createGroupTopicApi(payload));
  toast.success(edited.value ? 'Đã lưu' : `Đã thêm ${payload.name}`);
  list.reload();
};

const { isOpen: isConfirmOpen, confirmation, ask } = useConfirmation();
const actionsOf = (topic: IGroupTopic): IRowAction[] => [
  { label: 'Sửa', icon: Pencil, permission: PERMISSIONS.EDIT_GROUPS, onSelect: () => openForm(topic) },
  {
    label: 'Xoá', icon: Trash2, permission: PERMISSIONS.DELETE_GROUPS, isDangerous: true,
    onSelect: () => ask({
      title: `Xoá chủ đề ${topic.name}?`,
      description: 'Chỉ xoá được khi không còn nhóm nào dùng. Không khôi phục được.',
      confirmText: 'Xoá',
      dangerous: true,
      action: async () => {
        await deleteGroupTopicApi(topic.id);
        toast.success(`Đã xoá ${topic.name}`);
        list.reload();
      },
    }),
  },
];
</script>

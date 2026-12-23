<template>
  <FormDialog v-model:open="isFormOpen" :title="edited ? 'Sửa nhóm' : 'Thêm nhóm'"
    :submitText="edited ? 'Lưu' : 'Thêm'" :action="save">
    <FormField v-slot="{ id }" label="Tên nhóm" required>
      <Input :id="id" v-model="form.name" maxlength="255" required />
    </FormField>
    <FormField v-slot="{ id }" label="Chủ đề" required>
      <RemoteSelect :id="id" v-model="form.groupTopicId" :search="searchTopics"
        :initialLabel="edited?.groupTopicName ?? ''" />
    </FormField>
    <FormField v-slot="{ id }" label="Mô tả">
      <Textarea :id="id" v-model="form.description" rows="3" />
    </FormField>
    <FormField v-slot="{ id }" label="Lời mời" hint="Hiện cho người chưa vào nhóm.">
      <Textarea :id="id" v-model="form.invitation" rows="2" />
    </FormField>
  </FormDialog>
  <ConfirmDialog v-model:open="isConfirmOpen" v-bind="confirmation" />
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { Eye, EyeOff, Pencil, Trash2 } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { createGroupApi, deleteGroupApi, updateGroupApi } from '@/apis/groups';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import FormDialog, { FormError } from '@/components/common/FormDialog.vue';
import FormField from '@/components/common/FormField.vue';
import RemoteSelect from '@/components/common/RemoteSelect.vue';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useBusyAction } from '@/composables/useBusyAction';
import { useConfirmation } from '@/composables/useConfirmation';
import type { IGroup } from '@/interfaces/groups';
import type { IRowAction } from '@/interfaces/ui';
import { PERMISSIONS } from '@/utils/permission';
import { searchTopics } from '@/utils/remoteOptions';

// Everything an admin can do to a group itself, for the list and for the page of one group
const emit = defineEmits<{ changed: []; created: [group: IGroup]; deleted: [] }>();

const isFormOpen = ref(false);
const edited = ref<IGroup | null>(null);
const form = reactive({ name: '', groupTopicId: null as number | null, description: '', invitation: '' });

const openForm = (group: IGroup | null) => {
  edited.value = group;
  Object.assign(form, {
    name: group?.name ?? '', groupTopicId: group?.groupTopicId ?? null,
    description: group?.description ?? '', invitation: group?.invitation ?? '',
  });
  isFormOpen.value = true;
};

const save = async () => {
  if (!form.groupTopicId) throw new FormError('Hãy chọn chủ đề.');
  const payload = {
    name: form.name.trim(), groupTopicId: form.groupTopicId,
    description: form.description.trim(), invitation: form.invitation.trim(),
  };
  if (edited.value) {
    await updateGroupApi(edited.value.id, payload);
    toast.success('Đã lưu');
    emit('changed');
  } else {
    const { data } = await createGroupApi(payload);
    emit('created', data);
  }
};

const { run } = useBusyAction();
const show = (group: IGroup) => run(async () => {
  await updateGroupApi(group.id, { isActive: true });
  emit('changed');
}, `Đã hiện lại ${group.name}`);

const { isOpen: isConfirmOpen, confirmation, ask } = useConfirmation();
const askHide = (group: IGroup) => ask({
  title: `Ẩn ${group.name}?`,
  description: 'Thành viên không mở được nhóm nữa, cho đến khi bạn hiện lại.',
  confirmText: 'Ẩn',
  dangerous: true,
  action: async () => {
    await updateGroupApi(group.id, { isActive: false });
    toast.success(`Đã ẩn ${group.name}`);
    emit('changed');
  },
});
const askDelete = (group: IGroup) => ask({
  title: `Xoá ${group.name}?`,
  description: 'Nhóm biến mất với mọi thành viên. Có thể khôi phục trong Hệ thống, mục Thùng rác.',
  confirmText: 'Xoá',
  dangerous: true,
  action: async () => {
    await deleteGroupApi(group.id);
    toast.success(`Đã xoá ${group.name}`);
    emit('deleted');
  },
});

const actionsFor = (group: IGroup): IRowAction[] => [
  { label: 'Sửa', icon: Pencil, permission: PERMISSIONS.EDIT_GROUPS, onSelect: () => openForm(group) },
  {
    label: 'Ẩn', icon: EyeOff, permission: PERMISSIONS.EDIT_GROUPS, isHidden: !group.isActive,
    onSelect: () => askHide(group),
  },
  {
    label: 'Hiện', icon: Eye, permission: PERMISSIONS.EDIT_GROUPS, isHidden: group.isActive,
    onSelect: () => show(group),
  },
  {
    label: 'Xoá', icon: Trash2, permission: PERMISSIONS.DELETE_GROUPS, isDangerous: true,
    onSelect: () => askDelete(group),
  },
];

defineExpose({ actionsFor, openCreate: () => openForm(null) });
</script>

<template>
  <DataTable :list="list" :columns="COLUMNS" emptyText="Chưa có phòng chat nào." :onRowClick="open">
    <template #cell-name="{ row }">
      <button type="button" class="block max-w-full truncate text-left font-medium text-neutral-900 hover:underline"
        @click="open(row)">
        {{ row.name }}
      </button>
    </template>
    <template #cell-createdAt="{ row }">{{ formatDateTime(row.createdAt) }}</template>
    <template #cell-isActive="{ row }"><StatusBadge :status="row.isActive ? 'active' : 'hidden'" /></template>
    <template #actionsCell="{ row }">
      <RowActions :label="`Thao tác với ${row.name}`" :actions="actionsOf(row)" />
    </template>
  </DataTable>

  <SidePanel v-model:open="isPanelOpen" :title="opened?.name ?? ''" wide>
    <ChatMessages v-if="opened" :key="opened.id" :roomId="opened.id" />
  </SidePanel>

  <FormDialog v-model:open="isFormOpen" title="Đổi tên phòng chat" :action="rename">
    <FormField v-slot="{ id }" label="Tên phòng" required>
      <Input :id="id" v-model="name" maxlength="255" required />
    </FormField>
  </FormDialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Eye, EyeOff, MessagesSquare, Pencil } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { findChatRoomsApi, updateChatRoomApi } from '@/apis/chats';
import DataTable from '@/components/common/DataTable.vue';
import FormDialog from '@/components/common/FormDialog.vue';
import FormField from '@/components/common/FormField.vue';
import RowActions from '@/components/common/RowActions.vue';
import SidePanel from '@/components/common/SidePanel.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import { Input } from '@/components/ui/input';
import { useBusyAction } from '@/composables/useBusyAction';
import { useListQuery } from '@/composables/useListQuery';
import type { IChatRoom } from '@/interfaces/chats';
import type { IColumn, IRowAction } from '@/interfaces/ui';
import { formatDateTime } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import ChatMessages from './ChatMessages.vue';

const COLUMNS: IColumn[] = [
  { key: 'name', label: 'Phòng', class: 'max-w-sm' },
  { key: 'createdAt', label: 'Ngày tạo' },
  { key: 'isActive', label: 'Trạng thái' },
];

const props = defineProps<{ groupId: number }>();

const list = useListQuery({ fetcher: (params) => findChatRoomsApi({ ...params, groupId: props.groupId }) });

const isPanelOpen = ref(false);
const opened = ref<IChatRoom | null>(null);
const open = (room: IChatRoom) => {
  opened.value = room;
  isPanelOpen.value = true;
};

const isFormOpen = ref(false);
const renamed = ref<IChatRoom | null>(null);
const name = ref('');
const rename = async () => {
  await updateChatRoomApi(renamed.value!.id, { name: name.value.trim() });
  toast.success('Đã đổi tên');
  list.reload();
};

const { run } = useBusyAction();
const actionsOf = (room: IChatRoom): IRowAction[] => [
  { label: 'Xem tin nhắn', icon: MessagesSquare, onSelect: () => open(room) },
  {
    label: 'Đổi tên', icon: Pencil, permission: PERMISSIONS.EDIT_CHATS,
    onSelect: () => {
      renamed.value = room;
      name.value = room.name;
      isFormOpen.value = true;
    },
  },
  {
    label: room.isActive ? 'Ẩn' : 'Hiện', icon: room.isActive ? EyeOff : Eye, permission: PERMISSIONS.EDIT_CHATS,
    onSelect: () => run(async () => {
      await updateChatRoomApi(room.id, { isActive: !room.isActive });
      list.reload();
    }, room.isActive ? 'Đã ẩn phòng chat' : 'Đã hiện lại phòng chat'),
  },
];
</script>

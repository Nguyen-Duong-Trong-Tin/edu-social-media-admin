<template>
  <DataTable :list="list" :columns="COLUMNS" searchPlaceholder="Tìm trong tin nhắn" emptyText="Chưa có tin nhắn nào.">
    <template #cell-content="{ row }">
      <p class="text-xs text-neutral-500">
        <span class="font-medium text-neutral-900">{{ row.userFullName ?? '—' }}</span> · {{ formatDateTime(row.createdAt) }}
      </p>
      <p v-if="row.content" class="whitespace-pre-line break-words">{{ row.content }}</p>
      <MediaGallery class="mt-1 max-w-60" :images="row.images" :videos="row.videos" />
    </template>
    <template v-if="can(PERMISSIONS.DELETE_CHATS)" #actionsCell="{ row }">
      <Button variant="ghost" size="icon" class="size-8 text-red-600" aria-label="Xoá tin nhắn" @click="askDelete(row.id)">
        <Trash2 class="size-4" />
      </Button>
    </template>
  </DataTable>
  <ConfirmDialog v-model:open="isConfirmOpen" v-bind="confirmation" />
</template>

<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { deleteChatMessageApi, findChatMessagesApi } from '@/apis/chats';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import DataTable from '@/components/common/DataTable.vue';
import MediaGallery from '@/components/common/MediaGallery.vue';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/composables/useAccount';
import { useConfirmation } from '@/composables/useConfirmation';
import { useListQuery } from '@/composables/useListQuery';
import type { IColumn } from '@/interfaces/ui';
import { formatDateTime } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';

const COLUMNS: IColumn[] = [{ key: 'content', label: 'Tin nhắn, mới nhất trước' }];

// Give it a key: it belongs to one room. Admins read and delete, they never write
const props = defineProps<{ roomId: number }>();

const { can } = useAccount();
const list = useListQuery({
  fetcher: (params) => findChatMessagesApi({ ...params, chatRoomId: props.roomId }),
  sort: 'createdAt,desc',
  isLocal: true,
});

const { isOpen: isConfirmOpen, confirmation, ask } = useConfirmation();
const askDelete = (id: number) => ask({
  title: 'Xoá tin nhắn này?',
  description: 'Tin nhắn biến mất với mọi người trong phòng. Không khôi phục được.',
  confirmText: 'Xoá',
  dangerous: true,
  action: async () => {
    await deleteChatMessageApi(id);
    toast.success('Đã xoá tin nhắn');
    list.reload();
  },
});
</script>

<template>
  <DataTable :list="list" :columns="columns" emptyText="Chưa có bài viết nào."
    :searchPlaceholder="kind === 'personal' ? 'Tìm trong nội dung' : 'Tìm theo tiêu đề'"
    :selectable="canEdit || canDelete" :onRowClick="(row) => { openedId = row.id; }">
    <template #filters>
      <RemoteFilter v-if="!authorId && can(PERMISSIONS.VIEW_USERS)" placeholder="Mọi tác giả" withAvatar
        :search="searchUsers" :findLabel="findUserLabel" :modelValue="list.filters.authorId"
        @update:modelValue="list.setFilter('authorId', $event)" />
      <FilterSelect label="Trạng thái" :options="VISIBLE_OPTIONS" :modelValue="list.filters.isActive"
        @update:modelValue="list.setFilter('isActive', $event)" />
      <FilterSelect v-if="kind === 'personal'" label="Phạm vi xem" :options="VISIBILITIES"
        :modelValue="list.filters.visibility" @update:modelValue="list.setFilter('visibility', $event)" />
    </template>
    <template #bulk="{ ids }">
      <template v-if="canEdit">
        <Button size="sm" variant="outline" :disabled="isBusy" @click="runBulk('HIDE', ids)">Ẩn</Button>
        <Button size="sm" variant="outline" :disabled="isBusy" @click="runBulk('SHOW', ids)">Hiện</Button>
      </template>
      <Button v-if="canDelete" size="sm" variant="outline" class="text-red-600" @click="askDelete(ids)">Xoá</Button>
    </template>

    <template #cell-summary="{ row }">
      <button type="button" class="block w-full text-left hover:underline" @click="openedId = row.id">
        <PostSummary :text="row.title ?? row.text" :images="row.images" />
      </button>
    </template>
    <template #cell-author="{ row }">{{ row.authorName ?? '—' }}</template>
    <template #cell-group="{ row }">{{ row.groupName ?? '—' }}</template>
    <template #cell-visibility="{ row }">{{ row.visibility ? VISIBILITY_LABELS[row.visibility] : '—' }}</template>
    <template #cell-createdAt="{ row }">
      <span class="whitespace-nowrap">{{ formatDateTime(row.createdAt) }}</span>
    </template>
    <template #cell-isActive="{ row }"><StatusBadge :status="row.isActive ? 'active' : 'hidden'" /></template>
    <template #actionsCell="{ row }"><RowActions :actions="actionsOf(row)" /></template>
  </DataTable>

  <SidePanel :open="!!opened" title="Bài viết" @update:open="openedId = null">
    <article v-if="opened" class="flex flex-col gap-4 text-sm">
      <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        <dt class="text-neutral-500">Tác giả</dt>
        <dd>
          <router-link v-if="opened.authorId && can(PERMISSIONS.VIEW_USERS)" :to="`/users/${opened.authorId}`"
            class="font-medium text-primary hover:underline">
            {{ opened.authorName ?? 'Xem tác giả' }}
          </router-link>
          <template v-else>{{ opened.authorName ?? '—' }}</template>
        </dd>
        <template v-if="opened.groupId">
          <dt class="text-neutral-500">Nhóm</dt>
          <dd>
            <router-link :to="`/groups/${opened.groupId}`" class="font-medium text-primary hover:underline">
              {{ opened.groupName ?? 'Xem nhóm' }}
            </router-link>
          </dd>
        </template>
        <template v-if="opened.visibility">
          <dt class="text-neutral-500">Phạm vi xem</dt>
          <dd>{{ VISIBILITY_LABELS[opened.visibility] }}</dd>
        </template>
        <dt class="text-neutral-500">Đăng lúc</dt>
        <dd>{{ formatDateTime(opened.createdAt) }}</dd>
        <dt class="text-neutral-500">Trạng thái</dt>
        <dd><StatusBadge :status="opened.isActive ? 'active' : 'hidden'" /></dd>
      </dl>
      <h3 v-if="opened.title" class="break-words text-base font-semibold text-neutral-900">{{ opened.title }}</h3>
      <p v-if="opened.text" class="whitespace-pre-line break-words text-neutral-900">{{ opened.text }}</p>
      <MediaGallery :images="opened.images" :videos="opened.videos" />
    </article>
    <template v-if="opened && (canEdit || canDelete)" #footer>
      <Button v-if="canEdit" variant="outline" :disabled="isBusy" @click="toggle(opened)">
        {{ opened.isActive ? 'Ẩn' : 'Hiện' }}
      </Button>
      <Button v-if="canDelete" class="bg-red-600 text-white hover:bg-red-700" @click="askDelete([opened.id])">
        Xoá
      </Button>
    </template>
  </SidePanel>

  <ConfirmDialog v-model:open="isDeleteOpen" confirmText="Xoá" :action="deletePosts"
    :title="deletedIds.length === 1 ? 'Xoá bài viết này?' : `Xoá ${deletedIds.length} bài viết?`"
    description="Bài viết biến mất với mọi người. Có thể khôi phục trong Hệ thống, mục Thùng rác." />
  <BulkResultDialog ref="bulkResult" />
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import { Eye, EyeOff, Trash2 } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { bulkPostsApi, deletePostApi, findPostsApi, showPostApi } from '@/apis/posts';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import BulkResultDialog from '@/components/common/BulkResultDialog.vue';
import DataTable from '@/components/common/DataTable.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import MediaGallery from '@/components/common/MediaGallery.vue';
import RemoteFilter from '@/components/common/RemoteFilter.vue';
import RowActions from '@/components/common/RowActions.vue';
import SidePanel from '@/components/common/SidePanel.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/composables/useAccount';
import { useBusyAction } from '@/composables/useBusyAction';
import { useListQuery } from '@/composables/useListQuery';
import { VISIBILITY_LABELS } from '@/configs/postLabels';
import { VISIBLE_OPTIONS } from '@/configs/statusOptions';
import type { IPost, PostBulkAction, PostKind } from '@/interfaces/posts';
import type { IColumn, IRowAction } from '@/interfaces/ui';
import { formatDateTime } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import { findUserLabel, searchUsers } from '@/utils/remoteOptions';
import PostSummary from './PostSummary.vue';

const VISIBILITIES = [
  { value: '', label: 'Mọi phạm vi' },
  ...Object.entries(VISIBILITY_LABELS).map(([value, label]) => ({ value, label })),
];
const BULK_VERBS: Record<PostBulkAction, string> = { HIDE: 'ẩn', SHOW: 'hiện', DELETE: 'xoá' };

// Of everybody, of one author or of one group. Give it a key when these can change
const props = defineProps<{ kind: PostKind; authorId?: number; groupId?: number }>();
const emit = defineEmits<{ changed: [] }>();

const { can } = useAccount();
const canEdit = computed(() => can(props.kind === 'personal' ? PERMISSIONS.EDIT_POST : PERMISSIONS.EDIT_GROUPS));
const canDelete = computed(() => can(props.kind === 'personal' ? PERMISSIONS.DELETE_POST : PERMISSIONS.DELETE_GROUPS));

const columns = ([
  { key: 'summary', label: 'Bài viết', class: 'min-w-60 max-w-md' },
  !props.authorId && { key: 'author', label: 'Tác giả' },
  props.kind === 'personal' && { key: 'visibility', label: 'Phạm vi xem' },
  props.kind === 'group' && !props.groupId && { key: 'group', label: 'Nhóm' },
  { key: 'createdAt', label: 'Đăng lúc', sortBy: 'createdAt' },
  { key: 'isActive', label: 'Trạng thái' },
] satisfies (IColumn | false)[]).filter((column) => column !== false);

const list = useListQuery({
  fetcher: (params) => findPostsApi(props.kind, {
    ...params, ...(props.authorId ? { authorId: props.authorId } : {}), groupId: props.groupId,
  }),
  filters: { authorId: '', isActive: '', visibility: '' },
  sort: 'createdAt,desc',
});

// Follows the list: a post that is gone closes the panel
const openedId = ref<number | null>(null);
const opened = computed(() => list.items.find(({ id }) => id === openedId.value));

const onChanged = () => {
  list.reload();
  emit('changed');
};

const { isBusy, run } = useBusyAction();
const toggle = ({ id, isActive }: IPost) => run(async () => {
  await showPostApi(props.kind, id, !isActive);
  onChanged();
}, isActive ? 'Đã ẩn bài viết' : 'Đã hiện lại bài viết');

const bulkResult = useTemplateRef('bulkResult');
const labelOf = (post: IPost | undefined) => (post?.title ?? post?.text)?.slice(0, 80);
const sendBulk = async (action: PostBulkAction, ids: number[]) => {
  const posts = list.items;
  const { data } = await bulkPostsApi(props.kind, ids, action);
  bulkResult.value?.show(BULK_VERBS[action], data, (id) => labelOf(posts.find((post) => post.id === id)));
  onChanged();
};
const runBulk = (action: PostBulkAction, ids: number[]) => run(() => sendBulk(action, ids));

const isDeleteOpen = ref(false);
const deletedIds = ref<number[]>([]);
const askDelete = (ids: number[]) => {
  deletedIds.value = ids;
  isDeleteOpen.value = true;
};
const deletePosts = async () => {
  const ids = deletedIds.value;
  if (ids.length > 1) {
    await sendBulk('DELETE', ids);
    return;
  }
  await deletePostApi(props.kind, ids[0]!);
  toast.success('Đã xoá bài viết');
  onChanged();
};

const actionsOf = (post: IPost): IRowAction[] => [
  { label: 'Xem', icon: Eye, onSelect: () => { openedId.value = post.id; } },
  {
    label: post.isActive ? 'Ẩn' : 'Hiện', icon: post.isActive ? EyeOff : Eye, isHidden: !canEdit.value,
    onSelect: () => toggle(post),
  },
  { label: 'Xoá', icon: Trash2, isHidden: !canDelete.value, isDangerous: true, onSelect: () => askDelete([post.id]) },
];
</script>

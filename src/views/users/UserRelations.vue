<template>
  <DataTable :list="list" :columns="columns" :emptyText="texts.empty" :rowKey="(row) => row.user.id">
    <template #cell-user="{ row }">
      <router-link :to="`/users/${row.user.id}`" class="flex w-fit items-center gap-3 hover:underline">
        <UserAvatar size="sm" :name="row.user.fullName" :src="row.user.avatar" />
        <span class="font-medium text-neutral-900">{{ row.user.fullName }}</span>
      </router-link>
    </template>
    <template #cell-time="{ row }">{{ formatDateTime(row.time) }}</template>
  </DataTable>
</template>

<script setup lang="ts">
import { findUserBlocksApi, findUserFriendsApi } from '@/apis/users';
import DataTable from '@/components/common/DataTable.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { useListQuery } from '@/composables/useListQuery';
import type { IColumn } from '@/interfaces/ui';
import type { IUserBlock, IUserFriend } from '@/interfaces/users';
import { formatDateTime } from '@/utils/format';

// Give it a key: it belongs to one user and one kind
const props = defineProps<{ userId: number; kind: 'friends' | 'blocks' }>();

const texts = {
  friends: { time: 'Là bạn từ', empty: 'Chưa có bạn bè.' },
  blocks: { time: 'Chặn lúc', empty: 'Chưa chặn ai.' },
}[props.kind];
const columns: IColumn[] = [{ key: 'user', label: 'Người dùng' }, { key: 'time', label: texts.time }];

const list = useListQuery({
  fetcher: async (params) => {
    const response = await (props.kind === 'friends' ? findUserFriendsApi : findUserBlocksApi)(props.userId, params);
    const items = (response.data.items as (IUserFriend | IUserBlock)[])
      .map((item) => ({ user: item.user, time: 'friendsSince' in item ? item.friendsSince : item.blockedAt }));
    return { ...response, data: { ...response.data, items } };
  },
});
</script>

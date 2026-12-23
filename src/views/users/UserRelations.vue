<template>
  <Card class="shadow-sm p-6 gap-4">
    <Table>
      <TableHeader>
        <TableRow class="border-neutral-200 border-solid">
          <TableHead class="text-neutral-500">User</TableHead>
          <TableHead class="text-neutral-500">{{ texts.time }}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="row in rows" :key="row.user.id" class="border-neutral-200 border-solid">
          <TableCell>
            <router-link :to="`/users/${row.user.id}`" class="flex items-center gap-3 w-fit hover:underline">
              <img alt="" class="size-8 object-cover rounded-full bg-neutral-100"
                :src="row.user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(row.user.fullName)}`" />
              <span class="font-medium text-neutral-900">{{ row.user.fullName }}</span>
            </router-link>
          </TableCell>
          <TableCell class="text-neutral-500">{{ formatDateTime(row.time) }}</TableCell>
        </TableRow>
        <TableRow v-if="!rows?.length">
          <TableCell colspan="2" class="text-center py-8 text-neutral-400">
            {{ loadError || (rows ? texts.empty : 'Loading...') }}
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>

    <TablePagination v-if="rows?.length" :page="page" :totalPages="totalPages" @change="changePage" />
  </Card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useStore } from 'vuex';

import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import TablePagination from '@/components/TablePagination.vue';
import type { IUserBlock, IUserFriend } from '@/interfaces/users';
import { formatDateTime } from '@/utils/format';

const PAGE_SIZE = 10;

const TEXTS = {
  friends: { time: 'Friends since', empty: 'No friends yet.' },
  blocks: { time: 'Blocked at', empty: 'Nobody is blocked.' },
};

// Give it a key: it loads once for each user and kind
const props = defineProps<{
  userId: number;
  kind: 'friends' | 'blocks';
}>();

const store = useStore();
const page = ref(0);
const loadError = ref('');

const texts = computed(() => TEXTS[props.kind]);
const result = computed(() => (props.kind === 'friends' ? store.state.users.userFriends : store.state.users.userBlocks));
const totalPages = computed<number>(() => result.value?.totalPages ?? 0);
const rows = computed(() =>
  (result.value?.items as (IUserFriend | IUserBlock)[] | undefined)?.map((item) => ({
    user: item.user,
    time: 'friendsSince' in item ? item.friendsSince : item.blockedAt,
  })));

const fetchRows = async () => {
  const action = props.kind === 'friends' ? 'users/findUserFriendsAction' : 'users/findUserBlocksAction';
  try {
    await store.dispatch(action, { userId: props.userId, page: page.value, size: PAGE_SIZE });
    loadError.value = '';
  } catch (error) {
    console.error('Failed to load the relations of the user:', error);
    loadError.value = 'Failed to load the list.';
  }
};

const changePage = (newPage: number) => {
  page.value = newPage;
  fetchRows();
};

fetchRows();
</script>

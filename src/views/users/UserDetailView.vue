<template>
  <div class="flex p-8 flex-col flex-1 gap-6">
    <router-link to="/users" class="flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900 w-fit">
      <ChevronLeft class="size-4" /> Users
    </router-link>

    <p v-if="!user" class="py-16 text-center text-neutral-400">{{ loadError || 'Loading...' }}</p>

    <template v-else>
      <Card class="shadow-sm p-6 gap-6">
        <div class="flex items-center gap-4">
          <img alt="" class="size-16 object-cover rounded-full bg-neutral-100"
            :src="user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.fullName)}`" />
          <div class="flex flex-col gap-1 min-w-0">
            <div class="flex items-center gap-3">
              <h1 class="font-bold text-2xl leading-8 break-words min-w-0">{{ user.fullName }}</h1>
              <Badge :class="user.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-neutral-100 text-neutral-600'"
                variant="secondary">
                {{ user.isActive ? 'Active' : 'Inactive' }}
              </Badge>
            </div>
            <span class="text-neutral-500 text-sm break-words">{{ user.email }}</span>
          </div>
        </div>

        <dl class="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div v-for="item in information" :key="item.label" class="flex flex-col gap-0.5 min-w-0">
            <dt class="text-neutral-500 text-xs">{{ item.label }}</dt>
            <dd class="font-medium text-neutral-900 break-words">{{ item.value }}</dd>
          </div>
        </dl>
      </Card>

      <div class="flex flex-col gap-4">
        <div role="tablist" class="flex gap-1 border-b border-neutral-200">
          <button v-for="tab in TABS" :key="tab.key" role="tab" type="button" :aria-selected="activeTab === tab.key"
            class="px-4 py-2 -mb-px text-sm font-medium border-b-2 transition-colors"
            :class="activeTab === tab.key ? 'border-[#1877F2] text-[#1877F2]' : 'border-transparent text-neutral-500 hover:text-neutral-900'"
            @click="activeTab = tab.key">
            {{ tab.label }}
          </button>
        </div>

        <UserRelations :key="`${user.id}-${activeTab}`" :userId="user.id" :kind="activeTab" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useStore } from 'vuex';
import { isAxiosError } from 'axios';
import { ChevronLeft } from 'lucide-vue-next';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { IUser } from '@/interfaces/users';
import { formatDateTime } from '@/utils/format';
import UserRelations from './UserRelations.vue';

const TABS = [
  { key: 'friends', label: 'Friends' },
  { key: 'blocks', label: 'Blocked' },
] as const;

const store = useStore();
const route = useRoute();

const activeTab = ref<'friends' | 'blocks'>('friends');
const loadError = ref('');
const user = computed<IUser | null>(() => store.state.users.userDetail);

const information = computed(() => [
  { label: 'Friends', value: user.value!.friendCount },
  { label: 'Profile address', value: user.value!.slug },
  { label: 'Joined', value: formatDateTime(user.value!.createdAt) },
  { label: 'Bio', value: user.value!.bio || '—' },
]);

watch(() => route.params.id, async (id) => {
  // Also runs when leaving the page, without an id
  store.commit('users/clearUserDetailMutation');
  loadError.value = '';
  activeTab.value = 'friends';
  if (!id) return;
  try {
    await store.dispatch('users/findUserByIdAction', Number(id));
  } catch (error) {
    const isMissing = isAxiosError(error) && error.response?.status === 404;
    loadError.value = isMissing ? 'User not found.' : 'Failed to load the user.';
  }
}, { immediate: true });
</script>

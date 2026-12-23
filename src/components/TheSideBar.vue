<template>
  <aside class="flex h-full w-64 shrink-0 flex-col gap-6 bg-[#1a2236] p-4 text-white">
    <div class="flex items-center gap-2 px-2 pt-2">
      <div class="flex size-9 items-center justify-center rounded-xl bg-[#1877F2]">
        <GraduationCap class="size-5 text-white" aria-hidden="true" />
      </div>
      <div class="flex flex-col leading-tight">
        <span class="text-base font-bold leading-6">EduSocial</span>
        <span class="text-xs text-white/60">Trang quản trị</span>
      </div>
    </div>

    <nav class="flex flex-1 flex-col gap-1 overflow-y-auto" aria-label="Menu chính">
      <router-link v-for="item in items" :key="item.path" :to="item.path"
        class="flex items-center gap-3 rounded-lg border-l-4 px-3 py-2.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60"
        :class="isActive(item.path) ? 'border-[#1877F2] bg-[#1877F2]/20 font-semibold text-white' : 'border-transparent text-white/75 hover:bg-white/5 hover:text-white'"
        :aria-current="isActive(item.path) ? 'page' : undefined" @click="emit('navigate')">
        <component :is="item.icon" class="size-4" :class="{ 'text-[#5aa2ff]': isActive(item.path) }" aria-hidden="true" />
        <span>{{ item.label }}</span>
        <span v-if="item.badge && openReports"
          class="ml-auto rounded-full bg-red-600 px-2 text-xs font-semibold leading-5 text-white"
          :aria-label="`${openReports} mục đang chờ`">
          {{ openReports > 99 ? '99+' : openReports }}
        </span>
      </router-link>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useStore } from 'vuex';
import { GraduationCap } from 'lucide-vue-next';

import { useAccount } from '@/composables/useAccount';
import { MENU } from '@/configs/menu';

const emit = defineEmits<{ navigate: [] }>();

const route = useRoute();
const store = useStore();
const { account, canAny } = useAccount();

// Empty until it is known what the account may see
const items = computed(() => (account.value ? MENU.filter((item) => canAny(item.permissions)) : []));
const openReports = computed<number>(() => store.state.reports.openCount);

const isActive = (path: string) =>
  path === '/' ? route.path === '/' : route.path === path || route.path.startsWith(`${path}/`);
</script>

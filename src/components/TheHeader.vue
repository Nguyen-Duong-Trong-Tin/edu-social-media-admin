<template>
  <header class="flex shrink-0 items-center gap-3 border-b border-neutral-200 bg-white px-4 py-3 lg:px-8">
    <Button variant="ghost" size="icon" class="shrink-0 lg:hidden" aria-label="Mở menu" @click="emit('openMenu')">
      <Menu class="size-5" />
    </Button>
    <GlobalSearch v-if="canSearch" />
    <div class="ml-auto">
      <AccountMenu />
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Menu } from 'lucide-vue-next';

import AccountMenu from '@/components/AccountMenu.vue';
import GlobalSearch from '@/components/GlobalSearch.vue';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/composables/useAccount';
import { PERMISSIONS } from '@/utils/permission';

const emit = defineEmits<{ openMenu: [] }>();

const { account, canAny } = useAccount();
const canSearch = computed(() =>
  !!account.value && canAny([PERMISSIONS.VIEW_USERS, PERMISSIONS.VIEW_GROUPS, PERMISSIONS.VIEW_MEETINGS]));
</script>

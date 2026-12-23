<template>
  <div class="flex h-dvh w-full overflow-hidden bg-white text-neutral-950">
    <TheSideBar class="hidden lg:flex" />
    <DialogRoot v-model:open="isMenuOpen">
      <DialogPortal>
        <DialogOverlay class="fixed inset-0 z-40 bg-neutral-950/50 lg:hidden" />
        <DialogContent class="fixed inset-y-0 left-0 z-50 outline-none lg:hidden" aria-describedby="">
          <DialogTitle class="sr-only">Menu chính</DialogTitle>
          <TheSideBar @navigate="isMenuOpen = false" />
        </DialogContent>
      </DialogPortal>
    </DialogRoot>

    <div class="flex h-full min-w-0 flex-1 flex-col">
      <TheHeader @openMenu="isMenuOpen = true" />

      <main class="flex-1 overflow-y-auto overflow-x-hidden bg-[#f4f6f9]">
        <div v-if="!account" class="flex h-full flex-col items-center justify-center gap-3 p-6 text-neutral-600">
          <template v-if="loadError">
            <p role="alert">{{ loadError }}</p>
            <Button variant="outline" @click="loadAccount">Thử lại</Button>
          </template>
          <LoaderCircle v-else class="size-6 animate-spin" aria-label="Đang tải" />
        </div>
        <NoPermissionView v-else-if="!canAny(route.meta.permissions)" />
        <router-view v-else />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useStore } from 'vuex';
import { useDocumentVisibility, useIntervalFn } from '@vueuse/core';
import { DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui';
import { LoaderCircle } from 'lucide-vue-next';

import TheHeader from '@/components/TheHeader.vue';
import TheSideBar from '@/components/TheSideBar.vue';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/composables/useAccount';
import { getErrorMessage } from '@/utils/errorMessage';
import { PERMISSIONS } from '@/utils/permission';
import NoPermissionView from '@/views/errors/NoPermissionView.vue';

const REPORT_COUNT_INTERVAL_MS = 60_000;

const route = useRoute();
const store = useStore();
const { account, can, canAny, load } = useAccount();

const isMenuOpen = ref(false);
const loadError = ref('');

const loadAccount = async () => {
  loadError.value = '';
  try {
    await load();
  } catch (error) {
    loadError.value = getErrorMessage(error);
  }
};

const visibility = useDocumentVisibility();
const countReports = () => {
  if (visibility.value !== 'visible' || !account.value || !can(PERMISSIONS.VIEW_ABUSE_REPORTS)) return;
  // Only a hint in the menu: the next try is a minute away
  store.dispatch('reports/countOpenAction').catch(() => undefined);
};
useIntervalFn(countReports, REPORT_COUNT_INTERVAL_MS);
watch([visibility, () => account.value?.id], countReports);

if (!account.value) loadAccount();
</script>

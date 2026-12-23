<template>
  <section class="flex min-w-0 flex-col rounded-xl border border-neutral-200 bg-white shadow-sm" aria-label="Chi tiết báo cáo"
    :aria-busy="isLoading">
    <div v-if="!detail" class="px-4 py-16 text-center text-sm text-neutral-500" role="status">
      <template v-if="isMissing">Mục này không có báo cáo nào.</template>
      <template v-else-if="error">
        <p class="mb-3">{{ error }}</p>
        <Button variant="outline" size="sm" @click="load">Thử lại</Button>
      </template>
      <template v-else>Đang tải…</template>
    </div>

    <template v-else>
      <div class="flex flex-col gap-5 p-5 text-sm">
        <div class="flex flex-col gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-base font-semibold text-neutral-900">{{ TARGET_LABELS[type] }}</h2>
            <StatusBadge v-if="!detail.targetExists" status="danger" text="Đã xoá" />
            <StatusBadge v-else-if="detail.isActive === false" :status="type === 'USER' ? 'locked' : 'hidden'" />
            <router-link v-if="targetPath && detail.targetExists" :to="targetPath"
              class="ml-auto text-primary hover:underline">
              {{ type === 'USER' ? 'Mở trang người dùng' : 'Mở trang nhóm' }}
            </router-link>
          </div>
          <p v-if="type !== 'USER_ARTICLE' && detail.targetLabel" class="break-words text-lg font-semibold text-neutral-900">
            {{ detail.targetLabel }}
          </p>
          <p v-if="detail.content" class="whitespace-pre-line break-words rounded-lg bg-neutral-50 p-4 text-neutral-900">
            {{ detail.content }}
          </p>
          <MediaGallery :images="detail.images" :videos="detail.videos" />
          <p class="text-neutral-500">
            <template v-if="detail.groupName">Trong nhóm {{ detail.groupName }} · </template>
            {{ type === 'USER' ? 'Tham gia' : 'Tạo' }} {{ formatDateTime(detail.targetCreatedAt) }}
          </p>
        </div>

        <div v-if="detail.owner" class="flex items-center gap-3 rounded-lg border border-neutral-100 p-3">
          <UserAvatar :name="detail.owner.fullName" :src="detail.owner.avatar" />
          <div class="min-w-0">
            <p class="flex flex-wrap items-center gap-2">
              <component :is="can(PERMISSIONS.VIEW_USERS) ? 'router-link' : 'span'" :to="`/users/${detail.owner.id}`"
                class="break-words font-medium text-neutral-900">
                {{ detail.owner.fullName }}
              </component>
              <StatusBadge v-if="detail.isOwnerActive === false && type !== 'USER'" status="locked" />
            </p>
            <p class="text-neutral-500">
              {{ detail.ownerOtherReportCount
                ? `Có ${formatNumber(detail.ownerOtherReportCount)} báo cáo khác, kể cả đã xử lý`
                : 'Chưa có báo cáo nào khác' }}
            </p>
          </div>
        </div>

        <div>
          <h3 class="mb-2 font-semibold text-neutral-900">
            {{ detail.openCount ? `${formatNumber(detail.openCount)} báo cáo đang chờ` : 'Không còn báo cáo đang chờ' }}
          </h3>
          <ul class="divide-y divide-neutral-100">
            <li v-for="report in detail.reports" :key="report.id" class="py-2.5">
              <p class="flex flex-wrap items-baseline gap-x-2">
                <span class="font-medium text-neutral-900">{{ REASON_LABELS[report.reason] }}</span>
                <span class="text-xs text-neutral-500">
                  {{ report.reporter.fullName }} · {{ formatDateTime(report.createdAt) }}
                </span>
              </p>
              <p v-if="report.note" class="whitespace-pre-line break-words text-neutral-700">{{ report.note }}</p>
              <p v-if="report.resolution" class="text-xs text-neutral-500">
                {{ RESOLUTION_LABELS[report.resolution] }} bởi {{ report.handledByName ?? '—' }}
                lúc {{ formatDateTime(report.handledAt) }}
              </p>
            </li>
          </ul>
        </div>
      </div>

      <div v-if="detail.openCount && can(PERMISSIONS.HANDLE_ABUSE_REPORTS)"
        class="sticky bottom-0 flex flex-wrap justify-end gap-2 rounded-b-xl border-t border-neutral-100 bg-white px-5 py-4">
        <Button variant="outline" :disabled="isBusy" @click="dismiss">Bỏ qua</Button>
        <Button v-if="canHide" variant="outline" :disabled="isBusy" @click="askHide">Ẩn nội dung</Button>
        <Button v-if="canDelete" variant="outline" class="text-red-600" :disabled="isBusy" @click="askDelete">
          Xoá nội dung
        </Button>
        <Button v-if="canLock" class="bg-red-600 text-white hover:bg-red-700" :disabled="isBusy" @click="openLock">
          Khoá người dùng
        </Button>
      </div>
    </template>

    <ConfirmDialog v-model:open="isConfirmOpen" v-bind="confirmation" />
    <FormDialog v-model:open="isLockOpen" :title="`Khoá ${detail?.owner?.fullName ?? ''}?`" submitText="Khoá" dangerous
      :action="lock">
      <LockFields v-model:days="lockDays" v-model:reason="lockReason" />
      <p v-if="type === 'USER_ARTICLE' && detail?.isActive" class="text-sm text-neutral-600">
        Chỉ khoá người đăng. Muốn gỡ cả bài viết thì ẩn bài trong trang của họ.
      </p>
    </FormDialog>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { toast } from 'vue-sonner';

import { findReportDetailApi, handleReportApi } from '@/apis/reports';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import FormDialog from '@/components/common/FormDialog.vue';
import LockFields from '@/components/common/LockFields.vue';
import MediaGallery from '@/components/common/MediaGallery.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/composables/useAccount';
import { useBusyAction } from '@/composables/useBusyAction';
import { useConfirmation } from '@/composables/useConfirmation';
import { useRemote } from '@/composables/useRemote';
import { DEFAULT_LOCK_DAYS } from '@/configs/locks';
import type { IReportHandle, ReportTarget } from '@/interfaces/reports';
import { hasErrorCode } from '@/utils/errorMessage';
import { formatDateTime, formatNumber } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import { REASON_LABELS, RESOLUTION_LABELS, TARGET_LABELS } from './constants';

// Give it a key: it belongs to one target
const props = defineProps<{ type: ReportTarget; id: number }>();
const emit = defineEmits<{ handled: [] }>();

const { can } = useAccount();
const { data: detail, error, isLoading, isMissing, load } = useRemote(() => findReportDetailApi(props.type, props.id));
load();

const targetPath = computed(() => {
  if (props.type === 'USER') return can(PERMISSIONS.VIEW_USERS) ? `/users/${props.id}` : null;
  const groupId = props.type === 'GROUP' ? props.id : detail.value?.groupId;
  return groupId && can(PERMISSIONS.VIEW_GROUPS) ? `/groups/${groupId}` : null;
});

// Only what makes sense for the target, and what the account may do. The server checks both again
const isPersonal = props.type === 'USER_ARTICLE';
const isContent = computed(() => props.type !== 'USER' && !!detail.value?.targetExists);
const canHide = computed(() => isContent.value && !!detail.value?.isActive
  && can(isPersonal ? PERMISSIONS.EDIT_POST : PERMISSIONS.EDIT_GROUPS));
const canDelete = computed(() => isContent.value && can(isPersonal ? PERMISSIONS.DELETE_POST : PERMISSIONS.DELETE_GROUPS));
const canLock = computed(() => (props.type === 'USER' || isPersonal) && !!detail.value?.isOwnerActive
  && can(PERMISSIONS.LOCK_USERS));

const handle = async (payload: IReportHandle, message: string) => {
  try {
    await handleReportApi(props.type, props.id, payload);
    toast.success(message);
  } catch (cause) {
    if (!hasErrorCode(cause, 'REPORT_ALREADY_HANDLED')) throw cause;
    toast.info('Người khác đã xử lý mục này');
  }
  emit('handled');
};

const { isBusy, run } = useBusyAction();
const dismiss = () => run(() => handle({ action: 'DISMISS' }, 'Đã bỏ qua'));

const { isOpen: isConfirmOpen, confirmation, ask } = useConfirmation();
const askHide = () => ask({
  title: 'Ẩn nội dung này?',
  description: 'Người dùng không thấy nữa. Bạn hiện lại được bất cứ lúc nào.',
  confirmText: 'Ẩn',
  dangerous: true,
  reasonLabel: 'Ghi chú cho quản trị viên khác (không bắt buộc)',
  action: (note) => handle({ action: 'HIDE_CONTENT', note: note || undefined }, 'Đã ẩn nội dung'),
});
const askDelete = () => ask({
  title: 'Xoá nội dung này?',
  description: 'Nội dung biến mất với mọi người. Có thể khôi phục trong Hệ thống, mục Thùng rác.',
  confirmText: 'Xoá',
  dangerous: true,
  reasonLabel: 'Ghi chú cho quản trị viên khác (không bắt buộc)',
  action: (note) => handle({ action: 'DELETE_CONTENT', note: note || undefined }, 'Đã xoá nội dung'),
});

const isLockOpen = ref(false);
const lockDays = ref<number | null>(DEFAULT_LOCK_DAYS);
const lockReason = ref('');
const openLock = () => {
  lockDays.value = DEFAULT_LOCK_DAYS;
  lockReason.value = '';
  isLockOpen.value = true;
};
const lock = () => handle(
  { action: 'LOCK_USER', lockDays: lockDays.value, note: lockReason.value.trim() },
  `Đã khoá ${detail.value?.owner?.fullName ?? 'người dùng'}`);
</script>

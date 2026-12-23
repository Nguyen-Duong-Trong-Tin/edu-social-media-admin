<template>
  <FormField v-slot="{ id }" label="Thời hạn">
    <select :id="id" :value="days ?? ''"
      class="h-9 rounded-md border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      @change="setDays(($event.target as HTMLSelectElement).value)">
      <option v-for="option in LOCK_DAYS" :key="option" :value="option">{{ option }} ngày</option>
      <option value="">Đến khi mở lại</option>
    </select>
  </FormField>
  <FormField v-slot="{ id }" label="Lý do" :required="requireReason">
    <Textarea :id="id" v-model="reason" maxlength="500" rows="3" :required="requireReason" />
    <div class="flex flex-wrap gap-1.5" role="group" aria-label="Lý do gợi ý">
      <button v-for="suggestion in LOCK_REASONS" :key="suggestion" type="button"
        class="rounded-full border border-neutral-200 px-2.5 py-1 text-xs text-neutral-600 hover:border-neutral-400 hover:text-neutral-900"
        @click="reason = suggestion">
        {{ suggestion }}
      </button>
    </div>
  </FormField>
  <p class="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
    Người dùng sẽ bị đăng xuất ngay và <strong>nhìn thấy lý do này</strong> khi đăng nhập.
  </p>
</template>

<script setup lang="ts">
import { Textarea } from '@/components/ui/textarea';
import { LOCK_DAYS, LOCK_REASONS } from '@/configs/locks';
import FormField from './FormField.vue';

// Inside a FormDialog
withDefaults(defineProps<{ requireReason?: boolean }>(), { requireReason: true });
// Null: until an admin unlocks the user
const days = defineModel<number | null>('days', { required: true });
const reason = defineModel<string>('reason', { required: true });

const setDays = (value: string) => { days.value = value ? Number(value) : null; };
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-sm">
      <thead>
        <tr class="border-b border-neutral-200 text-left text-neutral-500">
          <th scope="col" class="px-4 py-2.5 font-medium">Mục</th>
          <th v-for="column in PERMISSION_COLUMNS" :key="column.key" scope="col"
            class="w-16 px-2 py-2.5 text-center font-medium">
            {{ column.label }}
          </th>
          <th scope="col" class="px-4 py-2.5 font-medium">Khác</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.label" class="border-b border-neutral-100 last:border-0">
          <th scope="row" class="min-w-36 px-4 py-2.5 text-left font-medium text-neutral-900">{{ row.label }}</th>
          <td v-for="column in PERMISSION_COLUMNS" :key="column.key" class="px-2 py-2.5 text-center">
            <input v-if="isKnown(row[column.key])" type="checkbox" :class="CHECKBOX"
              :aria-label="`${row.label}: ${column.label}`" :checked="modelValue.has(row[column.key]!)"
              :disabled="isDisabled(row[column.key]!)" @change="toggle(row[column.key]!, row)" />
            <span v-else class="text-neutral-300" aria-hidden="true">–</span>
          </td>
          <td class="px-4 py-2.5">
            <div class="flex flex-wrap gap-x-4 gap-y-1.5">
              <label v-for="other in knownOthers(row)" :key="other.code" class="flex items-center gap-1.5 whitespace-nowrap">
                <input type="checkbox" :class="CHECKBOX" :aria-label="`${row.label}: ${other.label}`"
                  :checked="modelValue.has(other.code)" :disabled="isDisabled(other.code)"
                  @change="toggle(other.code, row)" />
                {{ other.label }}
              </label>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <component :is="group.isFolded ? 'details' : 'div'" v-for="group in extraGroups" :key="group.label"
    class="border-t border-neutral-100 px-4 py-3 text-sm">
    <component :is="group.isFolded ? 'summary' : 'p'" class="font-medium text-neutral-700"
      :class="{ 'cursor-pointer': group.isFolded }">
      {{ group.label }}
    </component>
    <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
      <label v-for="permission in group.permissions" :key="permission.code" class="flex items-center gap-1.5">
        <input type="checkbox" :class="CHECKBOX" :checked="modelValue.has(permission.code)"
          :disabled="isDisabled(permission.code)" @change="toggle(permission.code)" />
        {{ UNUSED_PERMISSION_LABELS[permission.code] ?? permission.name }}
      </label>
    </div>
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { useAccount } from '@/composables/useAccount';
import {
  codesOfRow, PERMISSION_COLUMNS, PERMISSION_ROWS, UNUSED_PERMISSION_LABELS, type IPermissionRow,
} from '@/configs/permissionLabels';
import type { IPermission } from '@/interfaces/roles';

const CHECKBOX = 'size-4 align-middle accent-[hsl(var(--primary))] disabled:opacity-50';

const props = defineProps<{
  // The codes that are ticked
  modelValue: ReadonlySet<string>;
  permissions: IPermission[];
  readonly?: boolean;
}>();
const emit = defineEmits<{ 'update:modelValue': [codes: Set<string>] }>();

const { can } = useAccount();

const known = computed(() => new Set(props.permissions.map(({ code }) => code)));
const isKnown = (code: string | undefined) => !!code && known.value.has(code);
const knownOthers = (row: IPermissionRow) => (row.others ?? []).filter(({ code }) => isKnown(code));
const rows = computed(() => PERMISSION_ROWS.filter((row) => codesOfRow(row).some(isKnown)));

const inGrid = new Set(PERMISSION_ROWS.flatMap(codesOfRow));
const extraGroups = computed(() => {
  const extra = props.permissions.filter(({ code }) => !inGrid.has(code));
  const unused = extra.filter(({ code }) => code in UNUSED_PERMISSION_LABELS);
  return [
    { label: 'Quyền khác', isFolded: false, permissions: extra.filter((permission) => !unused.includes(permission)) },
    { label: `Quyền chưa có tác dụng (${unused.length})`, isFolded: true, permissions: unused },
  ].filter(({ permissions }) => permissions.length);
});

// Nobody gives what they do not have
const isDisabled = (code: string) => props.readonly || !can(code);

// Changing something needs seeing it: the rest of a row never stays without "Xem"
const toggle = (code: string, row?: IPermissionRow) => {
  const codes = new Set(props.modelValue);
  if (!codes.delete(code)) {
    codes.add(code);
    if (row && isKnown(row.view) && !isDisabled(row.view!)) codes.add(row.view!);
  } else if (row && code === row.view) {
    codesOfRow(row).forEach((other) => codes.delete(other));
  }
  emit('update:modelValue', codes);
};
</script>

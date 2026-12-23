<template>
  <div class="flex flex-col gap-4 p-4 lg:p-8">
    <PageHeader title="Hệ thống" />
    <DetailTabs :tabs="tabs">
      <template #accounts><AccountsView /></template>
      <template #roles><RoleLayout /></template>
      <template #assign><RolePermissionAssignment /></template>
    </DetailTabs>
  </div>
</template>

<script setup lang="ts">
import DetailTabs from '@/components/common/DetailTabs.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import type { ITab } from '@/interfaces/ui';
import { PERMISSIONS } from '@/utils/permission';
import AccountsView from '@/views/accounts/AccountsView.vue';
import RoleLayout from '@/views/roles/RoleLayout.vue';
import RolePermissionAssignment from '@/views/roles/RolePermissionAssignment.vue';

const tabs: ITab[] = [
  { key: 'accounts', label: 'Quản trị viên', permissions: [PERMISSIONS.VIEW_ACCOUNTS] },
  { key: 'roles', label: 'Vai trò', permissions: [PERMISSIONS.VIEW_ROLES] },
  { key: 'assign', label: 'Gán quyền', permissions: [PERMISSIONS.ASSIGN_PERMISSIONS] },
];
</script>

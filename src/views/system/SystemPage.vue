<template>
  <div class="flex flex-col gap-4 p-4 lg:p-8">
    <PageHeader title="Hệ thống" />
    <DetailTabs :tabs="tabs">
      <template #accounts><AccountsTable /></template>
      <template #roles><RolesTab /></template>
      <template #logs><AuditLogTable /></template>
      <template #trash><TrashTable /></template>
      <template #announcements><AnnouncementsTable /></template>
    </DetailTabs>
  </div>
</template>

<script setup lang="ts">
import DetailTabs from '@/components/common/DetailTabs.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import type { ITab } from '@/interfaces/ui';
import { PERMISSIONS } from '@/utils/permission';
import AccountsTable from './AccountsTable.vue';
import AnnouncementsTable from './AnnouncementsTable.vue';
import AuditLogTable from './AuditLogTable.vue';
import RolesTab from './RolesTab.vue';
import TrashTable from './TrashTable.vue';

const tabs: ITab[] = [
  { key: 'accounts', label: 'Quản trị viên', permissions: [PERMISSIONS.VIEW_ACCOUNTS] },
  { key: 'roles', label: 'Vai trò', permissions: [PERMISSIONS.VIEW_ROLES] },
  { key: 'logs', label: 'Nhật ký', permissions: [PERMISSIONS.VIEW_AUDIT_LOGS] },
  { key: 'trash', label: 'Thùng rác', permissions: [PERMISSIONS.RESTORE_DATA] },
  { key: 'announcements', label: 'Thông báo chung', permissions: [PERMISSIONS.MANAGE_ANNOUNCEMENTS] },
];
</script>

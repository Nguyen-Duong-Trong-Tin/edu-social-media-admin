import type { Component } from 'vue';
import { Flag, LayoutDashboard, Newspaper, Settings, UserRound, Users, Video } from 'lucide-vue-next';

import { PERMISSIONS } from '@/utils/permission';

export interface IMenuItem {
  label: string;
  path: string;
  icon: Component;
  // Any of them is enough. Empty: for everybody
  permissions: readonly string[];
  badge?: 'openReports';
}

export const SYSTEM_PERMISSIONS = [
  PERMISSIONS.VIEW_ACCOUNTS, PERMISSIONS.VIEW_ROLES, PERMISSIONS.VIEW_AUDIT_LOGS, PERMISSIONS.RESTORE_DATA,
  PERMISSIONS.MANAGE_ANNOUNCEMENTS,
];

// Grouped by what admins do, not by table. The router uses the same permissions
export const MENU: IMenuItem[] = [
  { label: 'Tổng quan', path: '/', icon: LayoutDashboard, permissions: [] },
  { label: 'Người dùng', path: '/users', icon: UserRound, permissions: [PERMISSIONS.VIEW_USERS] },
  { label: 'Nhóm học', path: '/groups', icon: Users, permissions: [PERMISSIONS.VIEW_GROUPS] },
  { label: 'Bài viết', path: '/posts', icon: Newspaper, permissions: [PERMISSIONS.VIEW_POSTS, PERMISSIONS.VIEW_GROUPS] },
  {
    label: 'Cuộc họp', path: '/meetings', icon: Video,
    permissions: [PERMISSIONS.VIEW_MEETINGS, PERMISSIONS.VIEW_RECORDINGS],
  },
  { label: 'Báo cáo', path: '/reports', icon: Flag, permissions: [PERMISSIONS.VIEW_ABUSE_REPORTS], badge: 'openReports' },
  { label: 'Hệ thống', path: '/system', icon: Settings, permissions: SYSTEM_PERMISSIONS },
];

export const menuPermissions = (path: string) => MENU.find((item) => item.path === path)?.permissions ?? [];

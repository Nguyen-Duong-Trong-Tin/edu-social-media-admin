import { PERMISSIONS } from '@/utils/permission';

export interface IPermissionRow {
  label: string;
  view?: string;
  create?: string;
  edit?: string;
  delete?: string;
  others?: { code: string; label: string }[];
}

export const PERMISSION_COLUMNS = [
  { key: 'view', label: 'Xem' },
  { key: 'create', label: 'Thêm' },
  { key: 'edit', label: 'Sửa' },
  { key: 'delete', label: 'Xoá' },
] as const;

// One row per part of the admin app. A new permission belongs here, or it is shown by its original name below the grid
export const PERMISSION_ROWS: IPermissionRow[] = [
  {
    label: 'Người dùng', view: PERMISSIONS.VIEW_USERS, create: PERMISSIONS.CREATE_USERS, edit: PERMISSIONS.EDIT_USERS,
    delete: PERMISSIONS.DELETE_USERS,
    others: [
      { code: PERMISSIONS.LOCK_USERS, label: 'Khoá, mở khoá' },
      { code: PERMISSIONS.EXPORT_DATA, label: 'Xuất danh sách' },
    ],
  },
  {
    label: 'Nhóm học', view: PERMISSIONS.VIEW_GROUPS, create: PERMISSIONS.CREATE_GROUPS, edit: PERMISSIONS.EDIT_GROUPS,
    delete: PERMISSIONS.DELETE_GROUPS,
  },
  {
    label: 'Phòng chat', view: PERMISSIONS.VIEW_CHATS, create: PERMISSIONS.CREATE_CHATS, edit: PERMISSIONS.EDIT_CHATS,
    delete: PERMISSIONS.DELETE_CHATS,
  },
  {
    label: 'Bài viết cá nhân', view: PERMISSIONS.VIEW_POSTS, create: PERMISSIONS.CREATE_POST,
    edit: PERMISSIONS.EDIT_POST, delete: PERMISSIONS.DELETE_POST,
  },
  {
    label: 'Cuộc họp', view: PERMISSIONS.VIEW_MEETINGS, edit: PERMISSIONS.EDIT_MEETINGS,
    delete: PERMISSIONS.DELETE_MEETINGS,
  },
  { label: 'Bản ghi cuộc họp', view: PERMISSIONS.VIEW_RECORDINGS, delete: PERMISSIONS.DELETE_RECORDINGS },
  {
    label: 'Báo cáo vi phạm', view: PERMISSIONS.VIEW_ABUSE_REPORTS,
    others: [{ code: PERMISSIONS.HANDLE_ABUSE_REPORTS, label: 'Xử lý' }],
  },
  {
    label: 'Quản trị viên', view: PERMISSIONS.VIEW_ACCOUNTS, create: PERMISSIONS.CREATE_ACCOUNTS,
    edit: PERMISSIONS.EDIT_ACCOUNTS, delete: PERMISSIONS.DELETE_ACCOUNTS,
  },
  {
    label: 'Vai trò', view: PERMISSIONS.VIEW_ROLES, create: PERMISSIONS.CREATE_ROLES, edit: PERMISSIONS.EDIT_ROLES,
    delete: PERMISSIONS.DELETE_ROLES,
    others: [
      { code: PERMISSIONS.VIEW_PERMISSIONS, label: 'Xem danh sách quyền' },
      { code: PERMISSIONS.ASSIGN_PERMISSIONS, label: 'Gán quyền' },
    ],
  },
  { label: 'Nhật ký', view: PERMISSIONS.VIEW_AUDIT_LOGS },
  { label: 'Thùng rác', others: [{ code: PERMISSIONS.RESTORE_DATA, label: 'Xem và khôi phục' }] },
  { label: 'Thông báo chung', others: [{ code: PERMISSIONS.MANAGE_ANNOUNCEMENTS, label: 'Xem và quản lý' }] },
];

// They exist, but nothing in the admin app asks for them
export const UNUSED_PERMISSION_LABELS: Record<string, string> = {
  PERM_PUBLISH_POST: 'Đăng bài viết',
  PERM_MODERATE_POST: 'Duyệt bài viết',
  PERM_VIEW_COMMENTS: 'Xem bình luận',
  PERM_CREATE_COMMENT: 'Thêm bình luận',
  PERM_DELETE_COMMENT: 'Xoá bình luận',
  PERM_MODERATE_COMMENT: 'Duyệt bình luận',
  PERM_VIEW_COURSES: 'Xem khoá học',
  PERM_CREATE_COURSE: 'Thêm khoá học',
  PERM_EDIT_COURSE: 'Sửa khoá học',
  PERM_DELETE_COURSE: 'Xoá khoá học',
  PERM_PUBLISH_COURSE: 'Đăng khoá học',
  PERM_ENROLL_STUDENT: 'Ghi danh học viên',
  PERM_VIEW_REPORTS: 'Xem số liệu',
  PERM_VIEW_SETTINGS: 'Xem cài đặt',
  PERM_EDIT_SETTINGS: 'Sửa cài đặt',
  PERM_CREATE_SIDEBAR_LINKS: 'Thêm liên kết thanh bên',
  PERM_EDIT_SIDEBAR_LINKS: 'Sửa liên kết thanh bên',
  PERM_DELETE_SIDEBAR_LINKS: 'Xoá liên kết thanh bên',
};

export const codesOfRow = (row: IPermissionRow) =>
  [row.view, row.create, row.edit, row.delete, ...(row.others ?? []).map(({ code }) => code)]
    .filter((code) => code !== undefined);

const LABELS: Record<string, string> = {
  ...UNUSED_PERMISSION_LABELS,
  ...Object.fromEntries(PERMISSION_ROWS.flatMap((row) => [
    ...PERMISSION_COLUMNS.flatMap(({ key, label }) => (row[key] ? [[row[key], `${row.label}: ${label}`]] : [])),
    ...(row.others ?? []).map(({ code, label }) => [code, `${row.label}: ${label}`]),
  ])),
};

// The code itself, for a permission that has no name here
export const permissionLabel = (code: string) => LABELS[code] ?? code;

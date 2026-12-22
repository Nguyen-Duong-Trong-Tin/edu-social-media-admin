import type { IAccountMe } from "@/interfaces/accounts";

// Codes from com.eduSocialMedia.contants.PermissionCode that the admin app checks directly
export const PERMISSIONS = {
  VIEW_USERS: "PERM_VIEW_USERS",
  VIEW_ROLES: "PERM_VIEW_ROLES",
  VIEW_GROUPS: "PERM_VIEW_GROUPS",
  VIEW_POSTS: "PERM_VIEW_POSTS",
  VIEW_MEETINGS: "PERM_VIEW_MEETINGS",
  EDIT_MEETINGS: "PERM_EDIT_MEETINGS",
  DELETE_MEETINGS: "PERM_DELETE_MEETINGS",
  VIEW_RECORDINGS: "PERM_VIEW_RECORDINGS",
  DELETE_RECORDINGS: "PERM_DELETE_RECORDINGS",
} as const;

// An empty code means nothing is required. The backend enforces permissions; this only hides what would fail.
export const hasPermission = (account: IAccountMe | null, code: string | null | undefined) =>
  !code || !!account?.permissions?.includes(code);

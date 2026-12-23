import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";

import { menuPermissions } from "@/configs/menu";
import { PERMISSIONS } from "@/utils/permission";
import { getAccessToken, LOGIN_PATH } from "@/utils/session";

declare module "vue-router" {
  interface RouteMeta {
    title: string;
    // Any of them is enough. LayoutDefault shows a page that says so to whoever has none
    permissions?: readonly string[];
    isPublic?: boolean;
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: LOGIN_PATH,
    component: () => import("@/views/login/LoginView.vue"),
    meta: { title: "Đăng nhập", isPublic: true },
  },
  {
    path: "/",
    component: () => import("@/views/dashboard/DashboardView.vue"),
    meta: { title: "Tổng quan", permissions: menuPermissions("/") },
  },
  {
    path: "/users",
    component: () => import("@/views/users/UsersView.vue"),
    meta: { title: "Người dùng", permissions: menuPermissions("/users") },
  },
  {
    path: "/users/:id(\\d+)",
    component: () => import("@/views/users/UserDetailView.vue"),
    meta: { title: "Người dùng", permissions: menuPermissions("/users") },
  },
  {
    path: "/groups",
    component: () => import("@/views/groups/GroupsPage.vue"),
    meta: { title: "Nhóm học", permissions: menuPermissions("/groups") },
  },
  {
    path: "/groups/:id(\\d+)",
    component: () => import("@/views/groups/GroupDetailView.vue"),
    meta: { title: "Nhóm học", permissions: menuPermissions("/groups") },
  },
  {
    path: "/posts",
    component: () => import("@/views/posts/PostsPage.vue"),
    meta: { title: "Bài viết", permissions: menuPermissions("/posts") },
  },
  {
    path: "/meetings",
    component: () => import("@/views/meetings/MeetingsPage.vue"),
    meta: { title: "Cuộc họp", permissions: menuPermissions("/meetings") },
  },
  {
    path: "/meetings/:id(\\d+)",
    component: () => import("@/views/meetings/MeetingDetailView.vue"),
    meta: { title: "Cuộc họp", permissions: [PERMISSIONS.VIEW_MEETINGS] },
  },
  {
    path: "/reports",
    component: () => import("@/views/reports/ReportsPage.vue"),
    meta: { title: "Báo cáo", permissions: menuPermissions("/reports") },
  },
  {
    path: "/system",
    component: () => import("@/views/system/SystemPage.vue"),
    meta: { title: "Hệ thống", permissions: menuPermissions("/system") },
  },

  // Addresses of the old menu
  { path: "/accounts", redirect: { path: "/system", query: { tab: "accounts" } } },
  { path: "/roles/:rest(.*)*", redirect: { path: "/system", query: { tab: "roles" } } },
  { path: "/settings", redirect: { path: "/system", query: {} } },
  { path: "/group-topics", redirect: { path: "/groups", query: { tab: "topics" } } },
  { path: "/group-articles", redirect: { path: "/posts", query: { tab: "groups" } } },
  { path: "/user-articles", redirect: { path: "/posts", query: {} } },
  { path: "/:old(group-tasks|group-task-submissions|chat-rooms|chat-messages)", redirect: { path: "/groups", query: {} } },
  { path: "/meeting-recordings", redirect: { path: "/meetings", query: { tab: "recordings" } } },

  {
    path: "/:rest(.*)*",
    component: () => import("@/views/errors/NotFoundView.vue"),
    meta: { title: "Không tìm thấy trang" },
  },
];

if (import.meta.env.DEV) {
  routes.unshift({
    path: "/dev/components",
    component: () => import("@/views/dev/ComponentsView.vue"),
    meta: { title: "Component dùng chung" },
  });
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// An expired token is noticed, and renewed, by the first request that needs it: see apis/index.ts
router.beforeEach((to) => {
  if (to.meta.isPublic || getAccessToken()) return true;
  return { path: LOGIN_PATH, query: to.path === "/" ? {} : { redirect: to.fullPath } };
});

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · EduSocial Admin` : "EduSocial Admin";
});

export default router;

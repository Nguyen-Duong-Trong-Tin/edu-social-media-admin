import type { TrashType } from '@/interfaces/trash';

export const TRASH_TYPE_LABELS: Record<TrashType, string> = {
  USER: 'Người dùng',
  GROUP: 'Nhóm học',
  USER_ARTICLE: 'Bài viết cá nhân',
  GROUP_ARTICLE: 'Bài viết trong nhóm',
  GROUP_TASK: 'Bài tập',
};

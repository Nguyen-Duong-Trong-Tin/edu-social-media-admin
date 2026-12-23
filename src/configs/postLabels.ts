import type { UserArticleStatus } from '@/interfaces/userArticles';

export const VISIBILITY_LABELS: Record<UserArticleStatus, string> = {
  PUBLIC: 'Công khai',
  FRIENDS: 'Bạn bè',
  PRIVATE: 'Riêng tư',
};

import type { IReportQueueItem, ReportAction, ReportReason, ReportStatus, ReportTarget } from '@/interfaces/reports';

export const TARGET_LABELS: Record<ReportTarget, string> = {
  USER: 'Người dùng',
  USER_ARTICLE: 'Bài viết cá nhân',
  GROUP: 'Nhóm học',
  GROUP_ARTICLE: 'Bài viết trong nhóm',
};

export const REASON_LABELS: Record<ReportReason, string> = {
  SPAM: 'Spam, quảng cáo',
  HARASSMENT: 'Quấy rối, xúc phạm',
  VIOLENCE: 'Bạo lực',
  SEXUAL_CONTENT: 'Nội dung khiêu dâm',
  FAKE_ACCOUNT: 'Giả mạo',
  OTHER: 'Lý do khác',
};

export const STATUS_LABELS: Record<ReportStatus, string> = {
  OPEN: 'Đang chờ',
  RESOLVED: 'Đã xử lý',
  DISMISSED: 'Đã bỏ qua',
};

export const RESOLUTION_LABELS: Record<ReportAction, string> = {
  DISMISS: 'Bỏ qua',
  HIDE_CONTENT: 'Ẩn nội dung',
  DELETE_CONTENT: 'Xoá nội dung',
  LOCK_USER: 'Khoá người dùng',
};

// In the URL, e.g. "USER_ARTICLE-12"
export const toReportKey = ({ targetType, targetId }: Pick<IReportQueueItem, 'targetType' | 'targetId'>) =>
  `${targetType}-${targetId}`;
export const parseReportKey = (key: unknown) => {
  const [, type, id] = /^([A-Z_]+)-(\d+)$/.exec(String(key ?? '')) ?? [];
  return type && type in TARGET_LABELS ? { type: type as ReportTarget, id: Number(id) } : null;
};
export const reportPath = (item: IReportQueueItem) =>
  ({ path: '/reports', query: { ...(item.status === 'OPEN' ? {} : { tab: 'done' }), item: toReportKey(item) } });

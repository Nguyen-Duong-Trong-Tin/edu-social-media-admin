import type { ReportReason, ReportStatus, ReportTarget } from '@/interfaces/reports';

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

import type { AuditAction, AuditTarget } from '@/interfaces/auditLogs';

// Read as "<who> đã <action> <target> <name>"
export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  CREATE: 'thêm',
  UPDATE: 'sửa',
  DELETE: 'xoá',
  RESTORE: 'khôi phục',
  HIDE: 'ẩn',
  SHOW: 'hiện lại',
  LOCK: 'khoá',
  UNLOCK: 'mở khoá',
  RESET_PASSWORD: 'đặt lại mật khẩu của',
  FORCE_LOGOUT: 'đăng xuất mọi thiết bị của',
  CHANGE_ROLE: 'đổi vai trò của',
  CHANGE_PERMISSIONS: 'đổi quyền của',
  EXPORT: 'xuất danh sách',
  HANDLE_REPORT: 'xử lý báo cáo về',
  END_MEETING: 'kết thúc',
};

export const AUDIT_TARGET_LABELS: Record<AuditTarget, string> = {
  USER: 'người dùng',
  ACCOUNT: 'quản trị viên',
  ROLE: 'vai trò',
  GROUP: 'nhóm',
  GROUP_TOPIC: 'chủ đề',
  GROUP_MEMBER: 'thành viên',
  GROUP_ARTICLE: 'bài viết trong nhóm',
  GROUP_TASK: 'bài tập',
  GROUP_TASK_SUBMISSION: 'bài nộp',
  USER_ARTICLE: 'bài viết',
  CHAT_ROOM: 'phòng chat',
  CHAT_MESSAGE: 'tin nhắn',
  MEETING: 'cuộc họp',
  MEETING_RECORDING: 'bản ghi',
  ANNOUNCEMENT: 'thông báo',
};

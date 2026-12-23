import { AUDIT_ACTION_LABELS, AUDIT_TARGET_LABELS } from '@/configs/auditLabels';
import { GROUP_ROLE_LABELS } from '@/configs/groupLabels';
import { permissionLabel } from '@/configs/permissionLabels';
import type { IAuditLog } from '@/interfaces/auditLogs';

// "<account> <verb> <target><rest>", where the names are what stands out
export interface IAuditSentence {
  verb: string;
  target: string;
  rest: string;
}

// What the backend calls the fields that were changed, and the filters of an export
const FIELD_LABELS: Record<string, string> = {
  avatar: 'ảnh đại diện', bio: 'giới thiệu', comment: 'nhận xét', content: 'nội dung', coverPhoto: 'ảnh bìa',
  createdFrom: 'tạo từ ngày', createdTo: 'tạo đến ngày', deadline: 'hạn nộp', description: 'mô tả', email: 'email', endsAt: 'giờ kết thúc',
  fullName: 'họ tên', groupId: 'nhóm', groupTaskId: 'bài tập', groupTopicId: 'chủ đề', invitation: 'lời mời',
  isActive: 'trạng thái', keyword: 'từ khoá', level: 'mức độ', name: 'tên', password: 'mật khẩu', roleId: 'vai trò',
  startsAt: 'giờ bắt đầu', status: 'chế độ hiển thị', title: 'tiêu đề', type: 'loại', userId: 'người dùng',
};

const REPORT_ACTIONS: Record<string, string> = {
  DISMISS: 'bỏ qua', HIDE_CONTENT: 'ẩn nội dung', DELETE_CONTENT: 'xoá nội dung', LOCK_USER: 'khoá người dùng',
};

const MAX_TARGET_LENGTH = 120;

const fieldLabel = (field: string) => FIELD_LABELS[field] ?? field;
const roleLabel = (role: string) => (GROUP_ROLE_LABELS as Record<string, string>)[role] ?? role;

const describeExport = (detail: string) =>
  detail.split(', ').map((filter) => {
    const [field = '', ...value] = filter.split('=');
    if (!value.length) return filter;
    if (field === 'isActive') return value[0] === 'true' ? 'đang hoạt động' : 'bị khoá';
    return `${fieldLabel(field)} “${value.join('=')}”`;
  }).join(', ');

const describePermissions = (detail: string) => {
  const codes = detail.split(', ');
  const labelsOf = (sign: string) =>
    codes.filter((code) => code.startsWith(sign)).map((code) => permissionLabel(code.slice(1))).join(', ');
  const [added, removed] = [labelsOf('+'), labelsOf('-')];
  return [added && `thêm ${added}`, removed && `bỏ ${removed}`].filter(Boolean).join('; ');
};

// The detail in Vietnamese, without what the sentence already says
const describeDetail = ({ action, targetType, detail }: IAuditLog): string => {
  if (!detail) return '';
  switch (action) {
    case 'LOCK':
    case 'UNLOCK':
      return `lý do: ${detail}`;
    case 'CREATE':
      return targetType === 'ACCOUNT' || targetType === 'GROUP_MEMBER' ? `vai trò ${roleLabel(detail)}` : detail;
    case 'CHANGE_ROLE': {
      const [from = '', to = ''] = detail.split(' → ');
      return `từ ${roleLabel(from)} thành ${roleLabel(to)}`;
    }
    case 'CHANGE_PERMISSIONS':
      return describePermissions(detail);
    case 'EXPORT':
      return `lọc theo ${describeExport(detail)}`;
    case 'HANDLE_REPORT': {
      const [, handling = '', count = '', note] = /^([A-Z_]+) \((\d+) báo cáo\)(?:: ([\s\S]*))?$/.exec(detail) ?? [];
      if (!handling) return detail;
      return `${REPORT_ACTIONS[handling] ?? handling} (${count} báo cáo)${note ? `, ghi chú: ${note}` : ''}`;
    }
    case 'UPDATE':
      return detail.split(', ').map(fieldLabel).join(', ');
    default:
      return detail;
  }
};

export const toAuditSentence = (log: IAuditLog): IAuditSentence => {
  const { action, targetType, targetLabel } = log;
  const name = targetLabel ?? '';
  const target = name.length > MAX_TARGET_LENGTH ? `${name.slice(0, MAX_TARGET_LENGTH).trimEnd()}…` : name;

  if (targetType === 'GROUP_MEMBER' && action === 'UPDATE') return { verb: 'đã duyệt thành viên', target, rest: '' };

  const detail = describeDetail(log);
  const verb = action === 'EXPORT'
    ? `đã ${AUDIT_ACTION_LABELS.EXPORT}`
    : `đã ${AUDIT_ACTION_LABELS[action]} ${AUDIT_TARGET_LABELS[targetType]}`;
  const separator = action === 'UPDATE' || action === 'HANDLE_REPORT' || action === 'CHANGE_PERMISSIONS' ? ': ' : ', ';
  return { verb, target, rest: detail && separator + detail };
};

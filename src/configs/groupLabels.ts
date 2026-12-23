import type { GroupMemberStatus, GroupRole } from '@/interfaces/users';

export const GROUP_ROLE_LABELS: Record<GroupRole, string> = {
  OWNER: 'Chủ nhóm',
  TEACHER: 'Giáo viên',
  MEMBER: 'Thành viên',
};

export const GROUP_MEMBER_STATUS_LABELS: Record<GroupMemberStatus, string> = {
  PENDING: 'Chờ duyệt',
  APPROVED: 'Đã vào nhóm',
};

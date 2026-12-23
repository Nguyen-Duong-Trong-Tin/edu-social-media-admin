export type AuditAction =
  | 'CREATE' | 'UPDATE' | 'DELETE' | 'RESTORE' | 'HIDE' | 'SHOW' | 'LOCK' | 'UNLOCK' | 'RESET_PASSWORD'
  | 'FORCE_LOGOUT' | 'CHANGE_ROLE' | 'CHANGE_PERMISSIONS' | 'EXPORT' | 'HANDLE_REPORT' | 'END_MEETING';

export type AuditTarget =
  | 'USER' | 'ACCOUNT' | 'ROLE' | 'GROUP' | 'GROUP_TOPIC' | 'GROUP_MEMBER' | 'GROUP_ARTICLE' | 'GROUP_TASK'
  | 'GROUP_TASK_SUBMISSION' | 'USER_ARTICLE' | 'CHAT_ROOM' | 'CHAT_MESSAGE' | 'MEETING' | 'MEETING_RECORDING'
  | 'ANNOUNCEMENT';

export interface IAuditLog {
  id: number;
  // Null: done by the system
  accountId: number | null;
  accountName: string;
  action: AuditAction;
  targetType: AuditTarget;
  targetId: number | null;
  targetLabel: string | null;
  detail: string | null;
  ip: string | null;
  createdAt: string;
}

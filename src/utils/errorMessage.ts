import { isAxiosError } from 'axios';

import type { IResponse } from '@/interfaces';

const DEFAULT_MESSAGE = 'Có lỗi xảy ra. Vui lòng thử lại.';

// Codes, and sentences of the backend that follow no pattern
const MESSAGES: Record<string, string> = {
  CANNOT_TARGET_SELF: 'Bạn không thể thao tác trên tài khoản của chính mình.',
  HIGHER_PRIVILEGE: 'Người này có quyền mà bạn không có, nên bạn không thể thao tác.',
  WRONG_CURRENT_PASSWORD: 'Mật khẩu hiện tại không đúng.',
  WEAK_PASSWORD: 'Mật khẩu mới cần ít nhất 8 ký tự.',
  ALREADY_LOCKED: 'Tài khoản này đã bị khoá từ trước.',
  NOT_LOCKED: 'Tài khoản này không bị khoá.',
  LAST_OWNER: 'Nhóm phải có ít nhất một chủ nhóm. Hãy chọn chủ nhóm khác trước.',
  TOPIC_IN_USE:
    'Chủ đề này đang có nhóm dùng, kể cả nhóm trong thùng rác. Hãy đổi chủ đề của các nhóm đó trước.',
  ALREADY_REPORTED: 'Nội dung này đã được báo cáo.',
  REPORT_ALREADY_HANDLED: 'Người khác đã xử lý mục này.',
  ACTION_NOT_ALLOWED_FOR_TARGET: 'Không áp dụng được cách xử lý này cho loại nội dung này.',
  TOO_MANY_REQUESTS: 'Bạn thao tác quá nhanh. Vui lòng đợi một lát rồi thử lại.',
  MEETING_NOT_LIVE: 'Cuộc họp này đã kết thúc.',
  RECORDING_NOT_READY: 'Bản ghi này chưa sẵn sàng.',
  STORAGE_UNAVAILABLE: 'Kho lưu bản ghi đang gián đoạn. Vui lòng thử lại sau.',
  END_BEFORE_START: 'Giờ kết thúc phải sau giờ bắt đầu.',
  NOT_FOUND: 'Không tìm thấy, có thể đã bị xoá.',
  FAILED: 'Có lỗi khi xử lý.',
  Forbidden: 'Bạn không có quyền làm việc này.',
  'User name or password is incorrect': 'Tên đăng nhập hoặc mật khẩu không đúng.',
  'New password is too long': 'Mật khẩu mới quá dài.',
  'Email is invalid': 'Email không đúng định dạng.',
  'Username already exists': 'Tên đăng nhập đã có người dùng.',
  'User is already a member of this group': 'Người này đã ở trong nhóm.',
  'Role is assigned to accounts and cannot be deleted':
    'Vai trò này đang được dùng. Hãy chuyển các quản trị viên sang vai trò khác trước khi xoá.',
  'PermissionIds cannot be empty': 'Hãy chọn ít nhất một quyền.',
  'The type of a chat room cannot be changed': 'Không đổi được loại của phòng chat.',
  'At most 100 ids': 'Mỗi lần chỉ xử lý được tối đa 100 dòng.',
  'Ids cannot be empty': 'Hãy chọn ít nhất một dòng.',
  'Item not found in the trash': 'Mục này không còn trong thùng rác.',
};

// What the backend calls a field or a thing, in lower case
const NAMES: Record<string, string> = {
  account: 'quản trị viên', action: 'thao tác', announcement: 'thông báo', 'chat message': 'tin nhắn', 'chat room': 'phòng chat',
  'chat room name': 'tên phòng chat', content: 'nội dung', 'current password': 'mật khẩu hiện tại', email: 'email',
  'full name': 'họ tên', 'start time': 'giờ bắt đầu', group: 'nhóm', 'group article': 'bài viết', 'group article name': 'tiêu đề bài viết',
  'group id': 'nhóm', 'group member': 'thành viên', 'group name': 'tên nhóm', 'group task': 'bài tập',
  'group task name': 'tên bài tập', 'group task submission': 'bài nộp', 'group topic': 'chủ đề',
  'group topic id': 'chủ đề', 'group topic name': 'tên chủ đề', meeting: 'cuộc họp', name: 'tên',
  'new password': 'mật khẩu mới', note: 'ghi chú', password: 'mật khẩu', reason: 'lý do', recording: 'bản ghi',
  report: 'báo cáo', role: 'vai trò', title: 'tiêu đề', user: 'người dùng', 'user article': 'bài viết',
  'user article content': 'nội dung bài viết', 'user id': 'người dùng', 'user name': 'tên đăng nhập',
};

const PATTERNS: [RegExp, (name: string, limit?: string) => string][] = [
  [/^(.+?) (?:is not blank|is not null|is required|must not be blank|cannot be null)$/i, (name) => `Hãy nhập ${name}.`],
  [/^(.+?) maximum length is (\d+) characters$/i, (name, limit) => `${capitalize(name)} dài tối đa ${limit} ký tự.`],
  [/^(.+?) already exists$/i, (name) => `${capitalize(name)} đã tồn tại.`],
  [/^(.+?) not found$/i, (name) => `Không tìm thấy ${name}, có thể đã bị xoá.`],
];

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// Null when the text is not known: English sentences are not shown to admins
const translate = (text: string | null | undefined): string | null => {
  if (!text) return null;
  if (MESSAGES[text]) return MESSAGES[text];
  for (const [pattern, toMessage] of PATTERNS) {
    const match = pattern.exec(text);
    const name = NAMES[match?.[1]?.toLowerCase() ?? ''];
    if (match && name) return toMessage(name, match[2]);
  }
  // Some sentences already come in Vietnamese
  return /[à-ỹđ]/i.test(text) ? text : null;
};

export const translateErrorCode = (code: string) => translate(code) ?? DEFAULT_MESSAGE;

// One sentence per problem, e.g. per invalid field of a form
export const getErrorMessages = (error: unknown, fallback = DEFAULT_MESSAGE): string[] => {
  if (!isAxiosError<IResponse<unknown>>(error)) return [fallback];
  if (!error.response) return ['Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.'];

  const { status, data } = error.response;
  const messages = (data?.errors ?? []).map(translate).filter((message) => message !== null);
  if (messages.length) return [...new Set(messages)];
  if (status === 403) return [MESSAGES.Forbidden!];
  if (status === 429) return [MESSAGES.TOO_MANY_REQUESTS!];
  if (status >= 500) return ['Máy chủ đang gặp sự cố. Vui lòng thử lại sau.'];
  return [translate(data?.message) ?? fallback];
};

// For a mistake that needs more than its message
export const hasErrorCode = (error: unknown, code: string) =>
  isAxiosError<IResponse<unknown>>(error) && !!error.response?.data?.errors?.includes(code);

export const getErrorMessage = (error: unknown, fallback?: string) => getErrorMessages(error, fallback).join(' ');

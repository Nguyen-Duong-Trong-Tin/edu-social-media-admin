import type { IOption } from '@/interfaces/ui';

// For the filter "isActive" of anything that admins can hide
export const VISIBLE_OPTIONS: IOption[] = [
  { value: '', label: 'Mọi trạng thái' },
  { value: 'true', label: 'Hoạt động' },
  { value: 'false', label: 'Đang ẩn' },
];

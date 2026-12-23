// The backend sends local date-times without a time zone, which Date reads as local time
export const formatDateTime = (value: string | null | undefined) =>
  value
    ? new Date(value).toLocaleString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
    })
    : '—';

export const formatDate = (value: string | null | undefined) =>
  value
    ? new Date(value.length === 10 ? `${value}T00:00:00` : value)
      .toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : '—';

export const formatNumber = (value: number | null | undefined) =>
  value === null || value === undefined ? '—' : value.toLocaleString('vi-VN');

// How long ago, e.g. "3 giờ"
export const formatAge = (value: string) => {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60_000));
  if (minutes < 1) return 'vừa xong';
  if (minutes < 60) return `${minutes} phút`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} giờ`;
  return `${formatNumber(Math.floor(minutes / 60 / 24))} ngày`;
};

// 4 -> "4 giây", 75 -> "1 phút 15 giây", 3720 -> "1 giờ 2 phút"
export const formatDuration = (totalSeconds: number | null | undefined) => {
  if (totalSeconds === null || totalSeconds === undefined) return '—';
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  if (hours) return `${hours} giờ ${minutes} phút`;
  return minutes ? `${minutes} phút ${seconds} giây` : `${seconds} giây`;
};

export const formatBytes = (bytes: number | null | undefined) => {
  if (bytes === null || bytes === undefined) return '—';
  const megabytes = bytes / 1024 / 1024;
  const format = (value: number, digits: number) => value.toLocaleString('vi-VN', { maximumFractionDigits: digits });
  return megabytes >= 1024 ? `${format(megabytes / 1024, 2)} GB` : `${format(megabytes, 1)} MB`;
};

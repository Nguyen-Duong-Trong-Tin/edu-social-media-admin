import { deleteCookie, getCookie, setCookie } from './cookie';

const COOKIE_DAYS = 7;

export const LOGIN_PATH = '/auth/login';

export const getAccessToken = () => getCookie('accessToken');
export const getRefreshToken = () => getCookie('refreshToken');

export const saveAccessToken = (token: string) => setCookie('accessToken', token, COOKIE_DAYS);

export const saveSession = (accessToken: string, refreshToken: string) => {
  saveAccessToken(accessToken);
  setCookie('refreshToken', refreshToken, COOKIE_DAYS);
};

export const clearSession = () => {
  // The last two were written by older versions
  ['accessToken', 'refreshToken', 'userName', 'role'].forEach(deleteCookie);
};

// Loads the login page anew, so that nothing of the old account stays in memory
export const goToLogin = () => {
  clearSession();
  if (window.location.pathname === LOGIN_PATH) return;
  const current = window.location.pathname + window.location.search;
  window.location.assign(`${LOGIN_PATH}?redirect=${encodeURIComponent(current)}`);
};

// Only paths of this app: a link to the login page must not lead to another site
export const safeRedirect = (value: unknown) =>
  typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/auth')
    ? value : '/';

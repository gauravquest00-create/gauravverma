export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/$/, '');

export const BACKEND_ORIGIN = API_BASE.replace(/\/api$/, '');
export const FRONTEND_URL = (
  process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'
).replace(/\/$/, '');

const TOKEN_STORAGE_KEY = 'gv_admin_token';

export function getStoredToken(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearStoredToken(): void {
  setStoredToken('');
}

export function resolveMediaUrl(url?: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads/')) return `${BACKEND_ORIGIN}${url}`;
  return url;
}

function readCookie(name: string): string {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
}

let cachedCsrfToken = '';

export async function ensureCsrfToken(): Promise<string> {
  const fromCookie = readCookie('gv_csrf_token');
  if (fromCookie) {
    cachedCsrfToken = fromCookie;
    return fromCookie;
  }
  if (cachedCsrfToken) return cachedCsrfToken;

  const res = await fetch(`${API_BASE}/auth/csrf`, { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  cachedCsrfToken = data.csrfToken || '';
  return cachedCsrfToken;
}

export async function apiRequest<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});

  const token = getStoredToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && !token) {
    const csrf = await ensureCsrfToken();
    if (csrf) headers.set('x-csrf-token', csrf);
  }

  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include'
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && path !== '/auth/login') {
      clearStoredToken();
    }
    throw new Error(data.message || `Request failed (${res.status})`);
  }

  if (path === '/auth/login' && data?.token) {
    setStoredToken(data.token);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('gv-auth-changed'));
    }
  }
  if (path === '/auth/logout') {
    clearStoredToken();
    cachedCsrfToken = '';
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('gv-auth-changed'));
    }
  }

  return data as T;
}

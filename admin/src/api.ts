const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('admin_token');
}

export function setToken(token: string) {
  localStorage.setItem('admin_token', token);
}

export function clearToken() {
  localStorage.removeItem('admin_token');
  localStorage.removeItem('admin_user');
}

export function setUser(user: Record<string, unknown>) {
  localStorage.setItem('admin_user', JSON.stringify(user));
}

export function getUser(): Record<string, unknown> | null {
  const data = localStorage.getItem('admin_user');
  if (!data) return null;
  try { return JSON.parse(data); } catch { return null; }
}

export async function apiFetch<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    clearToken();
    window.location.href = '/login';
    throw new Error('未认证');
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: '请求失败' }));
    throw new Error(body.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function login(phone: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, password }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: '登录失败' }));
    throw new Error(body.error || '登录失败');
  }
  const data = await res.json();
  setToken(data.accessToken);
  setUser(data.user);
  return data;
}

export async function logout() {
  try { await fetch(`${API_BASE}/auth/logout`, { method: 'POST' }); } catch {}
  clearToken();
}

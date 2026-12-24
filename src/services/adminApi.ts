import type {
  AdminUserSummary,
  AuditLogEntry,
  DashboardStats,
  MediaAsset,
  SaleCampaign,
  SiteSettingsMap,
  StorefrontData,
} from '../types/admin';
import type { CategoryInfo, Product } from '../types/store';

// In-memory CSRF token only — never written to localStorage or sessionStorage
let csrfTokenMemory = '';

export function setCsrfToken(token: string) {
  csrfTokenMemory = token || '';
}

export function clearCsrfToken() {
  csrfTokenMemory = '';
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers || {});
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const method = (init.method || 'GET').toUpperCase();
  if (csrfTokenMemory && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    headers.set('X-CSRF-Token', csrfTokenMemory);
  }

  const res = await fetch(path, {
    ...init,
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(
      (data && typeof data.error === 'string' && data.error) ||
        `Request failed (${res.status})`
    ) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return data as T;
}

export async function fetchStorefront(): Promise<StorefrontData> {
  return apiFetch<StorefrontData>('/api/storefront');
}

// Auth
export async function getAuthStatus(): Promise<{ setupRequired: boolean; envConfigured: boolean }> {
  return apiFetch('/api/admin/auth/status');
}

export async function getCurrentAdmin(): Promise<{ user: AdminUserSummary; csrfToken: string }> {
  const data = await apiFetch<{ user: AdminUserSummary; csrfToken: string }>('/api/admin/auth/me');
  setCsrfToken(data.csrfToken);
  return data;
}

export async function loginAdmin(
  email: string,
  password: string,
  rememberMe: boolean
): Promise<{ user: AdminUserSummary; csrfToken: string }> {
  const data = await apiFetch<{ user: AdminUserSummary; csrfToken: string }>('/api/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, rememberMe }),
  });
  setCsrfToken(data.csrfToken);
  return data;
}

export async function setupAdmin(
  email: string,
  password: string
): Promise<{ user: AdminUserSummary; csrfToken: string }> {
  const data = await apiFetch<{ user: AdminUserSummary; csrfToken: string }>('/api/admin/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setCsrfToken(data.csrfToken);
  return data;
}

export async function firebaseLoginAdmin(
  idToken: string,
  rememberMe: boolean
): Promise<{ user: AdminUserSummary; csrfToken: string }> {
  const data = await apiFetch<{ user: AdminUserSummary; csrfToken: string }>(
    '/api/admin/auth/firebase-login',
    {
      method: 'POST',
      body: JSON.stringify({ idToken, rememberMe }),
    }
  );
  setCsrfToken(data.csrfToken);
  return data;
}

export async function logoutAdmin(): Promise<void> {
  try {
    await apiFetch('/api/admin/auth/logout', { method: 'POST' });
  } finally {
    clearCsrfToken();
  }
}

export async function changeAdminPassword(newPassword: string): Promise<{ ok: boolean }> {
  return apiFetch('/api/admin/change-password', {
    method: 'POST',
    body: JSON.stringify({ newPassword }),
  });
}

// Dashboard & Audit
export async function fetchDashboard(): Promise<{
  stats: DashboardStats;
  recentLogs: AuditLogEntry[];
}> {
  return apiFetch('/api/admin/dashboard');
}

export async function fetchAuditLogs(limit = 60): Promise<{ logs: AuditLogEntry[] }> {
  return apiFetch(`/api/admin/audit-logs?limit=${limit}`);
}

// Products
export async function fetchAdminProducts(): Promise<{ products: Product[] }> {
  return apiFetch('/api/admin/products');
}

export async function createAdminProduct(payload: Record<string, unknown>): Promise<{ product: Product }> {
  return apiFetch('/api/admin/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminProduct(
  id: string,
  payload: Record<string, unknown>
): Promise<{ product: Product }> {
  return apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminProduct(id: string): Promise<{ ok: boolean }> {
  return apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// Categories
export async function fetchAdminCategories(): Promise<{ categories: CategoryInfo[] }> {
  return apiFetch('/api/admin/categories');
}

export async function createAdminCategory(
  payload: Record<string, unknown>
): Promise<{ category: CategoryInfo }> {
  return apiFetch('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminCategory(
  id: number,
  payload: Record<string, unknown>
): Promise<{ category: CategoryInfo }> {
  return apiFetch(`/api/admin/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminCategory(id: number): Promise<{ ok: boolean }> {
  return apiFetch(`/api/admin/categories/${id}`, {
    method: 'DELETE',
  });
}

// Sales
export async function fetchAdminSales(): Promise<{ sales: SaleCampaign[] }> {
  return apiFetch('/api/admin/sales');
}

export async function createAdminSale(
  payload: Record<string, unknown>
): Promise<{ sale: SaleCampaign }> {
  return apiFetch('/api/admin/sales', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminSale(
  id: number,
  payload: Record<string, unknown>
): Promise<{ sale: SaleCampaign }> {
  return apiFetch(`/api/admin/sales/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminSale(id: number): Promise<{ ok: boolean }> {
  return apiFetch(`/api/admin/sales/${id}`, {
    method: 'DELETE',
  });
}

// Settings
export async function fetchAdminSettings(): Promise<{ settings: SiteSettingsMap }> {
  return apiFetch('/api/admin/settings');
}

export async function updateAdminSetting<K extends keyof SiteSettingsMap>(
  key: K,
  value: Partial<SiteSettingsMap[K]>
): Promise<{ settings: SiteSettingsMap }> {
  return apiFetch(`/api/admin/settings/${key}`, {
    method: 'PUT',
    body: JSON.stringify(value),
  });
}

// Media
export async function fetchAdminMedia(): Promise<{ media: MediaAsset[] }> {
  return apiFetch('/api/admin/media');
}

export async function uploadAdminMedia(file: File): Promise<{ asset: MediaAsset }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });

  return apiFetch('/api/admin/media', {
    method: 'POST',
    body: JSON.stringify({
      filename: file.name,
      dataUrl,
    }),
  });
}

export async function deleteAdminMedia(id: string): Promise<{ ok: boolean }> {
  return apiFetch(`/api/admin/media/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// Safe additive migration
export async function migrateLegacyProducts(
  products: Record<string, unknown>[]
): Promise<{ imported: number; skipped: number }> {
  return apiFetch('/api/admin/migrate-local', {
    method: 'POST',
    body: JSON.stringify({ products }),
  });
}

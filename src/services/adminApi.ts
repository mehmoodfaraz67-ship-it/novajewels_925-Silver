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
import {
  createLocalCategory,
  createLocalProduct,
  createLocalSale,
  deleteLocalCategory,
  deleteLocalMedia,
  deleteLocalProduct,
  deleteLocalSale,
  getLocalAuditLogs,
  getLocalCategories,
  getLocalDashboard,
  getLocalMedia,
  getLocalProducts,
  getLocalSales,
  getLocalSettings,
  getLocalStorefront,
  updateLocalCategory,
  updateLocalProduct,
  updateLocalSale,
  updateLocalSetting,
  uploadLocalMedia,
} from './localAdminStore';

// In-memory CSRF token and DB connectivity flag only — never store auth flags or passwords in localStorage
let csrfTokenMemory = '';
let useLocalStorageMode = false;

export function setCsrfToken(token: string) {
  csrfTokenMemory = token || '';
}

export function clearCsrfToken() {
  csrfTokenMemory = '';
}

export function isLocalStorageMode(): boolean {
  return useLocalStorageMode;
}

function syncDbFlag(dbConnected: boolean | undefined) {
  if (typeof dbConnected === 'boolean') {
    useLocalStorageMode = !dbConnected;
  }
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
  try {
    const data = await apiFetch<StorefrontData>('/api/storefront');
    syncDbFlag(data.dbConnected);
    if (data.dbConnected === false) {
      return getLocalStorefront();
    }
    return data;
  } catch {
    useLocalStorageMode = true;
    return getLocalStorefront();
  }
}

// Auth (ALWAYS server-side verified — never stored in localStorage)
export async function getAuthStatus(): Promise<{
  setupRequired: boolean;
  envConfigured: boolean;
  dbConnected?: boolean;
}> {
  const data = await apiFetch<{
    setupRequired: boolean;
    envConfigured: boolean;
    dbConnected?: boolean;
  }>('/api/admin/auth/status');
  syncDbFlag(data.dbConnected);
  return data;
}

export async function getCurrentAdmin(): Promise<{
  user: AdminUserSummary;
  csrfToken: string;
  dbConnected?: boolean;
}> {
  const data = await apiFetch<{
    user: AdminUserSummary;
    csrfToken: string;
    dbConnected?: boolean;
  }>('/api/admin/auth/me');
  setCsrfToken(data.csrfToken);
  syncDbFlag(data.dbConnected);
  return data;
}

export async function loginAdmin(
  email: string,
  password: string,
  rememberMe: boolean
): Promise<{ user: AdminUserSummary; csrfToken: string; dbConnected?: boolean }> {
  const data = await apiFetch<{
    user: AdminUserSummary;
    csrfToken: string;
    dbConnected?: boolean;
  }>('/api/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, rememberMe }),
  });
  setCsrfToken(data.csrfToken);
  syncDbFlag(data.dbConnected);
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
  dbConnected?: boolean;
}> {
  if (useLocalStorageMode) {
    return getLocalDashboard();
  }
  const data = await apiFetch<{
    stats: DashboardStats;
    recentLogs: AuditLogEntry[];
    dbConnected?: boolean;
  }>('/api/admin/dashboard');
  syncDbFlag(data.dbConnected);
  if (data.dbConnected === false) {
    return getLocalDashboard();
  }
  return data;
}

export async function fetchAuditLogs(limit = 60): Promise<{ logs: AuditLogEntry[] }> {
  if (useLocalStorageMode) {
    return getLocalAuditLogs(limit);
  }
  return apiFetch(`/api/admin/audit-logs?limit=${limit}`);
}

// Products
export async function fetchAdminProducts(): Promise<{ products: Product[] }> {
  if (useLocalStorageMode) {
    return getLocalProducts();
  }
  return apiFetch('/api/admin/products');
}

export async function createAdminProduct(payload: Record<string, unknown>): Promise<{ product: Product }> {
  if (useLocalStorageMode) {
    return createLocalProduct(payload);
  }
  return apiFetch('/api/admin/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminProduct(
  id: string,
  payload: Record<string, unknown>
): Promise<{ product: Product }> {
  if (useLocalStorageMode) {
    return updateLocalProduct(id, payload);
  }
  return apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminProduct(id: string): Promise<{ ok: boolean }> {
  if (useLocalStorageMode) {
    return deleteLocalProduct(id);
  }
  return apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// Categories
export async function fetchAdminCategories(): Promise<{ categories: CategoryInfo[] }> {
  if (useLocalStorageMode) {
    return getLocalCategories();
  }
  return apiFetch('/api/admin/categories');
}

export async function createAdminCategory(
  payload: Record<string, unknown>
): Promise<{ category: CategoryInfo }> {
  if (useLocalStorageMode) {
    return createLocalCategory(payload);
  }
  return apiFetch('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminCategory(
  id: number,
  payload: Record<string, unknown>
): Promise<{ category: CategoryInfo }> {
  if (useLocalStorageMode) {
    return updateLocalCategory(id, payload);
  }
  return apiFetch(`/api/admin/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminCategory(id: number): Promise<{ ok: boolean }> {
  if (useLocalStorageMode) {
    return deleteLocalCategory(id);
  }
  return apiFetch(`/api/admin/categories/${id}`, {
    method: 'DELETE',
  });
}

// Sales
export async function fetchAdminSales(): Promise<{ sales: SaleCampaign[] }> {
  if (useLocalStorageMode) {
    return getLocalSales();
  }
  return apiFetch('/api/admin/sales');
}

export async function createAdminSale(
  payload: Record<string, unknown>
): Promise<{ sale: SaleCampaign }> {
  if (useLocalStorageMode) {
    return createLocalSale(payload);
  }
  return apiFetch('/api/admin/sales', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminSale(
  id: number,
  payload: Record<string, unknown>
): Promise<{ sale: SaleCampaign }> {
  if (useLocalStorageMode) {
    return updateLocalSale(id, payload);
  }
  return apiFetch(`/api/admin/sales/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminSale(id: number): Promise<{ ok: boolean }> {
  if (useLocalStorageMode) {
    return deleteLocalSale(id);
  }
  return apiFetch(`/api/admin/sales/${id}`, {
    method: 'DELETE',
  });
}

// Settings
export async function fetchAdminSettings(): Promise<{ settings: SiteSettingsMap }> {
  if (useLocalStorageMode) {
    return getLocalSettings();
  }
  return apiFetch('/api/admin/settings');
}

export async function updateAdminSetting<K extends keyof SiteSettingsMap>(
  key: K,
  value: Partial<SiteSettingsMap[K]>
): Promise<{ settings: SiteSettingsMap }> {
  if (useLocalStorageMode) {
    return updateLocalSetting(key, value);
  }
  return apiFetch(`/api/admin/settings/${key}`, {
    method: 'PUT',
    body: JSON.stringify(value),
  });
}

// Media
export async function fetchAdminMedia(): Promise<{ media: MediaAsset[] }> {
  if (useLocalStorageMode) {
    return getLocalMedia();
  }
  return apiFetch('/api/admin/media');
}

export async function uploadAdminMedia(file: File): Promise<{ asset: MediaAsset }> {
  if (useLocalStorageMode) {
    return uploadLocalMedia(file);
  }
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
  if (useLocalStorageMode) {
    return deleteLocalMedia(id);
  }
  return apiFetch(`/api/admin/media/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// Safe additive migration
export async function migrateLegacyProducts(
  products: Record<string, unknown>[]
): Promise<{ imported: number; skipped: number }> {
  if (useLocalStorageMode) {
    let imported = 0;
    let skipped = 0;
    const existing = getLocalProducts().products;
    for (const p of products) {
      const sku = String(p.sku || '').toLowerCase();
      if (existing.some((x) => x.sku.toLowerCase() === sku)) {
        skipped += 1;
        continue;
      }
      try {
        createLocalProduct(p);
        imported += 1;
      } catch {
        skipped += 1;
      }
    }
    return { imported, skipped };
  }
  return apiFetch('/api/admin/migrate-local', {
    method: 'POST',
    body: JSON.stringify({ products }),
  });
}

import type { Product, DashboardStats, PriceOffer } from '@/types';

const ENV_API_BASE = (import.meta as any).env?.VITE_API_URL as string | undefined;
const FALLBACK_API_BASE =
  typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://127.0.0.1:5000'
    : 'http://localhost:5000';
const API_BASE = ENV_API_BASE || FALLBACK_API_BASE;

async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || `API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function apiPut<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || `API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function apiDelete<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { method: 'DELETE' });
  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || `API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchProducts(query: string, limit = 50): Promise<Product[]> {
  const q = encodeURIComponent(query);
  return apiGet<Product[]>(`/api/products/search?q=${q}&limit=${limit}&use_ml=1`);
}

export async function fetchProductById(id: string): Promise<Product> {
  const safeId = encodeURIComponent(id);
  return apiGet<Product>(`/api/products/${safeId}`);
}

export async function fetchAlternativesById(id: string): Promise<Product[]> {
  const safeId = encodeURIComponent(id);
  return apiGet<Product[]>(`/api/products/${safeId}/alternatives`);
}

export async function fetchRecommendations(productName?: string, topN = 8): Promise<Product[]> {
  if (productName && productName.trim()) {
    const q = encodeURIComponent(productName.trim());
    return apiGet<Product[]>(`/api/recommendations?product=${q}&top_n=${topN}`);
  }
  return apiGet<Product[]>(`/api/recommendations?top_n=${topN}`);
}

export async function fetchStats(): Promise<DashboardStats> {
  return apiGet<DashboardStats>('/api/stats');
}

export async function fetchPriceCompare(query: string): Promise<{ offers: PriceOffer[]; configured: Record<string, boolean>; message?: string; }> {
  const q = encodeURIComponent(query);
  return apiGet<{ offers: PriceOffer[]; configured: Record<string, boolean>; message?: string; }>(`/api/price-compare?q=${q}`);
}

export async function loginUser(email: string, password: string, role?: 'admin' | 'user') {
  return apiPost<{ user: { id: string; name: string; email: string; role: 'admin' | 'user' } }>(
    '/api/auth/login',
    { email, password, role }
  );
}

export async function registerUser(name: string, email: string, password: string, role: 'admin' | 'user') {
  return apiPost<{ user: { id: string; name: string; email: string; role: 'admin' | 'user' } }>(
    '/api/auth/register',
    { name, email, password, role }
  );
}

export async function fetchAdminUsers() {
  return apiGet<Array<{ id: string; name: string; email: string; role: 'admin' | 'user' }>>('/api/auth/users');
}

export async function updateUserById(userId: string, payload: { name?: string; email?: string; role?: 'admin' | 'user' }) {
  const safeId = encodeURIComponent(userId);
  return apiPut<{ id: string; name: string; email: string; role: 'admin' | 'user' }>(
    `/api/auth/users/${safeId}`,
    payload
  );
}

export async function deleteUserById(userId: string) {
  const safeId = encodeURIComponent(userId);
  return apiDelete<{ status: string; user_id: string }>(`/api/auth/users/${safeId}`);
}

export async function updateUserPassword(userId: string, currentPassword: string, newPassword: string) {
  const safeId = encodeURIComponent(userId);
  return apiPut<{ status: string }>(`/api/auth/users/${safeId}/password`, {
    current_password: currentPassword,
    new_password: newPassword,
  });
}

export async function fetchSearchHistory(userId: string) {
  const safeId = encodeURIComponent(userId);
  return apiGet<Array<{ query: string; clicked?: string; timestamp: string }>>(
    `/api/auth/users/${safeId}/search-history`
  );
}

export async function addSearchHistory(userId: string, query: string, clicked?: string) {
  const safeId = encodeURIComponent(userId);
  return apiPost<{ status: string }>(`/api/auth/users/${safeId}/search-history`, {
    query,
    clicked: clicked || '',
  });
}

export async function clearSearchHistory(userId: string) {
  const safeId = encodeURIComponent(userId);
  return apiDelete<{ status: string }>(`/api/auth/users/${safeId}/search-history`);
}

export async function fetchWishlist(userId: string) {
  const safeId = encodeURIComponent(userId);
  return apiGet<string[]>(`/api/auth/users/${safeId}/wishlist`);
}

export async function addWishlistItem(userId: string, productId: string) {
  const safeId = encodeURIComponent(userId);
  return apiPost<{ status: string }>(`/api/auth/users/${safeId}/wishlist`, {
    product_id: productId,
  });
}

export async function removeWishlistItem(userId: string, productId: string) {
  const safeId = encodeURIComponent(userId);
  const safeProduct = encodeURIComponent(productId);
  return apiDelete<{ status: string }>(`/api/auth/users/${safeId}/wishlist/${safeProduct}`);
}

export async function createProduct(payload: Partial<Product>) {
  return apiPost<Product>('/api/products', payload);
}

export async function deleteProductById(productId: string) {
  const safeId = encodeURIComponent(productId);
  return apiDelete<{ status: string; product_id: string }>(`/api/products/${safeId}`);
}

export async function updateProductById(productId: string, payload: Partial<Product>) {
  const safeId = encodeURIComponent(productId);
  return apiPut<Product>(`/api/products/${safeId}`, payload);
}

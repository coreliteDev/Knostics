const API = '/api';

export interface Product {
  id: number;
  storeId: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
  createdAt: string;
}

export interface ProductFilters {
  page?: number;
  limit?: number;
  storeId?: number;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}

export interface PaginatedProducts {
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export async function listProducts(params?: ProductFilters): Promise<PaginatedProducts> {
  const q = new URLSearchParams();
  if (params?.page) q.set('page', String(params.page));
  if (params?.limit) q.set('limit', String(params.limit));
  if (params?.storeId != null) q.set('storeId', String(params.storeId));
  if (params?.category) q.set('category', params.category);
  if (params?.minPrice != null) q.set('minPrice', String(params.minPrice));
  if (params?.maxPrice != null) q.set('maxPrice', String(params.maxPrice));
  if (params?.inStock != null) q.set('inStock', String(params.inStock));
  return fetch(`${API}/products?${q}`).then((r) => handleResponse<PaginatedProducts>(r));
}

export async function getProduct(id: number): Promise<Product> {
  return fetch(`${API}/products/${id}`).then((r) => handleResponse<Product>(r));
}

export async function createProduct(body: {
  storeId: number;
  name: string;
  category: string;
  price: number;
  quantity?: number;
}) {
  return fetch(`${API}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then((r) => handleResponse<Product>(r));
}

export async function updateProduct(
  id: number,
  body: Partial<{ storeId: number; name: string; category: string; price: number; quantity: number }>
) {
  return fetch(`${API}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then((r) => handleResponse<Product>(r));
}

export async function deleteProduct(id: number): Promise<void> {
  return fetch(`${API}/products/${id}`, { method: 'DELETE' }).then((r) => handleResponse<void>(r));
}

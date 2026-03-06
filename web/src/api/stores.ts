const API = '/api';

export interface Store {
  id: number;
  name: string;
  address: string | null;
  createdAt: string;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export async function listStores(): Promise<Store[]> {
  return fetch(`${API}/stores`).then((r) => handleResponse<Store[]>(r));
}

export async function getStore(id: number): Promise<Store> {
  return fetch(`${API}/stores/${id}`).then((r) => handleResponse<Store>(r));
}

export async function createStore(body: { name: string; address?: string }) {
  return fetch(`${API}/stores`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then((r) => handleResponse<Store>(r));
}

export async function updateStore(id: number, body: { name: string; address?: string }) {
  return fetch(`${API}/stores/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then((r) => handleResponse<Store>(r));
}

export async function deleteStore(id: number): Promise<void> {
  return fetch(`${API}/stores/${id}`, { method: 'DELETE' }).then((r) => handleResponse<void>(r));
}

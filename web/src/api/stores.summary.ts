const API = '/api';

export interface StoreSummary {
  totalInventoryValue: number;
  byCategory: Array<{ category: string; value: number; count: number }>;
  lowStockCount: number;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function getStoreSummary(storeId: number): Promise<StoreSummary> {
  return fetch(`${API}/stores/${storeId}/summary`).then((r) => handleResponse<StoreSummary>(r));
}

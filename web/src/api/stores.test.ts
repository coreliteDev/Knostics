import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  listStores,
  getStore,
  createStore,
  updateStore,
  deleteStore,
} from './stores';

const globalAny: any = global;

describe('stores API helpers', () => {
  beforeEach(() => {
    globalAny.fetch = vi.fn();
  });

  it('listStores returns parsed stores on success', async () => {
    const stores = [{ id: 1, name: 'A', address: null, createdAt: 'now' }];
    globalAny.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: vi.fn().mockResolvedValue(stores),
    });

    const result = await listStores();
    expect(result).toEqual(stores);
    expect(globalAny.fetch).toHaveBeenCalledWith('/api/stores');
  });

  it('createStore throws with API error message', async () => {
    globalAny.fetch.mockResolvedValue({
      ok: false,
      status: 422,
      json: vi.fn().mockResolvedValue({ error: 'Invalid data' }),
    });

    await expect(
      createStore({ name: 'X', address: 'Y' }),
    ).rejects.toThrow('Invalid data');
  });

  it('getStore falls back to HTTP code when error payload missing', async () => {
    globalAny.fetch.mockResolvedValue({
      ok: false,
      status: 404,
      json: vi.fn().mockResolvedValue({}),
    });

    await expect(getStore(123)).rejects.toThrow('HTTP 404');
  });

  it('deleteStore handles 204 No Content', async () => {
    globalAny.fetch.mockResolvedValue({
      ok: true,
      status: 204,
      json: vi.fn(),
    });

    await expect(deleteStore(1)).resolves.toBeUndefined();
  });

  it('updateStore wraps network/json failures into generic HTTP error', async () => {
    globalAny.fetch.mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockRejectedValue(new Error('boom')),
    });

    await expect(
      updateStore(1, { name: 'A', address: 'B' }),
    ).rejects.toThrow('HTTP 500');
  });
});


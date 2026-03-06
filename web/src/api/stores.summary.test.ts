import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getStoreSummary } from './stores.summary';

const globalAny: any = global;

describe('store summary API helper', () => {
  beforeEach(() => {
    globalAny.fetch = vi.fn();
  });

  it('returns parsed summary on success', async () => {
    const summary = {
      totalInventoryValue: 100,
      byCategory: [{ category: 'Produce', value: 50, count: 2 }],
      lowStockCount: 1,
    };
    globalAny.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: vi.fn().mockResolvedValue(summary),
    });

    const result = await getStoreSummary(1);
    expect(result).toEqual(summary);
    expect(globalAny.fetch).toHaveBeenCalledWith('/api/stores/1/summary');
  });

  it('throws with API error message when present', async () => {
    globalAny.fetch.mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockResolvedValue({ error: 'Boom' }),
    });

    await expect(getStoreSummary(1)).rejects.toThrow('Boom');
  });

  it('falls back to HTTP status when error payload missing', async () => {
    globalAny.fetch.mockResolvedValue({
      ok: false,
      status: 404,
      json: vi.fn().mockResolvedValue({}),
    });

    await expect(getStoreSummary(1)).rejects.toThrow('HTTP 404');
  });
});


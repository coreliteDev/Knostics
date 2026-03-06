import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useStoreSummary } from './useStoreSummary';
import * as summaryApi from '../api/stores.summary';

vi.mock('../api/stores.summary');

function wrapper({ children }: { children: React.ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useStoreSummary', () => {
  beforeEach(() => vi.clearAllMocks());

  it('does not fetch when storeId is 0', async () => {
    const { result } = renderHook(() => useStoreSummary(0), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(summaryApi.getStoreSummary).not.toHaveBeenCalled();
  });

  it('fetches summary when storeId is valid', async () => {
    const summary = {
      totalInventoryValue: 100,
      byCategory: [{ category: 'Produce', value: 50, count: 2 }],
      lowStockCount: 1,
    };
    vi.mocked(summaryApi.getStoreSummary).mockResolvedValue(summary);
    const { result } = renderHook(() => useStoreSummary(1), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(summary);
    expect(summaryApi.getStoreSummary).toHaveBeenCalledWith(1);
  });
});

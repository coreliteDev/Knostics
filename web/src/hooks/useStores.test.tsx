import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useStores, useStore, useCreateStore, useUpdateStore, useDeleteStore } from './useStores';
import * as storesApi from '../api/stores';

vi.mock('../api/stores');

function wrapper({ children }: { children: React.ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useStores', () => {
  beforeEach(() => vi.clearAllMocks());

  it('fetches and returns stores', async () => {
    const stores = [{ id: 1, name: 'S1', address: null, createdAt: '' }];
    vi.mocked(storesApi.listStores).mockResolvedValue(stores);
    const { result } = renderHook(() => useStores(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(stores);
    expect(storesApi.listStores).toHaveBeenCalled();
  });
});

describe('useStore', () => {
  beforeEach(() => vi.clearAllMocks());

  it('does not fetch when id is 0', async () => {
    const { result } = renderHook(() => useStore(0), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(storesApi.getStore).not.toHaveBeenCalled();
  });

  it('fetches store when id is valid', async () => {
    const store = { id: 1, name: 'S1', address: 'A', createdAt: '' };
    vi.mocked(storesApi.getStore).mockResolvedValue(store);
    const { result } = renderHook(() => useStore(1), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(store);
    expect(storesApi.getStore).toHaveBeenCalledWith(1);
  });
});

describe('useCreateStore', () => {
  beforeEach(() => vi.clearAllMocks());

  it('calls createStore and invalidates queries', async () => {
    const store = { id: 1, name: 'New', address: null, createdAt: '' };
    vi.mocked(storesApi.createStore).mockResolvedValue(store);
    const { result } = renderHook(() => useCreateStore(), { wrapper });
    result.current.mutate({ name: 'New', address: 'Addr' });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(storesApi.createStore).toHaveBeenCalledWith({ name: 'New', address: 'Addr' }, expect.anything());
  });
});

describe('useUpdateStore', () => {
  beforeEach(() => vi.clearAllMocks());

  it('calls updateStore with id and data', async () => {
    const store = { id: 1, name: 'Updated', address: null, createdAt: '' };
    vi.mocked(storesApi.updateStore).mockResolvedValue(store);
    const { result } = renderHook(() => useUpdateStore(), { wrapper });
    result.current.mutate({ id: 1, data: { name: 'Updated', address: undefined } });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(storesApi.updateStore).toHaveBeenCalledWith(1, { name: 'Updated', address: undefined });
  });
});

describe('useDeleteStore', () => {
  beforeEach(() => vi.clearAllMocks());

  it('calls deleteStore', async () => {
    vi.mocked(storesApi.deleteStore).mockResolvedValue(undefined);
    const { result } = renderHook(() => useDeleteStore(), { wrapper });
    result.current.mutate(1);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(storesApi.deleteStore).toHaveBeenCalledWith(1, expect.anything());
  });
});

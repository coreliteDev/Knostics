import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useProducts,
  useProduct,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
} from './useProducts';
import * as productsApi from '../api/products';

vi.mock('../api/products');

function wrapper({ children }: { children: React.ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useProducts', () => {
  beforeEach(() => vi.clearAllMocks());

  it('fetches products with filters', async () => {
    const data = { data: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } };
    vi.mocked(productsApi.listProducts).mockResolvedValue(data);
    const { result } = renderHook(() => useProducts({ page: 1, limit: 10 }), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(data);
    expect(productsApi.listProducts).toHaveBeenCalledWith({ page: 1, limit: 10 });
  });
});

describe('useProduct', () => {
  beforeEach(() => vi.clearAllMocks());

  it('does not fetch when id is 0', async () => {
    const { result } = renderHook(() => useProduct(0), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(productsApi.getProduct).not.toHaveBeenCalled();
  });

  it('fetches product when id is valid', async () => {
    const product = {
      id: 1,
      storeId: 1,
      name: 'P1',
      category: 'Produce',
      price: 1,
      quantity: 10,
      createdAt: '',
    };
    vi.mocked(productsApi.getProduct).mockResolvedValue(product);
    const { result } = renderHook(() => useProduct(1), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(product);
    expect(productsApi.getProduct).toHaveBeenCalledWith(1);
  });
});

describe('useCreateProduct', () => {
  beforeEach(() => vi.clearAllMocks());

  it('calls createProduct', async () => {
    const product = {
      id: 1,
      storeId: 1,
      name: 'New',
      category: 'Produce',
      price: 1,
      quantity: 0,
      createdAt: '',
    };
    vi.mocked(productsApi.createProduct).mockResolvedValue(product);
    const { result } = renderHook(() => useCreateProduct(), { wrapper });
    result.current.mutate({
      storeId: 1,
      name: 'New',
      category: 'Produce',
      price: 1,
      quantity: 0,
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(productsApi.createProduct).toHaveBeenCalledWith(
      { storeId: 1, name: 'New', category: 'Produce', price: 1, quantity: 0 },
      expect.anything()
    );
  });
});

describe('useUpdateProduct', () => {
  beforeEach(() => vi.clearAllMocks());

  it('calls updateProduct', async () => {
    const product = {
      id: 1,
      storeId: 1,
      name: 'Updated',
      category: 'Dairy',
      price: 2,
      quantity: 5,
      createdAt: '',
    };
    vi.mocked(productsApi.updateProduct).mockResolvedValue(product);
    const { result } = renderHook(() => useUpdateProduct(), { wrapper });
    result.current.mutate({
      id: 1,
      data: { name: 'Updated', category: 'Dairy', price: 2, quantity: 5 },
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(productsApi.updateProduct).toHaveBeenCalledWith(1, {
      name: 'Updated',
      category: 'Dairy',
      price: 2,
      quantity: 5,
    });
  });
});

describe('useDeleteProduct', () => {
  beforeEach(() => vi.clearAllMocks());

  it('calls deleteProduct', async () => {
    vi.mocked(productsApi.deleteProduct).mockResolvedValue(undefined);
    const { result } = renderHook(() => useDeleteProduct(), { wrapper });
    result.current.mutate(1);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(productsApi.deleteProduct).toHaveBeenCalledWith(1, expect.anything());
  });
});

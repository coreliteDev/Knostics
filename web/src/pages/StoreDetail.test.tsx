import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import StoreDetail from './StoreDetail';
import * as storesApi from '../api/stores';
import * as summaryApi from '../api/stores.summary';
import * as productsApi from '../api/products';

vi.mock('../api/stores');
vi.mock('../api/stores.summary');
vi.mock('../api/products');

const user = userEvent.setup();

function renderStoreDetail(id: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[`/stores/${id}`]}>
        <Routes>
          <Route path="/stores/:id" element={<StoreDetail />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('StoreDetail', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows invalid store ID for bad id', async () => {
    renderStoreDetail('bad');
    await screen.findByText(/Invalid store ID/);
  });

  it('shows loading', () => {
    vi.mocked(storesApi.getStore).mockImplementation(() => new Promise(() => {}));
    vi.mocked(summaryApi.getStoreSummary).mockResolvedValue({
      totalInventoryValue: 0,
      byCategory: [],
      lowStockCount: 0,
    });
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 100, total: 0, totalPages: 0 },
    });
    renderStoreDetail('1');
    expect(screen.getByText(/Loading/)).toBeInTheDocument();
  });

  it('shows non-Error error message', async () => {
    vi.mocked(storesApi.getStore).mockRejectedValue('string error');
    vi.mocked(summaryApi.getStoreSummary).mockResolvedValue({
      totalInventoryValue: 0,
      byCategory: [],
      lowStockCount: 0,
    });
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 100, total: 0, totalPages: 0 },
    });
    renderStoreDetail('1');
    await screen.findByText('Store not found');
  });

  it('shows error with retry', async () => {
    vi.mocked(storesApi.getStore).mockRejectedValue(new Error('Not found'));
    vi.mocked(summaryApi.getStoreSummary).mockResolvedValue({
      totalInventoryValue: 0,
      byCategory: [],
      lowStockCount: 0,
    });
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 100, total: 0, totalPages: 0 },
    });
    renderStoreDetail('1');
    await screen.findByText('Not found');
    expect(screen.getByRole('button', { name: /Retry/ })).toBeInTheDocument();
  });

  it('shows store and summary', async () => {
    vi.mocked(storesApi.getStore).mockResolvedValue({
      id: 1,
      name: 'Store X',
      address: '123 St',
      createdAt: '',
    });
    vi.mocked(summaryApi.getStoreSummary).mockResolvedValue({
      totalInventoryValue: 500,
      byCategory: [{ category: 'Produce', value: 200, count: 5 }],
      lowStockCount: 2,
    });
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [
        {
          id: 1,
          storeId: 1,
          name: 'Apple',
          category: 'Produce',
          price: 1,
          quantity: 5,
          createdAt: '',
        },
      ],
      pagination: { page: 1, limit: 100, total: 1, totalPages: 1 },
    });
    renderStoreDetail('1');
    await screen.findByText('Store X');
    expect(screen.getByText('123 St')).toBeInTheDocument();
    expect(screen.getByText(/Total inventory value/)).toBeInTheDocument();
    expect(screen.getByText('$500.00')).toBeInTheDocument();
    expect(screen.getByText(/Produce: \$200\.00 \(5 items\)/)).toBeInTheDocument();
    expect(screen.getByText(/Low stock/)).toBeInTheDocument();
  });

  it('edit flow: change name, save', async () => {
    vi.mocked(storesApi.getStore).mockResolvedValue({
      id: 1,
      name: 'Orig',
      address: 'Addr',
      createdAt: '',
    });
    vi.mocked(storesApi.updateStore).mockResolvedValue({
      id: 1,
      name: 'Updated',
      address: 'Addr',
      createdAt: '',
    });
    vi.mocked(summaryApi.getStoreSummary).mockResolvedValue({
      totalInventoryValue: 0,
      byCategory: [],
      lowStockCount: 0,
    });
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 100, total: 0, totalPages: 0 },
    });
    renderStoreDetail('1');
    await screen.findByText('Orig');
    await user.click(screen.getByRole('button', { name: /Edit store/ }));
    const nameInput = screen.getByPlaceholderText('Store name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Updated');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(storesApi.updateStore).toHaveBeenCalledWith(1, { name: 'Updated', address: 'Addr' });
  });

  it('update fail with non-Error shows generic message', async () => {
    vi.mocked(storesApi.getStore).mockResolvedValue({
      id: 1,
      name: 'X',
      address: '',
      createdAt: '',
    });
    vi.mocked(storesApi.updateStore).mockRejectedValue('string error');
    vi.mocked(summaryApi.getStoreSummary).mockResolvedValue({
      totalInventoryValue: 0,
      byCategory: [],
      lowStockCount: 0,
    });
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 100, total: 0, totalPages: 0 },
    });
    const spy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    renderStoreDetail('1');
    await screen.findByText('X');
    await user.click(screen.getByRole('button', { name: /Edit store/ }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await vi.waitFor(() => expect(spy).toHaveBeenCalledWith('Failed to update'));
    spy.mockRestore();
  });

  it('update fail shows alert', async () => {
    vi.mocked(storesApi.getStore).mockResolvedValue({
      id: 1,
      name: 'X',
      address: '',
      createdAt: '',
    });
    vi.mocked(storesApi.updateStore).mockRejectedValue(new Error('Update failed'));
    vi.mocked(summaryApi.getStoreSummary).mockResolvedValue({
      totalInventoryValue: 0,
      byCategory: [],
      lowStockCount: 0,
    });
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 100, total: 0, totalPages: 0 },
    });
    const spy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    renderStoreDetail('1');
    await screen.findByText('X');
    await user.click(screen.getByRole('button', { name: /Edit store/ }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await vi.waitFor(() => expect(spy).toHaveBeenCalledWith('Update failed'));
    spy.mockRestore();
  });

  it('no products in store', async () => {
    vi.mocked(storesApi.getStore).mockResolvedValue({
      id: 1,
      name: 'Empty',
      address: null,
      createdAt: '',
    });
    vi.mocked(summaryApi.getStoreSummary).mockResolvedValue({
      totalInventoryValue: 0,
      byCategory: [],
      lowStockCount: 0,
    });
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 100, total: 0, totalPages: 0 },
    });
    renderStoreDetail('1');
    await screen.findByText('Empty');
    expect(screen.getByText(/No products in this store/)).toBeInTheDocument();
  });

  it('summary with empty byCategory and no lowStock', async () => {
    vi.mocked(storesApi.getStore).mockResolvedValue({
      id: 1,
      name: 'S',
      address: null,
      createdAt: '',
    });
    vi.mocked(summaryApi.getStoreSummary).mockResolvedValue({
      totalInventoryValue: 0,
      byCategory: [],
      lowStockCount: 0,
    });
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 100, total: 0, totalPages: 0 },
    });
    renderStoreDetail('1');
    await screen.findByText('S');
    expect(screen.getByText(/Total inventory value/)).toBeInTheDocument();
  });
});

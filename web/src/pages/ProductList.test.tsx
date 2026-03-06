import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ProductList from './ProductList';
import * as productsApi from '../api/products';
import * as storesApi from '../api/stores';

vi.mock('../api/products');
vi.mock('../api/stores');

const user = userEvent.setup();

function renderProductList() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ProductList />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('ProductList', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows error with retry', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([]);
    vi.mocked(productsApi.listProducts).mockRejectedValue(new Error('Load failed'));
    renderProductList();
    await screen.findByText('Load failed');
    expect(screen.getByRole('button', { name: /Retry/ })).toBeInTheDocument();
  });

  it('shows non-Error error message', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([]);
    vi.mocked(productsApi.listProducts).mockRejectedValue('string err');
    renderProductList();
    await screen.findByText('Failed to load');
  });

  it('shows loading then product list', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([]);
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [
        {
          id: 1,
          storeId: 1,
          name: 'Apple',
          category: 'Produce',
          price: 1.5,
          quantity: 10,
          createdAt: '',
        },
      ],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
    renderProductList();
    await screen.findByText('Apple');
    expect(screen.getByRole('link', { name: /Apple/ })).toBeInTheDocument();
    expect(screen.getByText('$1.50')).toBeInTheDocument();
    expect(screen.getByText(/Qty: 10/)).toBeInTheDocument();
  });

  it('shows empty products message', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([]);
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    });
    renderProductList();
    await screen.findByText(/No products match your filters/);
  });

  it('Add product link goes to /products/new', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([]);
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    });
    renderProductList();
    await screen.findByText(/Add product/);
    expect(screen.getByRole('link', { name: /Add product/ })).toHaveAttribute('href', '/products/new');
  });

  it('filter by category triggers refetch', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([]);
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    });
    renderProductList();
    await screen.findByText(/No products match/);
    const categorySelect = screen.getAllByRole('combobox')[0];
    await user.selectOptions(categorySelect, 'Produce');
    expect(productsApi.listProducts).toHaveBeenCalledTimes(2);
  });

  it('pagination prev/next', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([]);
    vi.mocked(productsApi.listProducts).mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 10, total: 25, totalPages: 3 },
    });
    renderProductList();
    await screen.findByText(/Page 1 of 3/);
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(productsApi.listProducts).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 2 })
    );
  });
});

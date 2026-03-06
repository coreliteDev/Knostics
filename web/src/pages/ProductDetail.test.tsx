import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ProductDetail from './ProductDetail';
import * as storesApi from '../api/stores';
import * as productsApi from '../api/products';

vi.mock('../api/stores');
vi.mock('../api/products');

const user = userEvent.setup();

function renderProductDetail(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/products" element={<div>Products list</div>} />
          <Route path="/products/new" element={<ProductDetail />} />
          <Route path="/products/:id" element={<ProductDetail />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('ProductDetail with storeId query', () => {
  beforeEach(() => {
    vi.mocked(storesApi.listStores).mockResolvedValue([
      { id: 1, name: 'Store A', address: null, createdAt: '' },
      { id: 2, name: 'Store B', address: null, createdAt: '' },
    ]);
  });

  it('prefills store from ?storeId=2', async () => {
    renderProductDetail('/products/new?storeId=2');
    await screen.findByText('New Product');
    await screen.findByText('Store B');
    const storeSelect = screen.getAllByRole('combobox')[0];
    expect(storeSelect).toHaveValue('2');
  });
});

describe('ProductDetail', () => {
  beforeEach(() => vi.clearAllMocks());

  describe('New product', () => {
    beforeEach(() => {
      vi.mocked(storesApi.listStores).mockResolvedValue([
        { id: 1, name: 'Store A', address: null, createdAt: '' },
      ]);
    });

    it('renders new product form', async () => {
      renderProductDetail('/products/new');
      await screen.findByText('New Product');
      expect(screen.getAllByRole('combobox').length).toBeGreaterThanOrEqual(2);
      expect(screen.getByRole('textbox')).toBeInTheDocument();
      expect(screen.getAllByRole('spinbutton').length).toBe(2);
      expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    });

    it('validation: name required', async () => {
      renderProductDetail('/products/new');
      await screen.findByText('New Product');
      const form = screen.getByRole('button', { name: 'Save' }).closest('form')!;
      fireEvent.submit(form);
      expect(screen.getByText('Name is required')).toBeInTheDocument();
      expect(productsApi.createProduct).not.toHaveBeenCalled();
    });

    it('validation: store required', async () => {
      vi.mocked(storesApi.listStores).mockResolvedValue([]);
      renderProductDetail('/products/new');
      await screen.findByText('New Product');
      await user.type(screen.getByRole('textbox'), 'Prod');
      await user.type(screen.getAllByRole('spinbutton')[0], '1');
      await user.click(screen.getByRole('button', { name: 'Save' }));
      expect(screen.getByText('Store is required')).toBeInTheDocument();
    });

    it('validation: invalid price', async () => {
      renderProductDetail('/products/new');
      await screen.findByText('New Product');
      await user.type(screen.getByRole('textbox'), 'Prod');
      await user.clear(screen.getAllByRole('spinbutton')[0]);
      await user.type(screen.getAllByRole('spinbutton')[0], 'abc');
      fireEvent.submit(screen.getByRole('button', { name: 'Save' }).closest('form')!);
      expect(screen.getByText(/Price must be a non-negative number/)).toBeInTheDocument();
    });

    it('validation: invalid quantity', async () => {
      renderProductDetail('/products/new');
      await screen.findByText('New Product');
      await user.type(screen.getByRole('textbox'), 'Prod');
      await user.type(screen.getAllByRole('spinbutton')[0], '1');
      await user.clear(screen.getAllByRole('spinbutton')[1]);
      await user.type(screen.getAllByRole('spinbutton')[1], 'abc');
      fireEvent.submit(screen.getByRole('button', { name: 'Save' }).closest('form')!);
      expect(screen.getByText(/Quantity must be a non-negative integer/)).toBeInTheDocument();
    });

    it('create product success navigates', async () => {
      const createdProduct = {
        id: 42,
        storeId: 1,
        name: 'NewProd',
        category: 'Produce',
        price: 2.5,
        quantity: 10,
        createdAt: '',
      };
      vi.mocked(productsApi.createProduct).mockResolvedValue(createdProduct);
      vi.mocked(productsApi.getProduct).mockResolvedValue(createdProduct);
      renderProductDetail('/products/new');
      await screen.findByText('New Product');
      await user.type(screen.getByRole('textbox'), 'NewProd');
      await user.type(screen.getAllByRole('spinbutton')[0], '2.5');
      await user.type(screen.getAllByRole('spinbutton')[1], '10');
      await user.click(screen.getByRole('button', { name: 'Save' }));
      expect(productsApi.createProduct).toHaveBeenCalledWith(
        { storeId: 1, name: 'NewProd', category: 'Produce', price: 2.5, quantity: 10 },
        expect.anything()
      );
      await screen.findByText('Products list', { timeout: 3000 });
    });

    it('create fail shows formError', async () => {
      vi.mocked(productsApi.createProduct).mockRejectedValue(new Error('Create failed'));
      renderProductDetail('/products/new');
      await screen.findByText('New Product');
      await user.type(screen.getByRole('textbox'), 'X');
      await user.type(screen.getAllByRole('spinbutton')[0], '1');
      await user.click(screen.getByRole('button', { name: 'Save' }));
      await screen.findByText('Create failed');
    });

    it('create fail with non-Error shows generic message', async () => {
      vi.mocked(productsApi.createProduct).mockRejectedValue('string error');
      renderProductDetail('/products/new');
      await screen.findByText('New Product');
      await user.type(screen.getByRole('textbox'), 'X');
      await user.type(screen.getAllByRole('spinbutton')[0], '1');
      await user.click(screen.getByRole('button', { name: 'Save' }));
      await screen.findByText('Failed to save');
    });
  });

  describe('Edit product', () => {
    it('invalid id shows error', async () => {
      renderProductDetail('/products/0');
      await screen.findByText(/Invalid product ID/);
    });

    it('invalid id (NaN) shows error', async () => {
      renderProductDetail('/products/abc');
      await screen.findByText(/Invalid product ID/);
    });

    it('shows loading', () => {
      vi.mocked(storesApi.listStores).mockResolvedValue([]);
      vi.mocked(productsApi.getProduct).mockImplementation(() => new Promise(() => {}));
      renderProductDetail('/products/1');
      expect(screen.getByText(/Loading/)).toBeInTheDocument();
    });

    it('shows non-Error error message', async () => {
      vi.mocked(storesApi.listStores).mockResolvedValue([]);
      vi.mocked(productsApi.getProduct).mockRejectedValue('string error');
      renderProductDetail('/products/1');
      await screen.findByText('Product not found');
    });

    it('shows error with retry', async () => {
      vi.mocked(storesApi.listStores).mockResolvedValue([]);
      vi.mocked(productsApi.getProduct).mockRejectedValue(new Error('Not found'));
      renderProductDetail('/products/1');
      await screen.findByText('Not found');
      expect(screen.getByRole('button', { name: /Retry/ })).toBeInTheDocument();
    });

    it('edit form with product data', async () => {
      vi.mocked(storesApi.listStores).mockResolvedValue([]);
      vi.mocked(productsApi.getProduct).mockResolvedValue({
        id: 1,
        storeId: 1,
        name: 'Apple',
        category: 'Produce',
        price: 1.99,
        quantity: 20,
        createdAt: '',
      });
      renderProductDetail('/products/1');
      await screen.findByText('Edit Product');
      expect(screen.getByRole('textbox')).toHaveValue('Apple');
      expect(screen.getAllByRole('spinbutton')[0]).toHaveValue(1.99);
      expect(screen.getAllByRole('spinbutton')[1]).toHaveValue(20);
    });

    it('update product success', async () => {
      vi.mocked(storesApi.listStores).mockResolvedValue([]);
      vi.mocked(productsApi.getProduct).mockResolvedValue({
        id: 1,
        storeId: 1,
        name: 'Apple',
        category: 'Produce',
        price: 1,
        quantity: 5,
        createdAt: '',
      });
      vi.mocked(productsApi.updateProduct).mockResolvedValue({
        id: 1,
        storeId: 1,
        name: 'Updated Apple',
        category: 'Dairy',
        price: 2,
        quantity: 10,
        createdAt: '',
      });
      renderProductDetail('/products/1');
      await screen.findByText('Edit Product');
      const nameInput = screen.getByRole('textbox');
      await user.clear(nameInput);
      await user.type(nameInput, 'Updated Apple');
      const categorySelect = screen.getAllByRole('combobox')[0];
      await user.selectOptions(categorySelect, 'Dairy');
      const priceInput = screen.getAllByRole('spinbutton')[0];
      await user.clear(priceInput);
      await user.type(priceInput, '2');
      const qtyInput = screen.getAllByRole('spinbutton')[1];
      await user.clear(qtyInput);
      await user.type(qtyInput, '10');
      await user.click(screen.getByRole('button', { name: 'Save' }));
      expect(productsApi.updateProduct).toHaveBeenCalledWith(1, {
        name: 'Updated Apple',
        category: 'Dairy',
        price: 2,
        quantity: 10,
      });
      await screen.findByText('Products list', { timeout: 3000 });
    });

    it('delete product: confirm yes', async () => {
      vi.mocked(storesApi.listStores).mockResolvedValue([]);
      vi.mocked(productsApi.getProduct).mockResolvedValue({
        id: 1,
        storeId: 1,
        name: 'ToDelete',
        category: 'Produce',
        price: 1,
        quantity: 0,
        createdAt: '',
      });
      vi.mocked(productsApi.deleteProduct).mockResolvedValue(undefined);
      window.confirm = vi.fn(() => true);
      renderProductDetail('/products/1');
      await screen.findByText('Edit Product');
      await user.click(screen.getByRole('button', { name: 'Delete' }));
      expect(productsApi.deleteProduct).toHaveBeenCalledWith(1, expect.anything());
    });

    it('delete product: confirm no does nothing', async () => {
      vi.mocked(storesApi.listStores).mockResolvedValue([]);
      vi.mocked(productsApi.getProduct).mockResolvedValue({
        id: 1,
        storeId: 1,
        name: 'Keep',
        category: 'Produce',
        price: 1,
        quantity: 0,
        createdAt: '',
      });
      window.confirm = vi.fn(() => false);
      renderProductDetail('/products/1');
      await screen.findByText('Edit Product');
      await user.click(screen.getByRole('button', { name: 'Delete' }));
      expect(productsApi.deleteProduct).not.toHaveBeenCalled();
    });

    it('delete fail with non-Error shows generic message', async () => {
      vi.mocked(storesApi.listStores).mockResolvedValue([]);
      vi.mocked(productsApi.getProduct).mockResolvedValue({
        id: 1,
        storeId: 1,
        name: 'X',
        category: 'Produce',
        price: 1,
        quantity: 0,
        createdAt: '',
      });
      vi.mocked(productsApi.deleteProduct).mockRejectedValue('string error');
      window.confirm = vi.fn(() => true);
      const spy = vi.spyOn(window, 'alert').mockImplementation(() => {});
      renderProductDetail('/products/1');
      await screen.findByText('Edit Product');
      await user.click(screen.getByRole('button', { name: 'Delete' }));
      await vi.waitFor(() => expect(spy).toHaveBeenCalledWith('Failed to delete'));
      spy.mockRestore();
    });

    it('delete fail shows alert', async () => {
      vi.mocked(storesApi.listStores).mockResolvedValue([]);
      vi.mocked(productsApi.getProduct).mockResolvedValue({
        id: 1,
        storeId: 1,
        name: 'X',
        category: 'Produce',
        price: 1,
        quantity: 0,
        createdAt: '',
      });
      vi.mocked(productsApi.deleteProduct).mockRejectedValue(new Error('Delete failed'));
      window.confirm = vi.fn(() => true);
      const spy = vi.spyOn(window, 'alert').mockImplementation(() => {});
      renderProductDetail('/products/1');
      await screen.findByText('Edit Product');
      await user.click(screen.getByRole('button', { name: 'Delete' }));
      await vi.waitFor(() => expect(spy).toHaveBeenCalledWith('Delete failed'));
      spy.mockRestore();
    });
  });
});

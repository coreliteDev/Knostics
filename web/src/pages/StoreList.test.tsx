import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import StoreList from './StoreList';
import * as storesApi from '../api/stores';

vi.mock('../api/stores');

const user = userEvent.setup();

function renderStoreList() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <StoreList />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('StoreList', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows loading state', () => {
    vi.mocked(storesApi.listStores).mockImplementation(() => new Promise(() => {}));
    renderStoreList();
    expect(screen.getByText(/Loading/)).toBeInTheDocument();
  });

  it('shows error with retry button', async () => {
    vi.mocked(storesApi.listStores).mockRejectedValue(new Error('Network error'));
    renderStoreList();
    await screen.findByText('Network error');
    expect(screen.getByRole('button', { name: /Retry/ })).toBeInTheDocument();
  });

  it('shows non-Error error message', async () => {
    vi.mocked(storesApi.listStores).mockRejectedValue('string error');
    renderStoreList();
    await screen.findByText('Failed to load stores');
  });

  it('shows empty state when no stores', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([]);
    renderStoreList();
    await screen.findByText(/No stores yet/);
  });

  it('shows store list with links', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([
      { id: 1, name: 'Store A', address: '123 Main', createdAt: '' },
    ]);
    renderStoreList();
    await screen.findByText('Store A');
    expect(screen.getByText('— 123 Main')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Store A/ })).toHaveAttribute('href', '/stores/1');
  });

  it('shows store without address', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([
      { id: 2, name: 'Store B', address: null, createdAt: '' },
    ]);
    renderStoreList();
    await screen.findByText('Store B');
  });

  it('add store flow: open form, save, close', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([]);
    vi.mocked(storesApi.createStore).mockResolvedValue({
      id: 1,
      name: 'New Store',
      address: 'Addr',
      createdAt: '',
    });
    renderStoreList();
    await screen.findByText(/No stores yet/);
    await user.click(screen.getByRole('button', { name: /Add store/ }));
    expect(screen.getByPlaceholderText('Store name')).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText('Store name'), 'New Store');
    await user.type(screen.getByPlaceholderText('Address'), 'Addr');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(storesApi.createStore).toHaveBeenCalledWith({ name: 'New Store', address: 'Addr' }, expect.anything());
  });

  it('add store: cancel hides form', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([]);
    renderStoreList();
    await screen.findByText(/No stores yet/);
    await user.click(screen.getByRole('button', { name: /Add store/ }));
    expect(screen.getByPlaceholderText('Store name')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByPlaceholderText('Store name')).not.toBeInTheDocument();
  });

  it('add store: empty name does not submit', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([]);
    renderStoreList();
    await screen.findByText(/No stores yet/);
    await user.click(screen.getByRole('button', { name: /Add store/ }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(storesApi.createStore).not.toHaveBeenCalled();
  });

it('add store: create fails shows alert', async () => {
      vi.mocked(storesApi.listStores).mockResolvedValue([]);
      vi.mocked(storesApi.createStore).mockRejectedValue(new Error('Create failed'));
      const spy = vi.spyOn(window, 'alert').mockImplementation(() => {});
      renderStoreList();
      await screen.findByText(/No stores yet/);
      await user.click(screen.getByRole('button', { name: /Add store/ }));
      await user.type(screen.getByPlaceholderText('Store name'), 'X');
      await user.click(screen.getByRole('button', { name: 'Save' }));
      await vi.waitFor(() => expect(spy).toHaveBeenCalledWith('Create failed'));
      spy.mockRestore();
    });

  it('add store: create fails with non-Error shows generic message', async () => {
    vi.mocked(storesApi.listStores).mockResolvedValue([]);
    vi.mocked(storesApi.createStore).mockRejectedValue('string error');
    const spy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    renderStoreList();
    await screen.findByText(/No stores yet/);
    await user.click(screen.getByRole('button', { name: /Add store/ }));
    await user.type(screen.getByPlaceholderText('Store name'), 'X');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await vi.waitFor(() => expect(spy).toHaveBeenCalledWith('Failed to create store'));
    spy.mockRestore();
  });
});

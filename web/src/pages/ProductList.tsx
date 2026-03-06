import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStores } from '../hooks/useStores';
import { useProducts } from '../hooks/useProducts';

const CATEGORIES = ['Produce', 'Dairy', 'Bakery'];

export default function ProductList() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    inStock: '',
    storeId: '',
  });

  const { data: stores } = useStores();
  const { data, isLoading, error, refetch } = useProducts({
    page,
    limit: 10,
    category: filters.category || undefined,
    minPrice: filters.minPrice ? parseFloat(filters.minPrice) : undefined,
    maxPrice: filters.maxPrice ? parseFloat(filters.maxPrice) : undefined,
    inStock: filters.inStock === 'true' ? true : filters.inStock === 'false' ? false : undefined,
    storeId: filters.storeId ? parseInt(filters.storeId, 10) : undefined,
  });

  if (error)
    return (
      <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
        <p>{error instanceof Error ? error.message : 'Failed to load'}</p>
        <button onClick={() => refetch()} className="mt-3 rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600 transition-colors">
          Retry
        </button>
      </div>
    );

  const filterInputClass =
    'rounded-lg border border-zinc-600 bg-zinc-800 px-2 py-1.5 text-zinc-100 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 outline-none transition-all';

  return (
    <div>
      <h1 className="mt-0 text-2xl font-bold text-zinc-100 mb-2">Products</h1>
      <Link
        to="/products/new"
        className="mb-6 inline-block text-blue-400 hover:text-blue-300 transition-colors"
      >
        + Add product
      </Link>

      <div className="mb-8 p-4 rounded-xl border border-zinc-700 bg-zinc-900/50 flex flex-wrap gap-4 items-end">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Category</label>
          <select value={filters.category} onChange={(e) => { setFilters((f) => ({ ...f, category: e.target.value })); setPage(1); }} className={filterInputClass}>
            <option value="">All</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Min price</label>
          <input type="number" min={0} step={0.01} placeholder="0" value={filters.minPrice}
            onChange={(e) => { setFilters((f) => ({ ...f, minPrice: e.target.value })); setPage(1); }}
            className={`w-24 ${filterInputClass}`} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Max price</label>
          <input type="number" min={0} step={0.01} placeholder="Any" value={filters.maxPrice}
            onChange={(e) => { setFilters((f) => ({ ...f, maxPrice: e.target.value })); setPage(1); }}
            className={`w-24 ${filterInputClass}`} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">In stock</label>
          <select value={filters.inStock} onChange={(e) => { setFilters((f) => ({ ...f, inStock: e.target.value })); setPage(1); }} className={filterInputClass}>
            <option value="">Any</option>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Store</label>
          <select value={filters.storeId} onChange={(e) => { setFilters((f) => ({ ...f, storeId: e.target.value })); setPage(1); }} className={`min-w-[120px] ${filterInputClass}`}>
            <option value="">All</option>
            {stores?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>

      {isLoading ? (
        <p className="py-12 text-zinc-500 text-center">Loading…</p>
      ) : data ? (
        <>
          {data.data.length === 0 ? (
            <p className="text-zinc-500 py-8 rounded-lg bg-zinc-900/40 border border-zinc-800 text-center">No products match your filters.</p>
          ) : (
            <ul className="flex flex-col gap-3 list-none p-0 m-0">
              {data.data.map((p) => (
                <li key={p.id}>
                  <Link to={`/products/${p.id}`} className="block rounded-xl border border-zinc-700 bg-zinc-900/50 p-4 no-underline text-inherit hover:border-zinc-600 hover:bg-zinc-800/60 transition-all">
                    <strong className="text-zinc-100">{p.name}</strong>
                    <span className="ml-2 text-zinc-500">{p.category}</span>
                    <span className="ml-2 text-zinc-300">${p.price.toFixed(2)}</span>
                    <span className="ml-2 text-zinc-500">Qty: {p.quantity}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {data.pagination.totalPages > 1 && (
            <div className="mt-6 flex gap-3 items-center justify-center">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-zinc-600 bg-zinc-800 px-4 py-2 text-sm font-medium disabled:opacity-50 hover:bg-zinc-700 transition-colors">
                Prev
              </button>
              <span className="text-zinc-500 text-sm">
                Page {page} of {data.pagination.totalPages} ({data.pagination.total} total)
              </span>
              <button disabled={page >= data.pagination.totalPages} onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-zinc-600 bg-zinc-800 px-4 py-2 text-sm font-medium disabled:opacity-50 hover:bg-zinc-700 transition-colors">
                Next
              </button>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}

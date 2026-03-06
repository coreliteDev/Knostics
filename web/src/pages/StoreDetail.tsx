import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useStore, useUpdateStore } from '../hooks/useStores';
import { useStoreSummary } from '../hooks/useStoreSummary';
import { useProducts } from '../hooks/useProducts';

export default function StoreDetail() {
  const { id } = useParams();
  const storeId = id ? parseInt(id, 10) : 0;
  const { data: store, isLoading, error, refetch } = useStore(storeId);
  const { data: summary } = useStoreSummary(storeId);
  const { data: productsData } = useProducts({ storeId, limit: 100 });
  const updateStore = useUpdateStore();
  const [editingStore, setEditingStore] = useState(false);
  const [storeForm, setStoreForm] = useState({ name: '', address: '' });

  useEffect(() => {
    if (store) setStoreForm({ name: store.name, address: store.address || '' });
  }, [store]);

  const handleSaveStore = async () => {
    if (!storeId || !store) return;
    try {
      await updateStore.mutateAsync({ id: storeId, data: { name: storeForm.name, address: storeForm.address || undefined } });
      setEditingStore(false);
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to update');
    }
  };

  if (!storeId || isNaN(storeId))
    return (
      <div className="rounded border border-red-500/50 bg-red-500/10 p-4 text-red-400">Invalid store ID</div>
    );
  if (isLoading) return <p className="py-8 text-zinc-500">Loading…</p>;
  if (error || !store)
    return (
      <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
        {error instanceof Error ? error.message : 'Store not found'}
        <button onClick={() => refetch()} className="ml-3 rounded-lg bg-red-500 px-3 py-1.5 text-white text-sm hover:bg-red-600 transition-colors">
          Retry
        </button>
      </div>
    );

  const inputClass =
    'rounded-lg border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 outline-none transition-all';
  const btnPrimary = 'rounded-lg bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-500 disabled:opacity-50 transition-colors';
  const btnSecondary = 'rounded-lg border border-zinc-600 px-4 py-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-colors';

  return (
    <div>
      <Link to="/" className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 mb-6 transition-colors">
        ← Back to stores
      </Link>
      {editingStore ? (
        <div className="mb-8 flex gap-3 flex-wrap p-4 rounded-xl border border-zinc-700 bg-zinc-900/60">
          <input
            value={storeForm.name}
            onChange={(e) => setStoreForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Store name"
            className={inputClass}
          />
          <input
            value={storeForm.address}
            onChange={(e) => setStoreForm((f) => ({ ...f, address: e.target.value }))}
            placeholder="Address"
            className={`w-48 ${inputClass}`}
          />
          <button onClick={handleSaveStore} disabled={updateStore.isPending} className={btnPrimary}>
            Save
          </button>
          <button onClick={() => setEditingStore(false)} className={btnSecondary}>
            Cancel
          </button>
        </div>
      ) : (
        <>
          <h1 className="mt-0 text-2xl font-bold text-zinc-100">{store.name}</h1>
          {store.address && <p className="text-zinc-500 mt-1">{store.address}</p>}
          <button
            onClick={() => setEditingStore(true)}
            className="mt-3 rounded-lg border border-zinc-600 px-3 py-1.5 text-sm text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300 transition-colors"
          >
            Edit store
          </button>
        </>
      )}

      {summary && (
        <section className="mb-8 mt-10 rounded-xl border border-zinc-700 bg-zinc-900/50 p-5">
          <h2 className="text-lg font-semibold text-zinc-100 mb-3">Summary</h2>
          <p className="text-zinc-400">
            Total inventory value: <strong className="text-zinc-100">${summary.totalInventoryValue.toFixed(2)}</strong>
          </p>
          {summary.byCategory.length > 0 && (
            <ul className="mt-3 list-none p-0 space-y-1">
              {summary.byCategory.map((c) => (
                <li key={c.category} className="text-zinc-500">
                  {c.category}: ${c.value.toFixed(2)} ({c.count} items)
                </li>
              ))}
            </ul>
          )}
          {summary.lowStockCount > 0 && (
            <p className="mt-3 text-amber-400 text-sm">⚠ Low stock (&lt;10): {summary.lowStockCount} products</p>
          )}
        </section>
      )}

      <section>
        <h2 className="text-lg font-semibold text-zinc-100 mb-3">Products</h2>
        <Link
          to={`/products/new?storeId=${storeId}`}
          className="inline-block mb-4 text-blue-400 hover:text-blue-300 transition-colors"
        >
          + Add product to this store
        </Link>
        {!productsData?.data?.length ? (
          <p className="mt-2 text-zinc-500 py-6 rounded-lg bg-zinc-900/40 border border-zinc-800 text-center">
            No products in this store.
          </p>
        ) : (
          <div className="rounded-xl border border-zinc-700 overflow-hidden">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-zinc-900/80 border-b border-zinc-700 text-left text-sm">
                  <th className="py-3 px-4 font-medium text-zinc-300">Product</th>
                  <th className="py-3 px-4 font-medium text-zinc-500">Category</th>
                  <th className="py-3 px-4 font-medium text-zinc-500">Price</th>
                  <th className="py-3 px-4 font-medium text-zinc-500">Qty</th>
                </tr>
              </thead>
              <tbody>
                {productsData.data.map((p, i) => (
                  <tr
                    key={p.id}
                    className={`border-b border-zinc-800 hover:bg-zinc-800/50 transition-colors ${
                      i === productsData.data.length - 1 ? 'border-b-0' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <Link to={`/products/${p.id}`} className="text-blue-400 hover:text-blue-300 transition-colors">
                        {p.name}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-zinc-500">{p.category}</td>
                    <td className="py-3 px-4 text-zinc-300">${p.price.toFixed(2)}</td>
                    <td className="py-3 px-4 text-zinc-300">{p.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

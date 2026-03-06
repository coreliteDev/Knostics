import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStores, useCreateStore } from '../hooks/useStores';

export default function StoreList() {
  const { data: stores, isLoading, error, refetch } = useStores();
  const createStore = useCreateStore();
  const [showAdd, setShowAdd] = useState(false);
  const [addName, setAddName] = useState('');
  const [addAddress, setAddAddress] = useState('');

  const handleAddStore = async () => {
    if (!addName.trim()) return;
    try {
      await createStore.mutateAsync({ name: addName.trim(), address: addAddress.trim() || undefined });
      setShowAdd(false);
      setAddName('');
      setAddAddress('');
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to create store');
    }
  };

  if (isLoading) return <p className="py-8 text-zinc-500">Loading…</p>;
  if (error)
    return (
      <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
        <p>{error instanceof Error ? error.message : 'Failed to load stores'}</p>
        <button onClick={() => refetch()} className="mt-3 rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600 transition-colors">
          Retry
        </button>
      </div>
    );

  return (
    <div>
      <h1 className="mt-0 text-2xl font-bold text-zinc-100 mb-2">Stores</h1>
      <div className="mb-8">
        {showAdd ? (
          <div className="flex gap-3 flex-wrap items-center p-4 rounded-xl border border-zinc-700 bg-zinc-900/60">
            <input
              value={addName}
              onChange={(e) => setAddName(e.target.value)}
              placeholder="Store name"
              className="rounded-lg border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 outline-none transition-all"
            />
            <input
              value={addAddress}
              onChange={(e) => setAddAddress(e.target.value)}
              placeholder="Address"
              className="w-48 rounded-lg border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 outline-none transition-all"
            />
            <button
              onClick={handleAddStore}
              disabled={createStore.isPending}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-500 disabled:opacity-50 transition-colors"
            >
              Save
            </button>
            <button
              onClick={() => setShowAdd(false)}
              className="rounded-lg border border-zinc-600 px-4 py-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAdd(true)}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-500 transition-colors"
          >
            + Add store
          </button>
        )}
      </div>
      {!stores || stores.length === 0 ? (
        <p className="text-zinc-500 py-6 rounded-lg bg-zinc-900/40 border border-zinc-800 text-center">No stores yet. Seed data should load on startup.</p>
      ) : (
        <ul className="flex flex-col gap-3 list-none p-0 m-0">
          {stores.map((s) => (
            <li key={s.id}>
              <Link
                to={`/stores/${s.id}`}
                className="block rounded-xl border border-zinc-700 bg-zinc-900/50 p-4 no-underline text-inherit hover:border-zinc-600 hover:bg-zinc-800/60 transition-all"
              >
                <strong className="text-zinc-100">{s.name}</strong>
                {s.address && <span className="ml-2 text-zinc-500">— {s.address}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useStores } from '../hooks/useStores';
import { useProduct, useCreateProduct, useUpdateProduct, useDeleteProduct } from '../hooks/useProducts';

const CATEGORIES = ['Produce', 'Dairy', 'Bakery'];

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const storeIdFromQuery = searchParams.get('storeId');
  const isNew = id === 'new' || !id;
  const productId = !isNew && id ? parseInt(id, 10) : 0;

  const { data: stores } = useStores();
  const { data: product, isLoading, error, refetch } = useProduct(isNew ? undefined : productId);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [form, setForm] = useState({
    storeId: storeIdFromQuery ? parseInt(storeIdFromQuery, 10) : stores?.[0]?.id ?? 0,
    name: '',
    category: 'Produce',
    price: '',
    quantity: '0',
  });
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setForm({
        storeId: product.storeId,
        name: product.name,
        category: product.category,
        price: String(product.price),
        quantity: String(product.quantity),
      });
    } else if (isNew && stores?.length && !storeIdFromQuery) {
      setForm((f) => ({ ...f, storeId: stores[0].id }));
    }
  }, [product, isNew, stores, storeIdFromQuery]);

  const validate = () => {
    if (!form.name.trim()) return 'Name is required';
    if (!form.storeId) return 'Store is required';
    const price = parseFloat(form.price);
    if (isNaN(price) || price < 0) return 'Price must be a non-negative number';
    const qty = parseInt(form.quantity, 10);
    if (isNaN(qty) || qty < 0) return 'Quantity must be a non-negative integer';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const err = validate();
    if (err) {
      setFormError(err);
      return;
    }
    try {
      if (isNew) {
        await createProduct.mutateAsync({
          storeId: form.storeId,
          name: form.name.trim(),
          category: form.category,
          price: parseFloat(form.price),
          quantity: parseInt(form.quantity, 10),
        });
        navigate('/products');
      } else {
        await updateProduct.mutateAsync({
          id: productId,
          data: {
            name: form.name.trim(),
            category: form.category,
            price: parseFloat(form.price),
            quantity: parseInt(form.quantity, 10),
          },
        });
        navigate('/products');
      }
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Failed to save');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteProduct.mutateAsync(productId);
      navigate('/products');
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  if (!isNew && (isNaN(productId) || productId <= 0))
    return (
      <div className="rounded border border-red-500/50 bg-red-500/10 p-4 text-red-400">Invalid product ID</div>
    );

  if (!isNew && isLoading) return <p className="py-8 text-zinc-500">Loading…</p>;
  if (!isNew && (error || (!product && !isLoading)))
    return (
      <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
        {error instanceof Error ? error.message : 'Product not found'}
        <button onClick={() => refetch()} className="ml-3 rounded-lg bg-red-500 px-3 py-1.5 text-white text-sm hover:bg-red-600 transition-colors">
          Retry
        </button>
      </div>
    );

  const inputClass =
    'w-full rounded-lg border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 outline-none transition-all';

  return (
    <div>
      <Link to="/products" className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 mb-6 transition-colors">
        ← Back to products
      </Link>
      <h1 className="mt-0 text-2xl font-bold text-zinc-100 mb-6">{isNew ? 'New Product' : 'Edit Product'}</h1>

      <form onSubmit={handleSubmit} className="max-w-md">
        {formError && (
          <div className="mb-6 p-4 rounded-lg border border-red-500/50 bg-red-500/10 text-red-400 text-sm">
            {formError}
          </div>
        )}
        {isNew && (
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium text-zinc-500">Store</label>
            <select value={form.storeId} onChange={(e) => setForm((f) => ({ ...f, storeId: parseInt(e.target.value, 10) }))} className={inputClass}>
              {stores?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        )}
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-zinc-500">Name</label>
          <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className={inputClass} />
        </div>
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-zinc-500">Category</label>
          <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className={inputClass}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-zinc-500">Price</label>
          <input type="number" step={0.01} min={0} value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} required className={inputClass} />
        </div>
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-zinc-500">Quantity</label>
          <input type="number" min={0} value={form.quantity} onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))} required className={inputClass} />
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={createProduct.isPending || updateProduct.isPending}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-500 disabled:opacity-50 transition-colors">
            {createProduct.isPending || updateProduct.isPending ? 'Saving…' : 'Save'}
          </button>
          {!isNew && (
            <button type="button" onClick={handleDelete}
              className="rounded-lg border border-red-500 px-4 py-2 text-red-400 hover:bg-red-500/10 transition-colors">
              Delete
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

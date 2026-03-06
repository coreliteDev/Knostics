import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from './products';

const globalAny: any = global;

describe('products API helpers', () => {
  beforeEach(() => {
    globalAny.fetch = vi.fn();
  });

  it('listProducts builds query string for all filters', async () => {
    const responseBody = {
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    };
    globalAny.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: vi.fn().mockResolvedValue(responseBody),
    });

    const result = await listProducts({
      page: 2,
      limit: 5,
      storeId: 1,
      category: 'Produce',
      minPrice: 1,
      maxPrice: 10,
      inStock: true,
    });

    expect(result).toEqual(responseBody);
    const url = (globalAny.fetch as any).mock.calls[0][0] as string;
    expect(url).toContain('/api/products?');
    expect(url).toContain('page=2');
    expect(url).toContain('limit=5');
    expect(url).toContain('storeId=1');
    expect(url).toContain('category=Produce');
    expect(url).toContain('minPrice=1');
    expect(url).toContain('maxPrice=10');
    expect(url).toContain('inStock=true');
  });

  it('getProduct throws with API error message when present', async () => {
    globalAny.fetch.mockResolvedValue({
      ok: false,
      status: 404,
      json: vi.fn().mockResolvedValue({ error: 'Not found' }),
    });

    await expect(getProduct(1)).rejects.toThrow('Not found');
  });

  it('deleteProduct handles 204 responses', async () => {
    globalAny.fetch.mockResolvedValue({
      ok: true,
      status: 204,
      json: vi.fn(),
    });

    await expect(deleteProduct(1)).resolves.toBeUndefined();
  });

  it('createProduct falls back to HTTP status when json has no error', async () => {
    globalAny.fetch.mockResolvedValue({
      ok: false,
      status: 400,
      json: vi.fn().mockResolvedValue({}),
    });

    await expect(
      createProduct({
        storeId: 1,
        name: 'A',
        category: 'Produce',
        price: 1,
        quantity: 1,
      }),
    ).rejects.toThrow('HTTP 400');
  });

  it('updateProduct wraps json failures into generic HTTP error', async () => {
    globalAny.fetch.mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockRejectedValue(new Error('boom')),
    });

    await expect(
      updateProduct(1, { name: 'X', price: 2 }),
    ).rejects.toThrow('HTTP 500');
  });
});


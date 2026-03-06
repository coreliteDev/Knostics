import { and, eq, gte, lte, sql, SQL } from 'drizzle-orm';
import { db } from '../db/index.js';
import { products, type NewProduct } from '../db/schema.js';

export interface ProductFilters {
  storeId?: number;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}

export async function findMany(filters: ProductFilters, page: number, limit: number) {
  const conditions: SQL[] = [];

  if (filters.storeId != null) {
    conditions.push(eq(products.storeId, filters.storeId));
  }
  if (filters.category) {
    conditions.push(eq(products.category, filters.category));
  }
  if (filters.minPrice != null) {
    conditions.push(gte(products.price, filters.minPrice));
  }
  if (filters.maxPrice != null) {
    conditions.push(lte(products.price, filters.maxPrice));
  }
  if (filters.inStock === true) {
    conditions.push(sql`${products.quantity} > 0`);
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [items, countResult] = await Promise.all([
    db
      .select()
      .from(products)
      .where(where)
      .orderBy(products.name)
      .limit(limit)
      .offset((page - 1) * limit),
    db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(where),
  ]);

  const total = Number(countResult[0]?.count ?? 0);

  return {
    data: items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function findById(id: number) {
  const [row] = await db.select().from(products).where(eq(products.id, id));
  return row ?? null;
}

export async function create(data: NewProduct) {
  const [row] = await db.insert(products).values(data).returning();
  return row!;
}

export async function update(id: number, data: Partial<NewProduct>) {
  const [row] = await db.update(products).set(data).where(eq(products.id, id)).returning();
  return row ?? null;
}

export async function remove(id: number) {
  const result = await db.delete(products).where(eq(products.id, id));
  return (result as { changes: number }).changes > 0;
}

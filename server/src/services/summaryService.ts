import { eq, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { products, stores } from '../db/schema.js';

const LOW_STOCK_THRESHOLD = 10;

export interface StoreSummary {
  totalInventoryValue: number;
  byCategory: Array<{ category: string; value: number; count: number }>;
  lowStockCount: number;
}

export async function getStoreSummary(storeId: number): Promise<StoreSummary | null> {
  const [storeExists] = await db.select().from(stores).where(eq(stores.id, storeId));
  if (!storeExists) return null;

  const productsInStore = await db
    .select({
      category: products.category,
      price: products.price,
      quantity: products.quantity,
      value: sql<number>`${products.price} * ${products.quantity}`,
    })
    .from(products)
    .where(eq(products.storeId, storeId));

  const totalInventoryValue = productsInStore.reduce((sum, p) => sum + Number(p.value), 0);

  const byCategoryMap = new Map<string, { value: number; count: number }>();
  let lowStockCount = 0;

  for (const p of productsInStore) {
    const cat = p.category;
    const existing = byCategoryMap.get(cat) ?? { value: 0, count: 0 };
    existing.value += Number(p.value);
    existing.count += 1;
    byCategoryMap.set(cat, existing);
    if (p.quantity < LOW_STOCK_THRESHOLD) lowStockCount++;
  }

  const byCategory = Array.from(byCategoryMap.entries()).map(([category, { value, count }]) => ({
    category,
    value: Math.round(value * 100) / 100,
    count,
  }));

  return {
    totalInventoryValue: Math.round(totalInventoryValue * 100) / 100,
    byCategory,
    lowStockCount,
  };
}

import { db } from './db/index.js';
import { stores, products } from './db/schema.js';

export async function runSeed() {
  const existing = await db.select().from(stores).limit(1);
  if (existing.length > 0) return;

  const inserted = await db
    .insert(stores)
    .values([
      { name: 'Downtown Market', address: '123 Main St' },
      { name: 'Westside Grocery', address: '456 Oak Ave' },
      { name: 'East Gate Store', address: '789 Elm Blvd' },
    ])
    .returning();

  const s1 = inserted[0]!;
  const s2 = inserted[1]!;
  const s3 = inserted[2]!;

  await db.insert(products).values([
    { storeId: s1.id, name: 'Organic Apples', category: 'Produce', price: 2.99, quantity: 50 },
    { storeId: s1.id, name: 'Whole Milk', category: 'Dairy', price: 3.49, quantity: 30 },
    { storeId: s1.id, name: 'Sourdough Bread', category: 'Bakery', price: 4.25, quantity: 20 },
    { storeId: s1.id, name: 'Greek Yogurt', category: 'Dairy', price: 5.99, quantity: 15 },
    { storeId: s1.id, name: 'Bananas', category: 'Produce', price: 0.69, quantity: 100 },
    { storeId: s2.id, name: 'Cheddar Cheese', category: 'Dairy', price: 6.49, quantity: 25 },
    { storeId: s2.id, name: 'Croissant', category: 'Bakery', price: 3.75, quantity: 40 },
    { storeId: s2.id, name: 'Carrots', category: 'Produce', price: 1.49, quantity: 60 },
    { storeId: s3.id, name: 'Chocolate Chip Cookies', category: 'Bakery', price: 4.99, quantity: 30 },
    { storeId: s3.id, name: 'Almond Milk', category: 'Dairy', price: 4.29, quantity: 25 },
  ]);

  console.log('Seed data loaded.');
}

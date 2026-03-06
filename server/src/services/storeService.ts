import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { stores } from '../db/schema.js';

export async function findAll() {
  return db.select().from(stores).orderBy(stores.name);
}

export async function findById(id: number) {
  const [row] = await db.select().from(stores).where(eq(stores.id, id));
  return row ?? null;
}

export async function create(data: { name: string; address?: string | null }) {
  const [row] = await db.insert(stores).values({ name: data.name, address: data.address ?? null }).returning();
  return row!;
}

export async function update(id: number, data: { name?: string; address?: string | null }) {
  const set: Record<string, unknown> = {};
  if (data.name !== undefined) set.name = data.name;
  if (data.address !== undefined) set.address = data.address ?? null;
  const [row] = await db.update(stores).set(set).where(eq(stores.id, id)).returning();
  return row ?? null;
}

export async function remove(id: number) {
  const result = await db.delete(stores).where(eq(stores.id, id));
  return (result as { changes: number }).changes > 0;
}


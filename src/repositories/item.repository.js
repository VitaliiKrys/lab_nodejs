import { eq } from 'drizzle-orm';
import { items } from '../db/schema.js';

// GET ALL
export async function findAll(app) {
  return await app.db.select().from(items);
}

// GET BY ID
export async function findById(app, id) {
  const result = await app.db
    .select()
    .from(items)
    .where(eq(items.id, Number(id)));

  return result[0] || null;
}

// CREATE
export async function create(app, payload, redis) {
  const result = await app.db.insert(items).values(payload);

  if (redis) {
    const keys = await redis.keys('items:v2:*');
    if (keys.length) await redis.del(keys);
  }

  return {
    id: result[0]?.insertId ?? null,
    ...payload,
  };
}

// UPDATE
export async function update(app, id, payload, redis) {
  await app.db
    .update(items)
    .set(payload)
    .where(eq(items.id, Number(id)));

  if (redis) {
    const keys = await redis.keys('items:v2:*');
    if (keys.length) await redis.del(keys);
  }

  return {
    id: Number(id),
    ...payload,
  };
}

// DELETE
export async function remove(app, id, redis) {
  const result = await app.db.delete(items).where(eq(items.id, Number(id)));

  if (redis) {
    const keys = await redis.keys('items:v2:*');
    if (keys.length) await redis.del(keys);
  }

  return result[0]?.affectedRows > 0;
}

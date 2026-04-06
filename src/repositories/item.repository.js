import fs from 'fs/promises';
import path from 'path';
import { itemModel } from '../models/item.model.js';

const DIR = path.join('data', 'items');

function getPath(id, tmp = false) {
  return path.join(DIR, `${id}${tmp ? '.tmp' : ''}.json`);
}

//  ATOMIC WRITE
async function atomicWrite(id, data) {
  const tmpPath = getPath(id, true);
  const finalPath = getPath(id);

  try {
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2));
    await fs.rename(tmpPath, finalPath);
  } catch (err) {
    try {
      await fs.unlink(tmpPath);
    } catch {}
    throw err;
  }
}

//  FIND ALL
export async function findAll() {
  await fs.mkdir(DIR, { recursive: true });

  const files = await fs.readdir(DIR);

  const items = await Promise.all(
    files
      .filter((f) => f.endsWith('.json') && !f.endsWith('.tmp.json'))
      .map(async (file) => {
        const data = await fs.readFile(path.join(DIR, file), 'utf-8');
        return JSON.parse(data);
      }),
  );

  return items;
}

//  FIND BY ID
export async function findById(id) {
  try {
    const data = await fs.readFile(getPath(id), 'utf-8');
    return JSON.parse(data);
  } catch {
    return null;
  }
}

//  CREATE
export async function create(payload) {
  const id = Date.now();

  const newItem = {
    ...itemModel,
    ...payload,
    id,
  };

  await atomicWrite(id, newItem);

  return newItem;
}

//  UPDATE
export async function update(id, changes) {
  const existing = await findById(id);

  if (!existing) {
    throw new Error('NOT_FOUND');
  }

  const updated = {
    ...itemModel,
    ...existing,
    ...changes,
    id: Number(id),
  };

  await atomicWrite(id, updated);

  return updated;
}

//  REMOVE
export async function remove(id) {
  try {
    await fs.unlink(getPath(id));
    return true;
  } catch {
    return false;
  }
}

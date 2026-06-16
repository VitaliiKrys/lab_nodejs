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
export async function findAll(app) {
  const [rows] = await app.db.query(
    "SELECT * FROM items ORDER BY id DESC"
  );

  return rows;
}

export async function findById(app, id) {
  const [rows] = await app.db.query(
    "SELECT * FROM items WHERE id = ?",
    [id]
  );

  return rows[0] || null;
}

export async function create(app, payload) {
  const [result] = await app.db.query(
    `INSERT INTO items (name, age, course, email, image)
     VALUES (?, ?, ?, ?, ?)`,
    [
      payload.name,
      payload.age,
      payload.course,
      payload.email,
      payload.image || null,
    ]
  );

  return {
    id: result.insertId, // AUTO_INCREMENT
    ...payload,
  };
}

export async function update(app, id, changes) {
  const [result] = await app.db.query(
    `UPDATE items
     SET name = ?, age = ?, course = ?, email = ?, image = ?
     WHERE id = ?`,
    [
      changes.name,
      changes.age,
      changes.course,
      changes.email,
      changes.image || null,
      id,
    ]
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return {
    id,
    ...changes,
  };
}

export async function remove(app, id) {
  const [result] = await app.db.query(
    "DELETE FROM items WHERE id = ?",
    [id]
  );

  return result.affectedRows > 0;
}

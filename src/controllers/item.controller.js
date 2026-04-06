import {
  findAll,
  findById,
  create,
  update,
  remove,
} from '../repositories/item.repository.js';

import { replyErrors } from '../constants/messages.js';
import { stringify } from 'csv-stringify/sync';

import fs from 'fs/promises';
import path from 'path';

// helper
export function buildFileUrl(req, filePath) {
  if (!filePath) return null;
  return `${req.protocol}://${req.headers.host}${filePath}`;
}

// GET BY ID
export async function getUserById(req, reply) {
  const { id } = req.params;

  const item = await findById(id);

  if (!item) {
    return reply.code(404).send({ message: replyErrors.NOT_FOUND });
  }

  return reply.send({
    ...item,
    image: buildFileUrl(req, item.image),
  });
}

// GET ALL
export async function getUsers(req, reply) {
  const data = await findAll();

  return reply.send(
    data.map((item) => ({
      ...item,
      image: buildFileUrl(req, item.image),
    }))
  );
}

// CREATE
export async function createUser(req, reply) {
  const result = await create(req.body);
  return reply.code(201).send(result);
}

// UPDATE
export async function updateUser(req, reply) {
  const { id } = req.params;

  try {
    const result = await update(id, req.body);
    return reply.send(result);
  } catch (err) {
    return reply.code(404).send({ message: replyErrors.NOT_FOUND });
  }
}

// DELETE
export async function deleteUser(req, reply) {
  const { id } = req.params;

  const ok = await remove(id);

  if (!ok) {
    return reply.code(404).send({ message: replyErrors.NOT_FOUND });
  }

  return reply.send({ success: true });
}

// EXPORT CSV
export async function exportUsersCSV(req, reply) {
  const data = await findAll();

  const csv = stringify(data, {
    header: true,
    columns: {
      id: 'ID',
      name: 'Name',
      age: 'Age',
      course: 'Course',
      email: 'Email',
      image: 'Image URL',
    },
  });

  reply.header('Content-Disposition', 'attachment; filename="items.csv"');
  reply.header('Content-Type', 'text/csv');

  return reply.send(csv);
}

// IMPORT CSV + JSON
export async function importUsers(req, reply) {
  try {
    const file = await req.file();

    if (!file) {
      return reply.code(400).send({ message: 'File is required' });
    }

    const buffer = await file.toBuffer();
    const filename = file.filename;
    const text = buffer.toString();

    let data = [];

    // JSON
    if (filename.endsWith('.json')) {
      try {
        data = JSON.parse(text);
      } catch {
        return reply.code(400).send({ message: 'Invalid JSON file' });
      }
    }

    // CSV
    else if (filename.endsWith('.csv')) {
      try {
        const { parse } = await import('csv-parse/sync');

        data = parse(text, {
          columns: true,
          skip_empty_lines: true,
        });
      } catch {
        return reply.code(400).send({ message: 'Invalid CSV file' });
      }
    }

    else {
      return reply.code(400).send({ message: 'Unsupported format' });
    }

    let imported = 0;
    let rejected = 0;
    const errors = [];

    for (const item of data) {
      if (!item.name || !item.age || !item.course || !item.email) {
        rejected++;
        errors.push({ reason: 'Invalid structure' });
        continue;
      }

      try {
        await create({
          name: item.name,
          age: Number(item.age),
          course: Number(item.course),
          email: item.email,
          image: item.image || null,
        });

        imported++;
      } catch (err) {
        rejected++;
        errors.push({ reason: 'DB error', error: err.message });
      }
    }

    return reply.send({
      imported,
      rejected,
      errors,
    });
  } catch (err) {
    return reply.code(500).send({
      message: 'Import failed',
      error: err.message,
    });
  }
}

// UPLOAD IMAGE
export async function uploadImage(req, reply) {
  const { id } = req.params;

  const item = await findById(id);

  if (!item) {
    return reply.code(404).send({ message: replyErrors.NOT_FOUND });
  }

  const file = await req.file();

  if (!file) {
    return reply.code(400).send({ message: 'File is required' });
  }

  const allowed = ['image/jpeg', 'image/png'];

  if (!allowed.includes(file.mimetype)) {
    return reply.code(400).send({ message: 'Only JPG and PNG allowed' });
  }

  const buffer = await file.toBuffer();

  if (buffer.length > 5 * 1024 * 1024) {
    return reply.code(400).send({ message: 'File too large (max 5MB)' });
  }

  const dir = path.join(process.cwd(), 'uploads', id);
  await fs.mkdir(dir, { recursive: true });

  const fileName = file.mimetype === 'image/png' ? 'image.png' : 'image.jpg';

  const filePath = path.join(dir, fileName);
  await fs.writeFile(filePath, buffer);

  const relativePath = `/uploads/${id}/${fileName}`;

  const updated = await update(id, {
    ...item,
    image: relativePath,
  });

  return reply.send({
    ...updated,
    image: buildFileUrl(req, relativePath),
  });
}
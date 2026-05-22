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

export function buildFileUrl(req, filePath) {
  if (!filePath) return null;
  return `${req.protocol}://${req.headers.host}${filePath}`;
}

export async function getUserById(req, reply) {
  const { id } = req.params;

  const item = await findById(id);

  if (!item) {
    return reply.code(404).send({ message: replyErrors.NOT_FOUND });
  }

  return reply.code(200).send({
    ...item,
    image: buildFileUrl(req, item.image),
  });
}

export async function getUsers(req, reply) {
  const data = await findAll();

  return reply.code(200).send(
    data.map((item) => ({
      ...item,
      image: buildFileUrl(req, item.image),
    })),
  );
}

export async function createUser(req, reply) {
  const result = await create(req.body);
  return reply.code(201).send(result);
}

export async function updateUser(req, reply) {
  const { id } = req.params;

  const result = await update(id, req.body);

  if (!result) {
    return reply.code(404).send({ message: replyErrors.NOT_FOUND });
  }

  return reply.code(200).send(result);
}

export async function deleteUser(req, reply) {
  const { id } = req.params;

  const ok = await remove(id);

  if (!ok) {
    return reply.code(404).send({ message: replyErrors.NOT_FOUND });
  }

  return reply.code(204).send(); 
}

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

    if (filename.endsWith('.json')) {
      data = JSON.parse(text);
    } else if (filename.endsWith('.csv')) {
      const { parse } = await import('csv-parse/sync');

      data = parse(text, {
        columns: true,
        skip_empty_lines: true,
      });
    } else {
      return reply.code(400).send({ message: 'Unsupported format' });
    }

    let imported = 0;
    let rejected = 0;

    for (const item of data) {
      if (!item.name || !item.age || !item.course || !item.email) {
        rejected++;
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
      } catch {
        rejected++;
      }
    }

    return reply.code(200).send({ imported, rejected });
  } catch (err) {
    return reply.code(500).send({
      message: 'Import failed',
      error: err.message,
    });
  }
}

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

  return reply.code(200).send({
    ...updated,
    image: buildFileUrl(req, relativePath),
  });
}

export async function getItemDetails(req, reply) {
  const { id } = req.params;

  const item = await findById(id);

  if (!item) {
    return reply.code(404).send({ message: replyErrors.NOT_FOUND });
  }

  return reply.code(200).send({
    ...item,
    external: null,
    source: 'local-only',
  });
}
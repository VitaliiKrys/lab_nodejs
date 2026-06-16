import {
  findAll,
  findById,
  create,
  update,
  remove,
} from '../repositories/item.repository.js';

import { replyErrors } from '../constants/messages.js';

import { stringify } from 'csv-stringify';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';
import { Transform } from 'stream';
import { itemEvents } from '../events/item.events.js';

import { AvgGradeTransform } from '../transforms/avgGrade.transform.js';

import fs from 'fs/promises';
import path from 'path';

// UTILS
export function buildFileUrl(req, filePath) {
  if (!filePath) return null;
  return `${req.protocol}://${req.headers.host}${filePath}`;
}

// STREAM
export async function streamItems(req, reply) {
  const items = await findAll(req.server);

  reply.type('application/x-ndjson');

  const source = Readable.from(items);

  const ndjsonTransform = new Transform({
    objectMode: true,
    transform(chunk, enc, callback) {
      callback(null, JSON.stringify(chunk) + '\n');
    },
  });

  return reply.send(source.pipe(ndjsonTransform));
}

// GET BY ID
export async function getUserById(req, reply) {
  const { id } = req.params;

  const item = await findById(req.server, id);

  if (!item) {
    return reply.code(404).send({ message: replyErrors.NOT_FOUND });
  }

  return reply.code(200).send({
    ...item,
    image: buildFileUrl(req, item.image),
  });
}

// GET ALL
export async function getUsers(req, reply) {
  const data = await findAll(req.server);

  return reply.code(200).send(
    data.map((item) => ({
      ...item,
      image: buildFileUrl(req, item.image),
    })),
  );
}

// CREATE
export async function createUser(req, reply) {
  const result = await create(req.server, req.body);

  itemEvents.emit('created', result);

  return reply.code(201).send(result);
}

// UPDATE
export async function updateUser(req, reply) {
  const { id } = req.params;

  const result = await update(req.server, id, req.body);

  if (!result) {
    return reply.code(404).send({ message: replyErrors.NOT_FOUND });
  }

  itemEvents.emit('updated', result);

  return reply.code(200).send(result);
}

// DELETE
export async function deleteUser(req, reply) {
  const { id } = req.params;

  const result = await remove(req.server, id);

  // Drizzle safety check
  if (!result || result.affectedRows === 0) {
    return reply.code(404).send({ message: replyErrors.NOT_FOUND });
  }

  itemEvents.emit('deleted', { id });

  return reply.code(204).send();
}

// EXPORT CSV
export async function exportUsersCSV(req, reply) {
  const useTransform = req.query.transform === 'true';

  const data = await findAll(req.server);

  reply.header('Content-Disposition', 'attachment; filename="items.csv"');
  reply.header('Content-Type', 'text/csv');

  const source = Readable.from(data);

  const stringifier = stringify({
    header: true,
    columns: useTransform
      ? ['id', 'name', 'age', 'course', 'email', 'avgGrade']
      : ['id', 'name', 'age', 'course', 'email', 'image'],
  });

  if (useTransform) {
    const transform = new AvgGradeTransform();
    await pipeline(source, transform, stringifier, reply.raw);
    return;
  }

  await pipeline(source, stringifier, reply.raw);
}

// IMPORT USERS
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
      return reply.code(400).send({
        message: 'Unsupported format',
      });
    }

    let imported = 0;
    let rejected = 0;

    for (const item of data) {
      if (!item.name || !item.age || !item.course || !item.email) {
        rejected++;
        continue;
      }

      try {
        await create(req.server, {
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

    return reply.code(200).send({
      imported,
      rejected,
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

  const item = await findById(req.server, id);

  if (!item) {
    return reply.code(404).send({
      message: replyErrors.NOT_FOUND,
    });
  }

  const file = await req.file();

  if (!file) {
    return reply.code(400).send({
      message: 'File is required',
    });
  }

  const allowed = ['image/jpeg', 'image/png'];

  if (!allowed.includes(file.mimetype)) {
    return reply.code(400).send({
      message: 'Only JPG and PNG allowed',
    });
  }

  const buffer = await file.toBuffer();

  if (buffer.length > 5 * 1024 * 1024) {
    return reply.code(400).send({
      message: 'File too large (max 5MB)',
    });
  }

  const dir = path.join(process.cwd(), 'uploads', id);

  await fs.mkdir(dir, { recursive: true });

  const fileName = file.mimetype === 'image/png' ? 'image.png' : 'image.jpg';

  const filePath = path.join(dir, fileName);

  await fs.writeFile(filePath, buffer);

  const relativePath = `/uploads/${id}/${fileName}`;

  const updated = await update(req.server, id, {
    image: relativePath,
  });

  return reply.code(200).send({
    ...updated,
    image: buildFileUrl(req, relativePath),
  });
}

// DETAILS
export async function getItemDetails(req, reply) {
  const { id } = req.params;

  const item = await findById(req.server, id);

  if (!item) {
    return reply.code(404).send({
      message: replyErrors.NOT_FOUND,
    });
  }

  return reply.code(200).send({
    ...item,
    external: null,
    source: 'local-only',
  });
}

import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../src/repositories/item.repository.js', () => ({
  findAll: vi.fn(),
  findById: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

vi.mock('fs/promises', () => ({
  default: {
    mkdir: vi.fn(async () => undefined),
    writeFile: vi.fn(async () => undefined),
  },
}));

import * as repo from '../src/repositories/item.repository.js';
import fs from 'fs/promises';
import { itemEvents } from '../src/events/item.events.js';
import {
  buildFileUrl,
  streamItems,
  getUserById,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  exportUsersCSV,
  importUsers,
  uploadImage,
  getItemDetails,
} from '../src/controllers/item.controller.js';

function createReply() {
  const reply = {
    code: vi.fn(() => reply),
    send: vi.fn(() => reply),
    header: vi.fn(() => reply),
    type: vi.fn(() => reply),
    raw: { write: vi.fn(), end: vi.fn(), on: vi.fn() },
  };
  return reply;
}

function createReq(overrides = {}) {
  return {
    protocol: 'http',
    headers: { host: 'localhost:3000' },
    server: {},
    params: {},
    query: {},
    body: {},
    ...overrides,
  };
}

describe('item.controller', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('buildFileUrl', () => {
    it('returns null without filePath', () => {
      expect(buildFileUrl(createReq(), null)).toBeNull();
    });

    it('builds url', () => {
      expect(buildFileUrl(createReq(), '/x.png')).toBe(
        'http://localhost:3000/x.png',
      );
    });
  });

  describe('getUserById', () => {
    it('returns 404 when not found', async () => {
      repo.findById.mockResolvedValue(null);
      const reply = createReply();

      await getUserById(createReq({ params: { id: '1' } }), reply);

      expect(reply.code).toHaveBeenCalledWith(404);
    });

    it('returns item with built image url', async () => {
      repo.findById.mockResolvedValue({ id: 1, image: '/uploads/1.png' });
      const reply = createReply();

      await getUserById(createReq({ params: { id: '1' } }), reply);

      expect(reply.code).toHaveBeenCalledWith(200);
      expect(reply.send).toHaveBeenCalledWith({
        id: 1,
        image: 'http://localhost:3000/uploads/1.png',
      });
    });
  });

  describe('getUsers', () => {
    it('returns mapped list', async () => {
      repo.findAll.mockResolvedValue([
        { id: 1, image: null },
        { id: 2, image: '/a.png' },
      ]);
      const reply = createReply();

      await getUsers(createReq(), reply);

      expect(reply.code).toHaveBeenCalledWith(200);
      expect(reply.send).toHaveBeenCalledWith([
        { id: 1, image: null },
        { id: 2, image: 'http://localhost:3000/a.png' },
      ]);
    });
  });

  describe('createUser', () => {
    it('creates and emits event', async () => {
      repo.create.mockResolvedValue({ id: 1, name: 'New' });
      const reply = createReply();
      const spy = vi.spyOn(itemEvents, 'emit');

      await createUser(createReq({ body: { name: 'New' } }), reply);

      expect(reply.code).toHaveBeenCalledWith(201);
      expect(spy).toHaveBeenCalledWith('created', { id: 1, name: 'New' });
      spy.mockRestore();
    });
  });

  describe('updateUser', () => {
    it('returns 404 when result is falsy', async () => {
      repo.update.mockResolvedValue(null);
      const reply = createReply();

      await updateUser(createReq({ params: { id: '1' } }), reply);

      expect(reply.code).toHaveBeenCalledWith(404);
    });

    it('updates and emits event', async () => {
      repo.update.mockResolvedValue({ id: 1, name: 'Updated' });
      const reply = createReply();
      const spy = vi.spyOn(itemEvents, 'emit');

      await updateUser(createReq({ params: { id: '1' } }), reply);

      expect(reply.code).toHaveBeenCalledWith(200);
      expect(spy).toHaveBeenCalledWith('updated', { id: 1, name: 'Updated' });
      spy.mockRestore();
    });
  });

  describe('deleteUser', () => {
    it('returns 404 when not found', async () => {
      repo.remove.mockResolvedValue(false);
      const reply = createReply();

      await deleteUser(createReq({ params: { id: '1' } }), reply);

      expect(reply.code).toHaveBeenCalledWith(404);
    });

    it('returns 404 when affectedRows is 0', async () => {
      repo.remove.mockResolvedValue({ affectedRows: 0 });
      const reply = createReply();

      await deleteUser(createReq({ params: { id: '1' } }), reply);

      expect(reply.code).toHaveBeenCalledWith(404);
    });

    it('deletes and emits event', async () => {
      repo.remove.mockResolvedValue(true);
      const reply = createReply();
      const spy = vi.spyOn(itemEvents, 'emit');

      await deleteUser(createReq({ params: { id: '1' } }), reply);

      expect(reply.code).toHaveBeenCalledWith(204);
      expect(spy).toHaveBeenCalledWith('deleted', { id: '1' });
      spy.mockRestore();
    });
  });

  describe('exportUsersCSV', () => {
    it('streams plain csv when transform is not requested', async () => {
      repo.findAll.mockResolvedValue([
        { id: 1, name: 'Ivan', age: 20, course: 1, email: 'a@a.com', image: null },
      ]);

      const reply = createReply();
      reply.raw = createWritable();

      await exportUsersCSV(createReq({ query: {} }), reply);

      expect(reply.header).toHaveBeenCalledWith(
        'Content-Type',
        'text/csv',
      );
    });

    it('streams csv with avgGrade when transform=true', async () => {
      repo.findAll.mockResolvedValue([
        { id: 1, name: 'Ivan', grades: [4, 5], email: 'a@a.com' },
      ]);

      const reply = createReply();
      reply.raw = createWritable();

      await exportUsersCSV(createReq({ query: { transform: 'true' } }), reply);

      expect(reply.header).toHaveBeenCalledWith(
        'Content-Disposition',
        'attachment; filename="items.csv"',
      );
    });
  });

  describe('importUsers', () => {
    it('returns 400 when no file provided', async () => {
      const reply = createReply();
      const req = createReq({ file: vi.fn(async () => null) });

      await importUsers(req, reply);

      expect(reply.code).toHaveBeenCalledWith(400);
    });

    it('returns 400 for unsupported format', async () => {
      const reply = createReply();
      const req = createReq({
        file: vi.fn(async () => ({
          filename: 'data.txt',
          toBuffer: vi.fn(async () => Buffer.from('test')),
        })),
      });

      await importUsers(req, reply);

      expect(reply.code).toHaveBeenCalledWith(400);
      expect(reply.send).toHaveBeenCalledWith({ message: 'Unsupported format' });
    });

    it('imports valid json items and rejects invalid ones', async () => {
      const items = [
        { name: 'Ivan', age: 20, course: 1, email: 'ivan@a.com' },
        { name: '', age: 20, course: 1, email: 'bad@a.com' },
      ];

      repo.create.mockResolvedValueOnce({ id: 1 }).mockRejectedValueOnce(new Error('fail'));

      const reply = createReply();
      const req = createReq({
        file: vi.fn(async () => ({
          filename: 'data.json',
          toBuffer: vi.fn(async () => Buffer.from(JSON.stringify(items))),
        })),
      });

      await importUsers(req, reply);

      expect(reply.code).toHaveBeenCalledWith(200);
      expect(reply.send).toHaveBeenCalledWith({ imported: 1, rejected: 1 });
    });

    it('imports csv items', async () => {
      const csv = 'name,age,course,email\nIvan,20,1,ivan@a.com\n';

      repo.create.mockResolvedValue({ id: 1 });

      const reply = createReply();
      const req = createReq({
        file: vi.fn(async () => ({
          filename: 'data.csv',
          toBuffer: vi.fn(async () => Buffer.from(csv)),
        })),
      });

      await importUsers(req, reply);

      expect(reply.code).toHaveBeenCalledWith(200);
      expect(reply.send).toHaveBeenCalledWith({ imported: 1, rejected: 0 });
    });

    it('returns 500 on unexpected error', async () => {
      const reply = createReply();
      const req = createReq({
        file: vi.fn(async () => {
          throw new Error('boom');
        }),
      });

      await importUsers(req, reply);

      expect(reply.code).toHaveBeenCalledWith(500);
    });
  });

  describe('uploadImage', () => {
    it('returns 404 when item not found', async () => {
      repo.findById.mockResolvedValue(null);
      const reply = createReply();

      await uploadImage(createReq({ params: { id: '1' } }), reply);

      expect(reply.code).toHaveBeenCalledWith(404);
    });

    it('returns 400 when no file', async () => {
      repo.findById.mockResolvedValue({ id: 1 });
      const reply = createReply();
      const req = createReq({
        params: { id: '1' },
        file: vi.fn(async () => null),
      });

      await uploadImage(req, reply);

      expect(reply.code).toHaveBeenCalledWith(400);
    });

    it('returns 400 for disallowed mimetype', async () => {
      repo.findById.mockResolvedValue({ id: 1 });
      const reply = createReply();
      const req = createReq({
        params: { id: '1' },
        file: vi.fn(async () => ({ mimetype: 'application/pdf' })),
      });

      await uploadImage(req, reply);

      expect(reply.code).toHaveBeenCalledWith(400);
      expect(reply.send).toHaveBeenCalledWith({
        message: 'Only JPG and PNG allowed',
      });
    });

    it('returns 400 when file too large', async () => {
      repo.findById.mockResolvedValue({ id: 1 });
      const reply = createReply();
      const bigBuffer = Buffer.alloc(6 * 1024 * 1024);
      const req = createReq({
        params: { id: '1' },
        file: vi.fn(async () => ({
          mimetype: 'image/png',
          toBuffer: vi.fn(async () => bigBuffer),
        })),
      });

      await uploadImage(req, reply);

      expect(reply.code).toHaveBeenCalledWith(400);
      expect(reply.send).toHaveBeenCalledWith({
        message: 'File too large (max 5MB)',
      });
    });

    it('uploads image and updates item', async () => {
      repo.findById.mockResolvedValue({ id: 1 });
      repo.update.mockResolvedValue({ id: 1, image: '/uploads/1/image.jpg' });

      const reply = createReply();
      const req = createReq({
        params: { id: '1' },
        file: vi.fn(async () => ({
          mimetype: 'image/jpeg',
          toBuffer: vi.fn(async () => Buffer.from('img-data')),
        })),
      });

      await uploadImage(req, reply);

      expect(fs.mkdir).toHaveBeenCalled();
      expect(fs.writeFile).toHaveBeenCalled();
      expect(reply.code).toHaveBeenCalledWith(200);
    });
  });

  describe('getItemDetails', () => {
    it('returns 404 when not found', async () => {
      repo.findById.mockResolvedValue(null);
      const reply = createReply();

      await getItemDetails(createReq({ params: { id: '1' } }), reply);

      expect(reply.code).toHaveBeenCalledWith(404);
    });

    it('returns item with local-only source', async () => {
      repo.findById.mockResolvedValue({ id: 1, name: 'Ivan' });
      const reply = createReply();

      await getItemDetails(createReq({ params: { id: '1' } }), reply);

      expect(reply.send).toHaveBeenCalledWith({
        id: 1,
        name: 'Ivan',
        external: null,
        source: 'local-only',
      });
    });
  });

  describe('streamItems', () => {
    it('streams items as ndjson', async () => {
      repo.findAll.mockResolvedValue([{ id: 1 }, { id: 2 }]);
      const reply = createReply();

      await streamItems(createReq(), reply);

      expect(reply.type).toHaveBeenCalledWith('application/x-ndjson');
      expect(reply.send).toHaveBeenCalled();
    });
  });
});

import { Writable } from 'stream';

function createWritable() {
  return new Writable({
    write(chunk, enc, cb) {
      cb();
    },
  });
}

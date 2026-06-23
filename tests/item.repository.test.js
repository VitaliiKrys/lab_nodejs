import { describe, it, expect, vi } from 'vitest';
import {
  findAll,
  findById,
  create,
  update,
  remove,
} from '../src/repositories/item.repository.js';

function createApp({ selectResult = [], insertResult = [{ insertId: 1 }] } = {}) {
  return {
    db: {
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(async () => selectResult),
          // findAll calls .from(items) directly without where
          then: undefined,
        })),
      })),
      insert: vi.fn(() => ({
        values: vi.fn(async () => insertResult),
      })),
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(async () => undefined),
        })),
      })),
      delete: vi.fn(() => ({
        where: vi.fn(async () => [{ affectedRows: 1 }]),
      })),
    },
  };
}

describe('item.repository', () => {
  describe('findAll', () => {
    it('returns all items from db', async () => {
      const app = {
        db: {
          select: vi.fn(() => ({
            from: vi.fn(async () => [{ id: 1 }, { id: 2 }]),
          })),
        },
      };

      const result = await findAll(app);

      expect(result).toEqual([{ id: 1 }, { id: 2 }]);
    });
  });

  describe('findById', () => {
    it('returns item when found', async () => {
      const app = createApp({ selectResult: [{ id: 5, name: 'Ivan' }] });

      const result = await findById(app, '5');

      expect(result).toEqual({ id: 5, name: 'Ivan' });
    });

    it('returns null when not found', async () => {
      const app = createApp({ selectResult: [] });

      const result = await findById(app, '999');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('creates item and returns it with generated id', async () => {
      const app = createApp({ insertResult: [{ insertId: 10 }] });

      const result = await create(app, { name: 'New' });

      expect(result).toEqual({ id: 10, name: 'New' });
    });

    it('clears redis cache keys when redis provided', async () => {
      const app = createApp({ insertResult: [{ insertId: 10 }] });
      const redis = {
        keys: vi.fn(async () => ['items:v2:page:1:limit:10']),
        del: vi.fn(async () => 1),
      };

      await create(app, { name: 'New' }, redis);

      expect(redis.keys).toHaveBeenCalledWith('items:v2:*');
      expect(redis.del).toHaveBeenCalledWith([
        'items:v2:page:1:limit:10',
      ]);
    });

    it('does not call redis.del when no matching keys', async () => {
      const app = createApp();
      const redis = {
        keys: vi.fn(async () => []),
        del: vi.fn(),
      };

      await create(app, { name: 'New' }, redis);

      expect(redis.del).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('updates item and returns merged payload', async () => {
      const app = createApp();

      const result = await update(app, '7', { name: 'Updated' });

      expect(result).toEqual({ id: 7, name: 'Updated' });
    });

    it('clears redis cache keys when redis provided', async () => {
      const app = createApp();
      const redis = {
        keys: vi.fn(async () => ['k1']),
        del: vi.fn(async () => 1),
      };

      await update(app, '7', { name: 'Updated' }, redis);

      expect(redis.del).toHaveBeenCalledWith(['k1']);
    });
  });

  describe('remove', () => {
    it('returns true when affected rows > 0', async () => {
      const app = createApp();

      const result = await remove(app, '1');

      expect(result).toBe(true);
    });

    it('returns false when no rows affected', async () => {
      const app = {
        db: {
          delete: vi.fn(() => ({
            where: vi.fn(async () => [{ affectedRows: 0 }]),
          })),
        },
      };

      const result = await remove(app, '999');

      expect(result).toBe(false);
    });

    it('clears redis cache keys when redis provided', async () => {
      const app = createApp();
      const redis = {
        keys: vi.fn(async () => ['k1']),
        del: vi.fn(async () => 1),
      };

      await remove(app, '1', redis);

      expect(redis.del).toHaveBeenCalledWith(['k1']);
    });
  });
});

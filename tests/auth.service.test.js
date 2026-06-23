import { describe, it, expect, vi, beforeEach } from 'vitest';
import argon2 from 'argon2';
import { register, login, refresh, logout } from '../src/utils/auth.service.js';

vi.mock('argon2');

function createApp() {
  const dbState = { users: [] };

  const whereResult = { current: [] };

  const app = {
    db: {
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(() => whereResult.current),
        })),
      })),
      insert: vi.fn(() => ({
        values: vi.fn(async () => [{ insertId: 1 }]),
      })),
    },
    jwt: {
      sign: vi.fn(() => 'signed.jwt.token'),
      decode: vi.fn(),
    },
    redis: {
      set: vi.fn(async () => 'OK'),
      get: vi.fn(async () => null),
      del: vi.fn(async () => 1),
    },
  };

  return { app, whereResult };
}

describe('auth.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('register', () => {
    it('throws when email or password missing', async () => {
      const { app } = createApp();

      await expect(register(app, {})).rejects.toThrow(
        'Email and password required',
      );
    });

    it('throws when user already exists', async () => {
      const { app, whereResult } = createApp();
      whereResult.current = [{ id: 1, email: 'a@a.com' }];

      await expect(
        register(app, { email: 'a@a.com', password: '123456' }),
      ).rejects.toThrow('User already exists');
    });

    it('creates a new user', async () => {
      const { app, whereResult } = createApp();
      whereResult.current = [];

      argon2.hash.mockResolvedValue('hashed-pass');

      const result = await register(app, {
        email: 'new@a.com',
        password: '123456',
      });

      expect(argon2.hash).toHaveBeenCalledWith('123456');
      expect(result).toEqual({ id: 1, email: 'new@a.com' });
    });
  });

  describe('login', () => {
    it('throws when email or password missing', async () => {
      const { app } = createApp();

      await expect(login(app, {})).rejects.toThrow(
        'Email and password required',
      );
    });

    it('throws when user not found', async () => {
      const { app, whereResult } = createApp();
      whereResult.current = [];

      await expect(
        login(app, { email: 'none@a.com', password: '123456' }),
      ).rejects.toThrow('Invalid credentials');
    });

    it('throws when password invalid', async () => {
      const { app, whereResult } = createApp();
      whereResult.current = [{ id: 1, email: 'a@a.com', password: 'hash' }];

      argon2.verify.mockResolvedValue(false);

      await expect(
        login(app, { email: 'a@a.com', password: 'wrong' }),
      ).rejects.toThrow('Invalid credentials');
    });

    it('returns tokens on success', async () => {
      const { app, whereResult } = createApp();
      whereResult.current = [{ id: 1, email: 'a@a.com', password: 'hash' }];

      argon2.verify.mockResolvedValue(true);

      const result = await login(app, {
        email: 'a@a.com',
        password: 'correct',
      });

      expect(result).toHaveProperty('accessToken', 'signed.jwt.token');
      expect(result).toHaveProperty('refreshToken');
      expect(app.redis.set).toHaveBeenCalled();
    });
  });

  describe('refresh', () => {
    it('throws when refresh token invalid', async () => {
      const { app } = createApp();
      app.redis.get.mockResolvedValue(null);

      await expect(refresh(app, 'bad-token')).rejects.toThrow(
        'Invalid refresh token',
      );
    });

    it('returns new access token when valid', async () => {
      const { app } = createApp();
      app.redis.get.mockResolvedValue('1');

      const result = await refresh(app, 'good-token');

      expect(result).toEqual({ accessToken: 'signed.jwt.token' });
    });
  });

  describe('logout', () => {
    it('blacklists token and removes refresh token', async () => {
      const { app } = createApp();

      const exp = Math.floor(Date.now() / 1000) + 900;
      app.jwt.decode.mockReturnValue({ jti: 'jti-123', exp });

      await logout(app, 'access-token', 'refresh-token');

      expect(app.redis.set).toHaveBeenCalledWith(
        'blacklist:jti-123',
        '1',
        'EX',
        expect.any(Number),
      );
      expect(app.redis.del).toHaveBeenCalledWith('refresh:refresh-token');
    });
  });
});

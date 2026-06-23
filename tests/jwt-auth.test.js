import { describe, it, expect, vi, beforeEach } from 'vitest';
import { jwtAuth } from '../src/hooks/jwt-auth.js';

function createReply() {
  const reply = {
    code: vi.fn(() => reply),
    send: vi.fn(() => reply),
  };
  return reply;
}

describe('jwtAuth hook', () => {
  let reply;

  beforeEach(() => {
    reply = createReply();
  });

  it('passes through when token valid and not blacklisted', async () => {
    const req = {
      jwtVerify: vi.fn().mockResolvedValue(),
      user: { jti: 'jti-1' },
      server: {
        redis: {
          get: vi.fn().mockResolvedValue(null),
        },
      },
    };

    const result = await jwtAuth(req, reply);

    expect(result).toBeUndefined();
    expect(reply.code).not.toHaveBeenCalled();
  });

  it('returns 401 when jwtVerify throws', async () => {
    const req = {
      jwtVerify: vi.fn().mockRejectedValue(new Error('bad token')),
    };

    await jwtAuth(req, reply);

    expect(reply.code).toHaveBeenCalledWith(401);
    expect(reply.send).toHaveBeenCalledWith({ message: 'Unauthorized' });
  });

  it('returns 401 when token is blacklisted', async () => {
    const req = {
      jwtVerify: vi.fn().mockResolvedValue(),
      user: { jti: 'jti-blocked' },
      server: {
        redis: {
          get: vi.fn().mockResolvedValue('1'),
        },
      },
    };

    await jwtAuth(req, reply);

    expect(reply.code).toHaveBeenCalledWith(401);
    expect(reply.send).toHaveBeenCalledWith({ message: 'Token revoked' });
  });

  it('skips blacklist check when no jti present', async () => {
    const req = {
      jwtVerify: vi.fn().mockResolvedValue(),
      user: {},
      server: {
        redis: {
          get: vi.fn(),
        },
      },
    };

    await jwtAuth(req, reply);

    expect(req.server.redis.get).not.toHaveBeenCalled();
    expect(reply.code).not.toHaveBeenCalled();
  });

  it('skips blacklist check when redis is not available', async () => {
    const req = {
      jwtVerify: vi.fn().mockResolvedValue(),
      user: { jti: 'jti-1' },
      server: {},
    };

    await jwtAuth(req, reply);

    expect(reply.code).not.toHaveBeenCalled();
  });
});

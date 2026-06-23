import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../src/utils/github.service.js', () => ({
  getTopSharedRepos: vi.fn(),
}));
vi.mock('../src/utils/github.v2.service.js', () => ({
  getTopSharedRepos: vi.fn(),
}));

import { getTopSharedRepos as v1 } from '../src/utils/github.service.js';
import { getTopSharedRepos as v2 } from '../src/utils/github.v2.service.js';
import { sharedReposV1, sharedReposV2 } from '../src/controllers/github.controller.js';

function createReply() {
  const reply = {
    code: vi.fn(() => reply),
    send: vi.fn(() => reply),
  };
  return reply;
}

function createReq(query = {}) {
  return { query, log: { error: vi.fn() } };
}

describe('github.controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('sharedReposV1', () => {
    it('returns 400 when repo missing', async () => {
      const reply = createReply();
      await sharedReposV1(createReq({}), reply);

      expect(reply.code).toHaveBeenCalledWith(400);
    });

    it('returns data on success', async () => {
      v1.mockResolvedValue([{ repo: 'a/b', sharedContributors: 2 }]);
      const reply = createReply();

      await sharedReposV1(createReq({ repo: 'a/b' }), reply);

      expect(reply.send).toHaveBeenCalledWith([
        { repo: 'a/b', sharedContributors: 2 },
      ]);
    });

    it('returns 500 on error', async () => {
      v1.mockRejectedValue(new Error('boom'));
      const reply = createReply();

      await sharedReposV1(createReq({ repo: 'a/b' }), reply);

      expect(reply.code).toHaveBeenCalledWith(500);
      expect(reply.send).toHaveBeenCalledWith({ message: 'boom' });
    });
  });

  describe('sharedReposV2', () => {
    it('returns 400 when repo missing', async () => {
      const reply = createReply();
      await sharedReposV2(createReq({}), reply);

      expect(reply.code).toHaveBeenCalledWith(400);
    });

    it('returns data on success', async () => {
      v2.mockResolvedValue([{ repo: 'a/b', contributors: 30 }]);
      const reply = createReply();

      await sharedReposV2(createReq({ repo: 'a/b' }), reply);

      expect(reply.send).toHaveBeenCalledWith([
        { repo: 'a/b', contributors: 30 },
      ]);
    });

    it('returns 500 on error', async () => {
      v2.mockRejectedValue(new Error('boom2'));
      const reply = createReply();

      await sharedReposV2(createReq({ repo: 'a/b' }), reply);

      expect(reply.code).toHaveBeenCalledWith(500);
      expect(reply.send).toHaveBeenCalledWith({ message: 'boom2' });
    });
  });
});

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  getContributors,
  getUserRepos,
  countShared,
  getTopSharedRepos,
} from '../src/utils/github.service.js';

function mockFetchOnce(ok, jsonData) {
  global.fetch.mockResolvedValueOnce({
    ok,
    status: ok ? 200 : 500,
    json: async () => jsonData,
  });
}

describe('github.service', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getContributors', () => {
    it('returns [] when repo is falsy', async () => {
      expect(await getContributors()).toEqual([]);
    });

    it('returns logins from response', async () => {
      mockFetchOnce(true, [{ login: 'alice' }, { login: 'bob' }, {}]);

      const result = await getContributors('owner/repo');

      expect(result).toEqual(['alice', 'bob']);
    });

    it('returns [] when response is not an array', async () => {
      mockFetchOnce(true, { message: 'not found' });

      const result = await getContributors('owner/repo');

      expect(result).toEqual([]);
    });
  });

  describe('getUserRepos', () => {
    it('returns [] when username is falsy', async () => {
      expect(await getUserRepos()).toEqual([]);
    });

    it('returns full_names from response', async () => {
      mockFetchOnce(true, [
        { full_name: 'owner/repo1' },
        { full_name: 'owner/repo2' },
      ]);

      const result = await getUserRepos('owner');

      expect(result).toEqual(['owner/repo1', 'owner/repo2']);
    });
  });

  describe('countShared', () => {
    it('counts items present in both arrays', () => {
      expect(countShared(['a', 'b', 'c'], ['b', 'c', 'd'])).toBe(2);
    });

    it('returns 0 for empty arrays', () => {
      expect(countShared([], [])).toBe(0);
      expect(countShared()).toBe(0);
    });
  });

  describe('getTopSharedRepos', () => {
    it('returns [] when targetRepo is missing or has no slash', async () => {
      expect(await getTopSharedRepos()).toEqual([]);
      expect(await getTopSharedRepos('norepo')).toEqual([]);
    });

    it('returns [] when target repo has no contributors', async () => {
      mockFetchOnce(true, []);

      const result = await getTopSharedRepos('owner/repo');

      expect(result).toEqual([]);
    });

    it('returns [] when owner has no repos', async () => {
      mockFetchOnce(true, [{ login: 'alice' }]); // contributors of target
      mockFetchOnce(true, []); // user repos

      const result = await getTopSharedRepos('owner/repo');

      expect(result).toEqual([]);
    });

    it('returns sorted shared repos, skipping the target repo itself', async () => {
      mockFetchOnce(true, [{ login: 'alice' }, { login: 'bob' }]); // target contributors
      mockFetchOnce(true, [
        { full_name: 'owner/repo' },
        { full_name: 'owner/repo2' },
        { full_name: 'owner/repo3' },
      ]); // user repos
      mockFetchOnce(true, [{ login: 'alice' }]); // contributors of repo2
      mockFetchOnce(true, [{ login: 'alice' }, { login: 'bob' }]); // contributors of repo3

      const result = await getTopSharedRepos('owner/repo');

      expect(result).toEqual([
        { repo: 'owner/repo3', sharedContributors: 2 },
        { repo: 'owner/repo2', sharedContributors: 1 },
      ]);
    });
  });

  it('retries on failure and eventually returns null', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    global.fetch.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });

    const promise = getContributors('owner/repo');

    await vi.runAllTimersAsync();

    const result = await promise;

    expect(result).toEqual([]);
    expect(global.fetch).toHaveBeenCalledTimes(3);

    vi.useRealTimers();
  });
});

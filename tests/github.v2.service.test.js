import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getTopSharedRepos } from '../src/utils/github.v2.service.js';

function mockFetchOnce(ok, jsonData) {
  global.fetch.mockResolvedValueOnce({
    ok,
    json: async () => jsonData,
  });
}

describe('github.v2.service', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  it('returns [] when repo has no slash', async () => {
    expect(await getTopSharedRepos('norepo')).toEqual([]);
    expect(await getTopSharedRepos()).toEqual([]);
  });

  it('returns [] when owner has no repos', async () => {
    mockFetchOnce(true, []);

    const result = await getTopSharedRepos('owner/repo');

    expect(result).toEqual([]);
  });

  it('filters repos with more than 20 contributors and sorts desc', async () => {
    mockFetchOnce(true, [
      { full_name: 'owner/repoA' },
      { full_name: 'owner/repoB' },
      { full_name: 'owner/repoC' },
    ]);

    mockFetchOnce(true, new Array(5).fill({})); // repoA contributors = 5
    mockFetchOnce(true, new Array(30).fill({})); // repoB contributors = 30
    mockFetchOnce(true, new Array(25).fill({})); // repoC contributors = 25

    const result = await getTopSharedRepos('owner/repo');

    expect(result).toEqual([
      { repo: 'owner/repoB', contributors: 30 },
      { repo: 'owner/repoC', contributors: 25 },
    ]);
  });

  it('returns 0 contributors and [] repos on failed fetch', async () => {
    global.fetch.mockResolvedValue({ ok: false, json: async () => ({}) });

    const result = await getTopSharedRepos('owner/repo');

    expect(result).toEqual([]);
  });
});

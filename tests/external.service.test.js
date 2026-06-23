import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createCourseService } from '../src/utils/external.service.js';

function createRedis() {
  return {
    get: vi.fn(),
    set: vi.fn(),
  };
}

describe('external.service / createCourseService', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  it('returns cached data when present', async () => {
    const redis = createRedis();
    redis.get.mockResolvedValue(JSON.stringify({ id: 1, name: 'Math' }));

    const service = createCourseService(redis);
    const result = await service.getExternalCourse(1);

    expect(result).toEqual({ id: 1, name: 'Math' });
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('fetches from API and caches result when not cached', async () => {
    const redis = createRedis();
    redis.get.mockResolvedValue(null);

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ id: 2, name: 'Physics' }),
    });

    const service = createCourseService(redis);
    const result = await service.getExternalCourse(2);

    expect(result).toEqual({ id: 2, name: 'Physics' });
    expect(redis.set).toHaveBeenCalledWith(
      'course:2',
      JSON.stringify({ id: 2, name: 'Physics' }),
      'EX',
      120,
    );
  });

  it('caches null when external fetch fails after retries', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    const redis = createRedis();
    redis.get.mockResolvedValue(null);

    global.fetch.mockResolvedValue({ ok: false, json: async () => ({}) });

    const service = createCourseService(redis);
    const promise = service.getExternalCourse(3);

    await vi.runAllTimersAsync();

    const result = await promise;

    expect(result).toBeNull();
    expect(redis.set).toHaveBeenCalledWith('course:3', 'null', 'EX', 120);

    vi.useRealTimers();
  });
});

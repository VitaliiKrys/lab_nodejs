const BASE_URL = 'http://localhost:3001/courses';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);

      const res = await fetch(url, { signal: controller.signal });

      clearTimeout(timer);

      if (!res.ok) throw new Error('Bad response');

      return await res.json();
    } catch (err) {
      if (i === retries - 1) return null;
      await delay(1000 * Math.pow(2, i));
    }
  }

  return null;
}

// REDIS VERSION
export function createCourseService(redis) {
  return {
    async getExternalCourse(id) {
      const key = `course:${id}`;

      // 1. CHECK CACHE
      const cached = await redis.get(key);

      if (cached) {
        return JSON.parse(cached);
      }

      // 2. FETCH EXTERNAL API
      const data = await fetchWithRetry(`${BASE_URL}/${id}`);

      // 3. SAVE TO REDIS (TTL 120s)
      await redis.set(key, JSON.stringify(data ?? null), 'EX', 120);

      return data;
    },
  };
}

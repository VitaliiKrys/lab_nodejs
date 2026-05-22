import fs from 'fs/promises';
import path from 'path';

const CACHE_FILE = path.join('data/cache/reference.json');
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

export async function getExternalCourse(id) {
  let cached = null;

  try {
    cached = JSON.parse(await fs.readFile(CACHE_FILE, 'utf-8'));

    if (
      cached?.timestamp &&
      Date.now() - cached.timestamp < 120000 &&
      cached.data !== undefined
    ) {
      return cached.data;
    }
  } catch {}

  const data = await fetchWithRetry(`${BASE_URL}/${id}`);

  await fs.mkdir(path.dirname(CACHE_FILE), { recursive: true });

  await fs.writeFile(
    CACHE_FILE,
    JSON.stringify({
      timestamp: Date.now(),
      data: data ?? null,
    }),
  );

  return data;
}

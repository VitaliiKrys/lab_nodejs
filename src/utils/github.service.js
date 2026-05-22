const GITHUB = 'https://api.github.com';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWithRetry(url, retries = 3) {
  let lastError = null;

  for (let i = 0; i < retries; i++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const res = await fetch(url, {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'lab-app',
        },
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!res.ok) {
        throw new Error(`GitHub API error: ${res.status}`);
      }

      return await res.json();
    } catch (err) {
      clearTimeout(timeout);
      lastError = err;

      if (i < retries - 1) {
        await delay(1000 * Math.pow(2, i));
      }
    }
  }

  return null;
}

export async function getContributors(repo) {
  if (!repo) return [];

  const data = await fetchWithRetry(
    `${GITHUB}/repos/${repo}/contributors?per_page=100`
  );

  if (!Array.isArray(data)) return [];

  return data.map((c) => c.login).filter(Boolean);
}

export async function getUserRepos(username) {
  if (!username) return [];

  const data = await fetchWithRetry(
    `${GITHUB}/users/${username}/repos?per_page=100`
  );

  if (!Array.isArray(data)) return [];

  return data
    .map((r) => r.full_name)
    .filter(Boolean);
}

export function countShared(arr1 = [], arr2 = []) {
  const set = new Set(arr1);
  return arr2.filter((x) => set.has(x)).length;
}

export async function getTopSharedRepos(targetRepo) {
  if (!targetRepo || !targetRepo.includes('/')) {
    return [];
  }

  const [owner] = targetRepo.split('/');

  const targetContributors = await getContributors(targetRepo);
  if (!targetContributors.length) return [];

  const repos = await getUserRepos(owner);
  if (!repos.length) return [];

  const results = [];

  for (const repo of repos) {
    if (repo === targetRepo) continue;

    const contributors = await getContributors(repo);

    const shared = countShared(targetContributors, contributors);

    results.push({
      repo,
      sharedContributors: shared,
    });
  }

  return results
    .sort((a, b) => b.sharedContributors - a.sharedContributors)
    .slice(0, 5);
}
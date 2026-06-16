const GITHUB = 'https://api.github.com';

async function fetchJSON(url) {
  const res = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'lab-app',
    },
  });

  if (!res.ok) return null;
  return res.json();
}

async function getContributors(repo) {
  const data = await fetchJSON(
    `${GITHUB}/repos/${repo}/contributors?per_page=100`,
  );
  return Array.isArray(data) ? data.length : 0;
}

async function getUserRepos(username) {
  const data = await fetchJSON(
    `${GITHUB}/users/${username}/repos?per_page=100`,
  );
  return Array.isArray(data) ? data.map((r) => r.full_name) : [];
}

export async function getTopSharedRepos(repo) {
  if (!repo?.includes('/')) return [];

  const [owner] = repo.split('/');

  const repos = await getUserRepos(owner);

  if (!repos.length) return [];

  const results = [];

  for (const r of repos) {
    const count = await getContributors(r);

    results.push({
      repo: r,
      contributors: count,
    });
  }

  return results
    .filter(
      (r) => r.contributors > 20, // <-- тут можна міняти 100 / 300
    )
    .sort((a, b) => b.contributors - a.contributors)
    .slice(0, 5);
}

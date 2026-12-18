import { readFile, writeFile, mkdir } from 'node:fs/promises';

const account = 'ankit-kumar-khandelwal';
const repository = `${account}/tracernest-logger`;
const projectApi = 'https://tracernest.info/api/';
const githubApi = 'https://api.github.com/';
const output = new URL('../docs/data/', import.meta.url);
const count = value => Number.isSafeInteger(value) && value >= 0;
const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value));

async function json(base, path) {
  const github = base === githubApi;
  const headers = github ? { Accept: 'application/vnd.github+json', 'User-Agent': 'ankit-portfolio-stats' } : {};
  if (github && process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(base + path, { headers, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`${base + path} returned HTTP ${response.status}`);
  return response.json();
}

function downloads(value) {
  if (value?.timeZone !== 'UTC') return null;
  const { total, weekly } = value;
  if (!date(total?.start) || !date(total?.end) || total.start > total.end || !count(total.count)) return null;
  if (!date(weekly?.start) || weekly.end !== total.end || !count(weekly.count)) return null;
  if (Date.parse(weekly.end) - Date.parse(weekly.start) !== 6 * 86400000 || weekly.count > total.count) return null;
  return { total, weekly };
}

async function snapshot(file, loaders) {
  let previous = {};
  try {
    previous = JSON.parse(await readFile(new URL(file, output), 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const entries = Object.entries(loaders);
  const results = await Promise.allSettled(entries.map(([, load]) => load(previous)));
  let failures = 0;
  for (const [index, result] of results.entries()) {
    const [key] = entries[index];
    if (result.status === 'fulfilled') previous[key] = result.value;
    else {
      failures += 1;
      console.warn(`${file} · ${key}: ${result.reason.message}`);
    }
  }
  await writeFile(new URL(file, output), JSON.stringify(previous, null, 2) + '\n');
  return failures;
}

await mkdir(output, { recursive: true });
const downloadSnapshot = json(projectApi, 'stats.json').then(feed => {
  if (feed.schemaVersion !== 1 || feed.package !== 'tracernest-logger') throw new Error('Unexpected TracerNest stats feed');
  const result = downloads(feed.metrics?.npmDownloads?.value);
  if (!result) throw new Error('Missing valid download counts');
  return result;
});

const failures = await Promise.all([
  snapshot('tracernest.json', {
    downloads: async previous => {
      const current = await downloadSnapshot;
      return previous.downloads?.total.end > current.total.end ? previous.downloads : current;
    },
    history: async previous => {
      const feed = await json(projectApi, 'stats-history.json');
      if (feed.schemaVersion !== 1 || !Array.isArray(feed.entries)) throw new Error('Unexpected history feed');
      const current = await downloadSnapshot.catch(() => previous.downloads);
      const points = new Map((previous.history ?? []).map(point => [point.date, point.count]));
      for (const entry of feed.entries) {
        const total = entry.metrics?.npmDownloads?.value?.total;
        if (total && current && total.start === current.total.start && date(total.end) && count(total.count)) {
          points.set(total.end, total.count);
        }
      }
      if (current) points.set(current.total.end, current.total.count);
      return [...points].sort(([left], [right]) => left.localeCompare(right)).slice(-90)
        .map(([day, amount]) => ({ date: day, count: amount }));
    },
    repository: async () => {
      const repo = await json(githubApi, `repos/${repository}`);
      if (!count(repo.stargazers_count) || !count(repo.forks_count)) throw new Error('Missing repository counts');
      return { stars: repo.stargazers_count, forks: repo.forks_count, checked: new Date().toISOString() };
    },
    release: async () => {
      const release = await json(githubApi, `repos/${repository}/releases/latest`);
      if (!release.tag_name) throw new Error('Missing GitHub release tag');
      return { tag: release.tag_name, title: release.name, date: release.published_at, notes: (release.body ?? '').slice(0, 6000) };
    },
    contributors: async () => {
      const result = await json(githubApi, `repos/${repository}/contributors?per_page=30`);
      if (!Array.isArray(result)) throw new Error('Unexpected contributors response');
      return result.map(person => ({ login: person.login, contributions: person.contributions }));
    }
  }),
  snapshot('activity.json', {
    events: async () => {
      const events = await json(githubApi, `users/${account}/events/public?per_page=15`);
      if (!Array.isArray(events)) throw new Error('Unexpected public events response');
      return { checked: new Date().toISOString(), items: events.map(event => ({
        type: event.type, repository: event.repo.name, date: event.created_at
      })) };
    },
    repositories: async () => {
      const repos = await json(githubApi, `users/${account}/repos?sort=pushed&per_page=10`);
      if (!Array.isArray(repos)) throw new Error('Unexpected repository response');
      return { checked: new Date().toISOString(), items: repos.map(repo => ({
        name: repo.name, description: repo.description, pushed: repo.pushed_at
      })) };
    }
  })
]);

const stats = JSON.parse(await readFile(new URL('tracernest.json', output), 'utf8'));
const achievementFile = new URL('../docs/api/v1/achievements', import.meta.url);
if (stats.downloads?.total) {
  const achievements = JSON.parse(await readFile(achievementFile, 'utf8'));
  const adoption = achievements.data.find(entry => entry.latest === 'data/tracernest.json');
  if (adoption) {
    adoption.value = stats.downloads.total.count;
    adoption.through = stats.downloads.total.end;
    await writeFile(achievementFile, JSON.stringify(achievements, null, 2) + '\n');
  }
}

if (failures.some(Boolean)) {
  console.warn('A refresh was incomplete. Available saved values were retained.');
  process.exitCode = 1;
}

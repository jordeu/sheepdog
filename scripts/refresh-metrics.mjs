import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { eligible, reviewedTools, snapshot } from './catalog.mjs';
import { inspectRepositories, readHistories } from './github.mjs';

const DAY = 86_400_000;
const day = (time) => new Date(time).toISOString().slice(0, 10);

// Only distributions linked from the projects' install instructions and checked
// against the repository field of each npm package are eligible.
export const PACKAGES = {
  acpx: 'acpx',
  'agent-worktree': 'agent-worktree',
  agentbox: 'agentbox-app',
  agentrq: '@agentrq/agentrq-ws',
  agor: 'agor-live',
  'ai-devkit': 'ai-devkit',
  beads: '@beads/bd',
  botmux: 'botmux',
  cezar: '@open-mercato/cezar',
  'claude-codex-bridge': '@seemseam/ccb',
  claudecodeui: '@cloudcli-ai/cloudcli',
  claudexor: 'claudexor',
  'claw-orchestrator': '@enderfga/claw-orchestrator',
  clideck: 'clideck',
  codekanban: 'codekanban',
  compozy: '@compozy/cli',
  'concord-mcp': '@concord-ai/concord-mcp',
  cospan: 'cospan',
  cyrus: 'cyrus-ai',
  'destinydw-agent-factory': '@destinydw/agent-factory',
  devchain: 'devchain-cli',
  dispatch: '@dispatch-foo/mcp',
  dmux: 'dmux',
  groundcrew: '@clipboard-health/groundcrew',
  happier: '@happier-dev/cli',
  happy: 'happy',
  kandev: 'kandev',
  lody: 'lody',
  looptroop: 'looptroop',
  mjolnir: '@brokkai/mjolnir',
  mulmoterminal: 'mulmoterminal',
  'oh-my-claudecode': 'oh-my-claude-sisyphus',
  'oh-my-codex': 'oh-my-codex',
  'open-walnut': 'open-walnut',
  openhands: '@openhands/agent-canvas',
  ordewell: 'ordewell',
  pandacode: 'pandacode',
  pane: 'runpane',
  paperclip: 'paperclipai',
  paseo: '@getpaseo/cli',
  'pi-herdsman': 'pi-herdsman',
  'pi-subagents': '@tintinweb/pi-subagents',
  propr: 'propr-cli',
  'ralph-orchestrator': '@ralph-orchestrator/ralph-cli',
  ramulus: 'ramulus-ai',
  relay: 'agent-relay',
  rove: '@sma1lboy/rove',
  ruflo: 'ruflo',
  slayzone: '@slayzone/cli',
  t3code: 't3',
  tlbx: '@tlbx-ai/midterm',
  'vibe-kanban': 'vibe-kanban',
  vicoa: '@vicoa/cli',
  wisp: 'wisp-agents',
  yylo: '@yylo/cli',
  zeroshot: '@the-open-engine-company/zeroshot'
};

export function activityWindow(now) {
  const end = Date.parse(day(now));
  return { start: day(end - 28 * DAY), end: day(end - DAY) };
}

function account(user) {
  return user?.type === 'User' && user.id && !user.login?.endsWith('[bot]') ? user.id : null;
}

export function summarizeActivity({ start, end }, commits, issues) {
  const daily = Array(28).fill(0);
  const authors = new Set(),
    openers = new Set(),
    seen = new Set();
  for (const row of commits) {
    const timestamp = Date.parse(row.commit?.committer?.date);
    if (!row.sha || !Number.isFinite(timestamp)) throw new Error('Invalid GitHub commit');
    const index = Math.floor((timestamp - Date.parse(start)) / DAY);
    if (index < 0 || index >= daily.length || seen.has(row.sha)) continue;
    seen.add(row.sha);
    daily[index]++;
    if (account(row.author)) authors.add(account(row.author));
  }
  for (const row of issues) {
    if (!row.created_at) throw new Error('Invalid GitHub issue timestamp');
    const created = day(row.created_at);
    if (created >= start && created <= end && account(row.user)) openers.add(account(row.user));
  }
  return {
    start,
    end,
    daily,
    commits: seen.size,
    activeDays: daily.filter(Boolean).length,
    authors: authors.size,
    openers: openers.size,
    participants: new Set([...authors, ...openers]).size
  };
}

// A single, clearly identified release is a useful signal for projects that
// distribute downloads outside npm. Skip update manifests, signatures and hashes.
export function releaseDownloads(release) {
  const files = (release?.assets || []).filter(
    (a) =>
      a.state === 'uploaded' &&
      Number.isSafeInteger(a.download_count) &&
      a.download_count >= 0 &&
      !/^(?:source\.|kandev-browser-demo\.)/i.test(a.name) &&
      /(?:\.(?:zip|tar\.(?:gz|xz|zst)|exe|dmg|msi|deb|rpm|appimage|apk|pkg)|^agentapi-(?:darwin|linux)-(?:amd64|arm64))$/i.test(
        a.name
      )
  );
  return files.length ? files.reduce((total, a) => total + a.download_count, 0) : null;
}

async function packageDownloads(name, window, fetcher) {
  if (!name) return null;
  const { start, end } = window;
  // Never send GitHub credentials to a package registry.
  const response = await fetcher(`https://api.npmjs.org/downloads/point/${start}:${end}/${name}`, {
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error(`npm HTTP ${response.status}`);
  const result = await response.json();
  if (
    result.package !== name ||
    result.start !== start ||
    result.end !== end ||
    !Number.isSafeInteger(result.downloads) ||
    result.downloads < 0
  )
    throw new Error('Incomplete npm snapshot');
  return result.downloads;
}

export async function refreshToolMetrics(
  tool,
  { fetcher = fetch, token = '', now = new Date().toISOString(), history } = {}
) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'Sheepdog-directory' };
  if (token) headers.Authorization = `Bearer ${token}`;
  async function request(path) {
    const response = await fetcher(`https://api.github.com/repos/${tool.repository}${path}`, {
      headers,
      signal: AbortSignal.timeout(45000)
    });
    if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
    const next = /<([^>]+)>;\s*rel="next"/.exec(response.headers?.get('link') || '')?.[1];
    return { data: await response.json(), next };
  }
  async function pages(path, enough = () => false, project = (row) => row) {
    const items = [];
    let url = path;
    for (let page = 1; page <= 1000; page++) {
      const { data, next } = await request(url);
      if (!Array.isArray(data)) throw new Error('Invalid GitHub list');
      items.push(...data.map(project));
      if (!next || enough(data)) return items;
      // Use GitHub's cursor for changing lists. Only take pagination parameters
      // from the Link header, never redirect the authorization header.
      const cursor = new URL(next).searchParams.get('after');
      url = path + '&page=' + (page + 1) + (cursor ? '&after=' + encodeURIComponent(cursor) : '');
    }
    throw new Error('GitHub pagination limit reached');
  }
  try {
    if (history?.error) throw new Error(history.error);
    let { stars, forks, created, commit, head } = tool.metrics;
    if (!history) {
      // Single-tool refreshes can also use GitHub's REST API directly.
      const { data: repo } = await request('');
      if (!repo.default_branch) throw new Error('Missing default branch');
      const { data: tip } = await request(`/commits/${encodeURIComponent(repo.default_branch)}`);
      stars = repo.stargazers_count;
      forks = repo.forks_count ?? null;
      created = repo.created_at;
      commit = tip?.commit?.committer?.date;
      head = tip?.sha;
    }
    const window = activityWindow(now);
    const since = window.start + 'T00:00:00Z',
      until = window.end + 'T23:59:59Z';
    if (
      !Number.isSafeInteger(stars) ||
      stars < 0 ||
      !Number.isFinite(Date.parse(created)) ||
      !/^[a-f0-9]{40}$/.test(head) ||
      !Number.isFinite(Date.parse(commit))
    )
      throw new Error('Incomplete GitHub repository metadata');
    // A draft can be published out of creation order. Check every page so
    // older prereleases cannot hide a recent stable release or its assets.
    const releases = await pages(
      '/releases?per_page=100',
      undefined,
      ({ draft, tag_name, prerelease, published_at, assets }) => {
        if (!draft && (!tag_name || !Number.isFinite(Date.parse(published_at))))
          throw new Error('Invalid GitHub release');
        return { draft, tag_name, prerelease, published_at, downloads: releaseDownloads({ assets }) };
      }
    );
    const published = releases
      .filter((r) => !r.draft && r.published_at)
      .sort((a, b) => b.published_at.localeCompare(a.published_at));
    const latest = published[0];
    const stable = published.find((r) => !r.prerelease);
    const downloads = stable?.downloads != null ? stable : null;
    const recent = published.filter(
      (r) => day(r.published_at) >= window.start && day(r.published_at) <= window.end
    );
    // Pin pagination to one default-branch head, even while the repo is busy.
    const commits =
      history?.commits ??
      (await pages(
        `/commits?sha=${encodeURIComponent(head)}&since=${since}&until=${until}&per_page=100`,
        undefined,
        ({ sha, commit, author }) => ({
          sha,
          commit: { committer: { date: commit?.committer?.date } },
          author
        })
      ));
    const issues =
      history?.issues ??
      (await pages(
        `/issues?state=all&sort=created&direction=desc&since=${since}&per_page=100`,
        (rows) => rows.some((r) => r.created_at < since),
        ({ created_at, user }) => ({ created_at, user })
      ));
    const activity = {
      ...summarizeActivity(window, commits, issues),
      releases: recent.length,
      prereleases: recent.filter((r) => r.prerelease).length
    };
    const npmPackage = Object.hasOwn(PACKAGES, tool.id) ? PACKAGES[tool.id] : null;
    const npmDownloads = await packageDownloads(npmPackage, window, fetcher);
    return {
      stars,
      forks,
      created,
      commit,
      head,
      release: latest?.published_at || null,
      releaseTag: latest?.tag_name || null,
      prerelease: latest?.prerelease || false,
      releaseStatus: latest ? 'published' : 'none',
      activity,
      npmPackage,
      npmDownloads,
      binaryDownloads: downloads?.downloads ?? null,
      binaryRelease: downloads?.tag_name || null,
      binaryPublished: downloads?.published_at || null,
      fetchedAt: now,
      error: null,
      attemptedAt: now
    };
  } catch (error) {
    return { ...tool.metrics, error: error.message, attemptedAt: now };
  }
}

// Check eligibility before loading charts. A registry or release API outage
// must not veto an otherwise eligible tool or restore an expired one.
export async function refreshCatalog(
  catalog,
  { fetcher = fetch, token, clock = () => new Date().toISOString(), log = () => {} } = {}
) {
  if (!token) throw new Error('Set GITHUB_TOKEN or GH_TOKEN to refresh the directory.');
  const now = clock();
  const options = { fetcher, token };
  const reviewed = reviewedTools(structuredClone(catalog));
  const repositories = await inspectRepositories(reviewed, options);
  const candidates = [];
  let checked = 0;
  for (const tool of reviewed) {
    const repo = repositories.get(tool.id);
    if (repo.error) {
      tool.metrics = { ...tool.metrics, error: repo.error, attemptedAt: clock() };
      log(`${tool.id}: ${repo.error}. Retaining the dated snapshot.`);
      continue;
    }
    checked++;
    tool.sourceAvailable = !repo.unavailable;
    if (tool.sourceAvailable) {
      tool.metrics = { ...tool.metrics, ...repo, attemptedAt: clock() };
      if (eligible(tool, clock())) candidates.push(tool);
    }
  }
  if (!checked) throw new Error('No repositories could be checked. Catalog left unchanged.');
  log(`Checked ${checked} repositories. Loading activity for ${candidates.length} tools.`);
  const histories = await readHistories(candidates, activityWindow(now), options);
  for (const tool of candidates) {
    const history = histories.get(tool.id);
    const metrics = await refreshToolMetrics(tool, { ...options, now, history });
    const attemptedAt = clock();
    tool.metrics = { ...metrics, attemptedAt, ...(!metrics.error ? { fetchedAt: attemptedAt } : {}) };
    log(`${tool.id}: ${metrics.error ? metrics.error + '. Retaining previous activity.' : 'refreshed.'}`);
  }
  return snapshot({ ...catalog, tools: reviewed, dormant: [] }, clock());
}

// Respect the server's reset time on busy days. All requests are serialized,
// and no GitHub credentials are sent to the package registry.
async function fetchWithRetry(url, options) {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(60000) });
    if (attempt === 2 || ![403, 429, 502, 503, 504].includes(response.status)) return response;
    const reset =
      response.headers.get('x-ratelimit-remaining') === '0' && response.headers.get('x-ratelimit-reset');
    const backoff = reset
      ? Number(reset) * 1000 - Date.now() + 2000
      : Number(response.headers.get('retry-after')) * 1000;
    if (response.status === 403 && !backoff) return response;
    await response.body?.cancel();
    await delay(Math.min(3700000, Math.max(backoff || 0, (attempt + 1) * 5000)));
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const path = new URL('../data/catalog.json', import.meta.url);
  const catalog = JSON.parse(await readFile(path, 'utf8'));
  const refreshed = await refreshCatalog(catalog, {
    token: process.env.GITHUB_TOKEN || process.env.GH_TOKEN,
    fetcher: fetchWithRetry,
    log: console.log
  });
  await writeFile(path, JSON.stringify(refreshed, null, 2) + '\n');
  const stale = refreshed.tools.filter((t) => t.metrics.error).length;
  console.log(
    `Listed ${refreshed.tools.length} tools, ${stale} with previous activity. Retained ${refreshed.dormant.length} inactive reviews.`
  );
}

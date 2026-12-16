import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activityWindow,
  summarizeActivity,
  releaseDownloads,
  refreshToolMetrics
} from '../scripts/refresh-metrics.mjs';

const now = '2026-01-03T19:58:10Z';
const window = activityWindow(now);
const user = (id, fields = {}) => ({ id, type: 'User', login: 'user' + id, ...fields });
const commit = (sha, date, author) => ({ sha, commit: { committer: { date } }, author });
const issue = (created_at, user) => ({ created_at, user });
const asset = (name, download_count, state = 'uploaded') => ({ name, download_count, state });

test('windows include exactly four complete UTC weeks, through leap days and year changes', () => {
  assert.deepEqual(window, { start: '2025-12-06', end: '2026-01-02' });
  assert.deepEqual(activityWindow('2024-03-01T00:00:00Z'), { start: '2024-02-02', end: '2024-02-29' });
  assert.deepEqual(activityWindow('2026-01-04T00:05:00+02:00'), window);
});

test('deduplicate commits and participants across sources and dates while counting bot commits', () => {
  const first = '2025-12-06T00:00:00Z',
    last = '2026-01-02T23:59:59Z';
  const commits = [
    commit('a', first, user(1)),
    commit('a', first, user(1)),
    commit('b', first, user(1, { login: 'renamed' })),
    commit('c', last, user(2)),
    commit('d', last, null),
    commit('e', last, user(4, { type: 'Bot' })),
    commit('f', now, user(5)),
    commit('g', '2025-12-05T23:59:59Z', user(6))
  ];
  const issues = [
    issue(last, user(2)),
    issue(last, user(3)),
    issue(first, user(3)),
    issue(now, user(5)),
    issue(first, user(4, { login: 'example[bot]' }))
  ];
  const a = summarizeActivity(window, commits, issues);
  assert.deepEqual(a.daily, [2, ...Array(26).fill(0), 3]);
  assert.equal(a.commits, 5);
  assert.equal(a.activeDays, 2);
  assert.equal(a.participants, 3);
  assert.equal(a.authors, 2);
  assert.equal(a.openers, 2);
  assert.throws(() => summarizeActivity(window, [commit('bad', 'not-a-date', null)], []));
  assert.throws(() => summarizeActivity(window, [], [{ user: user(4) }]));
});

test('release assets exclude checksums, source bundles, demo builds and incomplete uploads', () => {
  assert.equal(releaseDownloads(), null);
  assert.equal(releaseDownloads({ assets: [asset('latest.yml', 1000)] }), null);
  assert.equal(releaseDownloads({ assets: [asset('installer.dmg', 0)] }), 0);
  assert.equal(
    releaseDownloads({
      assets: [
        asset('app.dmg', 3),
        asset('linux.tar.gz', 9),
        asset('agentapi-linux-arm64', 1),
        asset('app.msi', 2),
        asset('app.exe.sha256', 9),
        asset('source.zip', 10),
        asset('kandev-browser-demo.zip', 12),
        asset('setup.exe', 200, 'pending'),
        asset('setup.exe', -1)
      ]
    }),
    15
  );
});

const previous = {
  stars: 7,
  fetchedAt: '2025-11-15T12:00:00Z',
  release: '2025-09-11T00:00:00Z',
  activity: { commits: 12 }
};
const tool = { id: 'paseo', repository: 'example/catalog', metrics: previous };
const head = 'c'.repeat(40);
const response = (data, link = '') => ({
  ok: true,
  status: 200,
  headers: { get: (key) => (key === 'link' ? link : null) },
  json: async () => data
});
const page = (rows, cursor = '') =>
  response(
    rows,
    `<https://api.github.com/repos/example/catalog/list?per_page=100&page=2${cursor}>; rel="next"`
  );
const release = (tag_name, day, prerelease = false, assets = []) => ({
  tag_name,
  published_at: day + 'T00:00:00Z',
  prerelease,
  draft: false,
  assets
});
const snapshot = (override = () => null) => {
  const calls = [];
  const fetcher = async (url, options) => {
    const u = new URL(url),
      path = u.pathname.replace('/repos/' + tool.repository, '');
    calls.push({ path, options, u });
    const alternate = override(path, u);
    if (alternate) return alternate;
    if (u.hostname === 'api.npmjs.org')
      return response({ package: '@getpaseo/cli', ...window, downloads: 121 });
    if (path === '')
      return response({
        default_branch: 'main',
        stargazers_count: 192,
        forks_count: 32,
        created_at: '2025-03-01T00:00:00Z'
      });
    if (path === '/commits/main') return response(commit(head, '2026-01-02T07:11:12Z', user(1)));
    const second = u.searchParams.get('page') === '2';
    if (path === '/releases')
      return second
        ? response([
            release('v2', '2025-12-31', false, [asset('setup.exe', 41)]),
            release('v1', '2025-06-03')
          ])
        : page([release('v3-beta', '2026-01-02', true, [asset('setup.exe', 53)]), { draft: true }]);
    if (path === '/commits')
      return second
        ? response([commit('h', '2025-12-10', user(2))])
        : page([commit('g', '2026-01-01', user(3))]);
    if (path === '/issues')
      return second
        ? response([issue('2025-12-26', user(3)), issue('2025-11-30', user(7))])
        : page([issue('2026-01-01', user(1))], '&after=cursor%2Babc');
    throw new Error('Unexpected request');
  };
  return { fetcher, calls };
};

test('refresh pins the head, follows pages and cursors, and keeps prereleases separate from stable downloads', async () => {
  const { fetcher, calls } = snapshot();
  const metrics = await refreshToolMetrics(tool, { fetcher, now, token: 'example' });
  assert.equal(metrics.error, null);
  assert.equal(metrics.stars, 192);
  assert.equal(metrics.head, head);
  assert.equal(metrics.activity.commits, 2);
  assert.equal(metrics.activity.participants, 3);
  assert.equal(metrics.activity.releases, 2);
  assert.equal(metrics.activity.prereleases, 1);
  assert.equal(metrics.releaseTag, 'v3-beta');
  assert.equal(metrics.binaryRelease, 'v2');
  assert.equal(metrics.binaryDownloads, 41);
  assert.equal(metrics.npmDownloads, 121);
  const github = calls.filter((c) => c.u.hostname === 'api.github.com');
  assert(github.every((c) => c.options.headers.Authorization === 'Bearer example'));
  assert(
    github
      .filter((c) => c.path === '/commits')
      .every(
        (c) =>
          c.u.searchParams.get('sha') === head && c.u.searchParams.get('until') === '2026-01-02T23:59:59Z'
      )
  );
  assert(github.some((c) => c.path === '/issues' && c.u.searchParams.get('after') === 'cursor+abc'));
  const npm = calls.at(-1);
  assert.equal(npm.u.href, 'https://api.npmjs.org/downloads/point/2025-12-06:2026-01-02/@getpaseo/cli');
  assert.equal(npm.options.headers, undefined);
});

test('do not silently substitute an old binary release or count unpublished items', async () => {
  const { fetcher } = snapshot((path) =>
    path === '/releases'
      ? response([
          release('latest', '2026-01-01'),
          release('old', '2025-12-25', false, [asset('old.zip', 45)]),
          { ...release('draft', '2026-01-02'), draft: true }
        ])
      : null
  );
  const result = await refreshToolMetrics({ ...tool, id: 'unlisted' }, { fetcher, now });
  assert.equal(result.error, null);
  assert.equal(result.binaryDownloads, null);
  assert.equal(result.binaryRelease, null);
  assert.equal(result.npmDownloads, null);
  assert.equal(result.activity.releases, 2);
});

test('invalid or incomplete snapshots keep the last successful figures and window as one unit', async () => {
  for (const [badPath, reply] of [
    ['/commits/main', response(commit(null, now, user(9)))],
    ['/issues', { ok: false, status: 403 }],
    ['/releases', response([{}])],
    ['/commits', response({ error: 'truncated' })],
    [
      '/downloads/point/2025-12-06:2026-01-02/@getpaseo/cli',
      response({ package: 'other', downloads: 40, ...window })
    ]
  ]) {
    const { fetcher } = snapshot((path) => (path === badPath ? reply : null));
    const result = await refreshToolMetrics(tool, { fetcher, now });
    assert(result.error, badPath);
    const { error, attemptedAt, ...retained } = result;
    assert.equal(attemptedAt, now);
    assert.deepEqual(retained, previous);
  }
});

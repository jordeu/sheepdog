import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { eligible, reviewedTools, snapshot, publishedCatalog } from '../scripts/catalog.mjs';
import { refreshCatalog } from '../scripts/refresh-metrics.mjs';
import { inspectRepositories, readHistories } from '../scripts/github.mjs';
import { parseRoute, routeURL, toolPage, PAGE_SIZE, sourceURL, newDirectory } from '../site/assets/model.js';
import { rankFeatures } from '../site/assets/discovery.js';

const now = '2026-03-01T10:00:00.000Z';
const clock = () => now;
const token = 'example';
const checked = 'f'.repeat(40);
const head = 'c'.repeat(40);
const date = '2026-02-28T07:00:00Z';
const monthAgo = '2026-01-30T10:00:00.000Z';
const old = '2026-01-30T09:59:59.999Z';
const feature = 'git.changes.diff';
const proof = { path: 'src/[[...panel]]/code #2.ts', line: 42, end: 48 };
const sample = (id, commit = date) => ({
  id,
  name: id,
  repository: 'example/' + id,
  sourceAvailable: true,
  audit: { commit: checked, method: 'source-inspection' },
  capabilities: { [feature]: [{ status: 'yes', evidence: [proof] }] },
  status: 'archived',
  form: 'plugin',
  license: { name: 'Custom', osi: false },
  metrics: {
    stars: 0,
    commit,
    fetchedAt: '2026-01-01T00:00:00Z',
    head: checked,
    activity: { commits: 12, openers: 2, releases: 1 }
  }
});
const metadata = {
  source: { byteSize: 700 },
  isPrivate: false,
  isDisabled: false,
  stargazerCount: 0,
  forkCount: 0,
  createdAt: '2025-01-01T00:00:00Z',
  defaultBranchRef: { target: { oid: head, committedDate: date } }
};
const page = (nodes, endCursor = null) => ({
  nodes,
  pageInfo: { hasNextPage: !!endCursor, endCursor }
});
const graph = (data, errors = []) => Response.json({ data, errors });

test('a public, inspected tool qualifies through exactly 30 days irrespective of license, stars or form', () => {
  for (const [timestamp, expected] of [
    [monthAgo, true],
    [old, false],
    [now, true],
    ['2026-03-01T10:00:00.001Z', false],
    ['invalid', false],
    [null, false]
  ]) {
    assert.equal(eligible(sample('project', timestamp), now), expected);
  }
  assert(!eligible({ ...sample('hidden'), sourceAvailable: false }, now));
  assert(!eligible({ ...sample('unverified'), audit: { commit: 'x' } }, now));
  assert(!eligible({ ...sample('unverified'), audit: { method: 'documentation', commit: checked } }, now));
  assert.throws(() => snapshot({ tools: [] }, 'invalid'));
});

test('public exports contain only eligible reviews and recompute totals when an old project returns', () => {
  const x = sample('old', old);
  x.capabilities = { extra: [{ status: 'yes' }], absent: [{ status: 'no' }] };
  const reviewed = snapshot({ tools: [x, sample('new')] }, now);
  const published = publishedCatalog(reviewed);
  assert(!Object.hasOwn(published, 'dormant'));
  assert.deepEqual(
    published.tools.map((t) => t.id),
    ['new']
  );
  assert.deepEqual(published.capabilityAudit, { facts: 1, populated: 1 });
  reviewed.dormant[0].metrics.commit = now;
  const returned = snapshot(reviewed, now);
  assert.deepEqual(
    returned.tools.map((t) => t.id),
    ['new', 'old']
  );
  assert.deepEqual(returned.capabilityAudit, { facts: 3, populated: 2 });
  assert.equal(returned.dormant.length, 0);
});

test('the expanded catalog includes a pinned Kamacu review and has consistent activity and feature counts', async () => {
  const input = JSON.parse(await readFile(new URL('../data/catalog.json', import.meta.url), 'utf8'));
  const all = reviewedTools(input);
  assert(all.length > 100);
  const kamacu = all.find((tool) => tool.repository === 'jordeu/kamacu');
  assert.equal(kamacu.id, 'kamacu');
  for (const id of ['workspaces.runtime.worktree', 'tasks.organization.board', 'attention.channels.inbox'])
    assert(kamacu.capabilities[id].some((fact) => fact.status === 'yes' && fact.evidence.length));
  const output = publishedCatalog(input);
  assert.deepEqual(output.tools, input.tools);
  assert.equal(rankFeatures(output.tools).length, input.capabilityAudit.populated);
  assert(output.tools.every((t) => eligible(t, input.activityCheckedAt)));
  assert(input.dormant.every((t) => !eligible(t, input.activityCheckedAt)));
  assert.equal(
    sourceURL(sample('demo'), proof),
    `https://github.com/example/demo/blob/${checked}/src/%5B%5B...panel%5D%5D/code%20%232.ts#L42-L48`
  );
});

test('private, missing, empty and disabled repositories are hidden, transient responses are distinguished', async () => {
  const tools = ['ok', 'private', 'removed', 'file', 'empty', 'disabled', 'unreadable'].map((id) =>
    sample(id)
  );
  const fetcher = async (url, opts) => {
    assert.equal(url, 'https://api.github.com/graphql');
    assert.equal(opts.headers.Authorization, 'Bearer example');
    const { query } = JSON.parse(opts.body);
    assert(query.includes(checked + ':' + proof.path));
    return graph(
      {
        r0: metadata,
        r1: { ...metadata, isPrivate: true },
        r2: null,
        r3: { ...metadata, source: null },
        r4: { ...metadata, defaultBranchRef: null },
        r5: { ...metadata, isDisabled: true },
        r6: null
      },
      [
        { type: 'NOT_FOUND', path: ['r2'] },
        { type: 'INTERNAL', path: ['r6'] }
      ]
    );
  };
  const result = await inspectRepositories(tools, { fetcher, token });
  assert.equal(result.get('ok').head, head);
  for (const t of tools.slice(1, -1)) assert(result.get(t.id).unavailable);
  assert(result.get('unreadable').error);
  assert(!result.get('unreadable').unavailable);
});

test('the refresh checks dormant records, keeps pins and restores a returning project despite chart failures', async () => {
  const original = { tools: [sample('disabled'), sample('expired')], dormant: [sample('back', old)] };
  const fetcher = async (url, opts) => {
    const { query } = JSON.parse(opts.body);
    if (query.includes('isPrivate')) {
      assert(query.includes('name:"back"'));
      return graph({
        r0: { ...metadata, isDisabled: true },
        r1: { ...metadata, defaultBranchRef: { target: { oid: head, committedDate: old } } },
        r2: metadata
      });
    }
    assert(query.includes(head));
    assert(!query.includes('name:"disabled"') && !query.includes('name:"expired"'));
    return new Response(null, { status: 403 });
  };
  const output = await refreshCatalog(original, { token, fetcher, clock });
  assert.deepEqual(
    output.tools.map((t) => t.id),
    ['back']
  );
  assert.equal(output.tools[0].audit.commit, checked);
  assert.equal(output.tools[0].metrics.commit, date);
  assert.equal(output.tools[0].metrics.activity.commits, 12);
  assert.equal(output.tools[0].metrics.fetchedAt, original.dormant[0].metrics.fetchedAt);
  assert.match(output.tools[0].metrics.error, /403/);
  assert.equal(output.dormant[0].sourceAvailable, false);
  assert.equal(original.dormant[0].metrics.commit, old);
});

test('batched histories follow opaque cursors, distinguish issue and PR authors and stop at older records', async () => {
  const human = { __typename: 'User', login: 'someone', id: 'human1' };
  const row = { oid: 'oid1', committedDate: date, author: { user: human } };
  const issue = { createdAt: date, author: human };
  const item = sample('project');
  item.metrics.head = head;
  let calls = 0;
  const fetcher = async (url, opts) => {
    const { query } = JSON.parse(opts.body);
    assert(query.includes(head));
    assert(query.includes('since:"2026-02-01T00:00:00Z"'));
    if (calls++ === 0) {
      assert(query.includes('pullRequests') && query.includes('issues'));
      return graph({
        r0: { object: { records: page([row], 'cursor+1') } },
        r1: { records: page([issue, { ...issue, createdAt: old }], 'older') },
        r2: { records: page([{ ...issue, author: { ...human, id: 'human2' } }]) }
      });
    }
    assert(query.includes('after:"cursor+1"'));
    assert(!query.includes('issues') && !query.includes('pullRequests'));
    return graph({ r0: { object: { records: page([{ ...row, oid: 'oid2' }]) } } });
  };
  const result = (
    await readHistories([item], { start: '2026-02-01', end: '2026-02-28' }, { fetcher, token })
  ).get(item.id);
  assert.equal(calls, 2);
  assert.equal(result.commits.length, 2);
  assert.deepEqual(
    result.issues.map((row) => row.user.id),
    ['human1', 'human2']
  );
});

test('an all-failed source check cannot overwrite the previous catalog', async () => {
  const original = { tools: [sample('project')] };
  await assert.rejects(
    refreshCatalog(original, {
      token,
      clock,
      fetcher: async () => {
        throw new Error('offline');
      }
    }),
    /No repositories could be checked/
  );
  await assert.rejects(refreshCatalog(original, { clock }), /GITHUB_TOKEN/);
  assert.deepEqual(original, { tools: [sample('project')] });
});

test('tool pages clamp saved positions, allow all rows and keep feature columns independent', () => {
  const input = Array.from({ length: PAGE_SIZE * 3 + 2 }, (_, index) => index);
  const state = parseRoute('#/browse?view=matrix&page=2&start=10');
  assert.equal(state.toolPage, 2);
  assert.equal(state.matrixIndex, 10);
  assert.deepEqual(parseRoute(routeURL(state)), state);
  assert.equal(newDirectory(state).toolPage, 1);
  assert.equal(toolPage(input, 2).rows[0], PAGE_SIZE);
  assert.equal(toolPage(input, 999).rows.length, 2);
  assert.deepEqual(toolPage([], 10).rows, []);
  assert.deepEqual(toolPage(input, 'all').rows, input);
  assert.equal(parseRoute('#/browse?page=all').toolPage, 'all');
  for (const value of ['0', '-1', '1.8', 'Infinity', 'nonsense'])
    assert.equal(parseRoute('#/browse?page=' + value).toolPage, 1);
});

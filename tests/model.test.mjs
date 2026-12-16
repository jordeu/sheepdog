import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  parseRoute,
  routeURL,
  filterTools,
  sortTools,
  evaluateTool,
  recommend
} from '../site/assets/model.js';
import { refreshToolMetrics } from '../scripts/refresh-metrics.mjs';

import { reviewedTools } from '../scripts/catalog.mjs';

// Historical reviews remain useful test fixtures as projects enter and leave the directory.
const tools = reviewedTools(JSON.parse(await readFile(new URL('../data/catalog.json', import.meta.url), 'utf8')));
const byId = (id) => tools.find((t) => t.id === id);

test('malformed chooser steps resolve to a valid whole step', () => {
  assert.equal(parseRoute('#/choose?step=0.5').step, 0);
  assert.equal(parseRoute('#/choose?step=-1').step, 0);
  assert.equal(parseRoute('#/choose?step=99').step, 7);
  assert.equal(parseRoute('#/choose?step=not-a-number').step, 0);
});

test('directory state and chooser answers survive URL round trips, including name-only columns', () => {
  const state = parseRoute(
    '#/browse?agents=codex&features=worktrees&categories=command&q=old+name&sort=stars&dir=desc&column=&compare=dmux&compare=hcom'
  );
  state.answers = {
    ...parseRoute('').answers,
    task: 'delegation',
    agents: ['codex', 'claude'],
    os: 'linux',
    interface: 'cli',
    execution: 'local',
    autonomy: 'assisted',
    features: ['communication'],
    includeArchived: true
  };
  state.page = 'choose';
  state.step = 7;
  assert.deepEqual(parseRoute(routeURL(state)), state);
});

test('categories use OR while agents and mandatory features require all values', () => {
  const state = parseRoute(
    '#/browse?categories=terminal&categories=command&agents=codex&agents=claude&features=worktrees&features=merge'
  );
  const found = filterTools(tools, state);
  assert(found.length > 0);
  assert(
    found.every(
      (t) =>
        t.categories.some((c) => ['terminal', 'command'].includes(c)) &&
        ['codex', 'claude'].every((id) => t.agents.some((a) => a.id === id)) &&
        t.features.worktrees.status === 'yes' &&
        t.features.merge.status === 'yes'
    )
  );
});

test('aliases are searchable, and search combines with requirements', () => {
  const state = parseRoute('#/browse?q=OMC&features=communication');
  assert.deepEqual(
    filterTools(tools, state).map((t) => t.id),
    ['oh-my-claudecode']
  );
  state.filters.features.push('scheduling');
  assert.equal(filterTools(tools, state).length, 0);
});

test('OSI-only uses the license property rather than source availability', () => {
  const restricted = structuredClone(tools[0]);
  restricted.license.osi = false;
  restricted.id = 'custom-source';
  const state = parseRoute('#/browse?osi=1');
  assert.deepEqual(filterTools([restricted, ...tools], state), tools.filter((t) => t.license.osi));
  state.osi = false;
  assert.equal(filterTools([restricted, ...tools], state).length, tools.length + 1);
});

test('missing metrics sort last in both directions, with stable alphabetical ties', () => {
  const inputs = [
    { name: 'Z', metrics: { stars: null } },
    { name: 'B', metrics: { stars: 10 } },
    { name: 'A', metrics: { stars: 10 } },
    { name: 'C', metrics: { stars: 1 } }
  ];
  assert.deepEqual(
    sortTools(inputs, 'stars', 'asc').map((t) => t.name),
    ['C', 'A', 'B', 'Z']
  );
  assert.deepEqual(
    sortTools(inputs, 'stars', 'desc').map((t) => t.name),
    ['A', 'B', 'C', 'Z']
  );
});

test('unknown mandatory capabilities never become confirmed matches', () => {
  const answers = parseRoute('').answers;
  answers.features = ['scheduling'];
  const result = evaluateTool(byId('claude-squad'), answers);
  assert.equal(result.isMatch, false);
  assert.equal(result.unknown[0].label, 'Scheduling');
  assert.equal(result.missing.length, 0);
});

test('attention notifications require evidence and remain distinct from agent communication', () => {
  const state = parseRoute('#/browse?features=attention');
  const found = filterTools(tools, state);
  assert.deepEqual(
    new Set(found.map((t) => t.id)),
    new Set(tools.filter((t) => t.features.attention.status === 'yes').map((t) => t.id))
  );
  assert(found.every((t) => t.features.attention.evidence.length > 0));
  const answers = parseRoute('').answers;
  answers.features = ['attention'];
  assert.equal(evaluateTool(byId('t3code'), answers).isMatch, true);
  const messagingOnly = evaluateTool(byId('hcom'), answers);
  assert.equal(messagingOnly.isMatch, false);
  assert.equal(messagingOnly.unknown[0].label, 'Attention notifications');
  const restored = parseRoute(routeURL({ ...state, answers }));
  assert.deepEqual(restored.answers.features, ['attention']);
  assert.deepEqual(restored.filters.features, ['attention']);
});

test('known missing and unknown requirements remain distinct', () => {
  const tool = structuredClone(byId('dmux'));
  tool.features.scheduling.status = 'no';
  const answers = parseRoute('').answers;
  answers.features = ['scheduling', 'communication'];
  const result = evaluateTool(tool, answers);
  assert.equal(result.missing[0].label, 'Scheduling');
  assert.equal(result.unknown[0].label, 'Agent communication');
});

test('archived projects are excluded from recommendations unless explicitly included', () => {
  const answers = parseRoute('').answers;
  assert(recommend(tools, answers).excluded >= 2);
  assert(!recommend(tools, answers).confirmed.some((r) => r.tool.status === 'archived'));
  answers.includeArchived = true;
  assert.equal(recommend(tools, answers).excluded, 0);
  assert(recommend(tools, answers).confirmed.some((r) => r.tool.id === '1code'));
});

test('intended task only orders fit and does not add hidden requirements', () => {
  const answers = parseRoute('').answers;
  answers.task = 'delivery';
  const r = recommend(tools, answers);
  assert.equal(r.possible.length, 0);
  assert(r.confirmed.every((x) => x.confirmed.length === 0));
  assert(r.confirmed[0].preferred.length >= r.confirmed.at(-1).preferred.length);
});

test('interface, operating system and execution are confirmed independently', () => {
  const answers = parseRoute('').answers;
  Object.assign(answers, {
    agents: ['codex'],
    os: 'linux',
    interface: 'tui',
    execution: 'local',
    features: ['worktrees']
  });
  assert.equal(evaluateTool(byId('dmux'), answers).isMatch, true);
  answers.interface = 'web';
  assert.equal(evaluateTool(byId('dmux'), answers).isMatch, false);
});

test('metric refresh failures preserve values, fetch time and feature evidence', async () => {
  const tool = structuredClone(tools[0]);
  const before = JSON.stringify(tool.audit);
  const result = await refreshToolMetrics(tool, {
    fetcher: async () => ({ ok: false, status: 403 }),
    now: '2026-11-12T00:00:00Z'
  });
  assert.equal(result.stars, tool.metrics.stars);
  assert.equal(result.fetchedAt, tool.metrics.fetchedAt);
  assert.equal(result.error, 'GitHub HTTP 403');
  assert.equal(JSON.stringify(tool.audit), before);
});

test('metric refresh chooses the latest published release, including a prerelease', async () => {
  const fetcher = async (url) => ({
    ok: true,
    status: 200,
    json: async () =>
      url.includes('/commits?') || url.includes('/issues?')
        ? []
        : url.includes('/commits/')
          ? { sha: 'a'.repeat(40), commit: { committer: { date: '2026-11-12T00:00:00Z' } } }
          : url.includes('/releases?')
            ? [
                { tag_name: 'v1', published_at: '2026-11-01T00:00:00Z', draft: false },
                { tag_name: 'v2-beta', published_at: '2026-11-10T00:00:00Z', draft: false, prerelease: true },
                { tag_name: 'draft', published_at: '2026-11-11T00:00:00Z', draft: true }
              ]
            : { default_branch: 'main', stargazers_count: 42, created_at: '2025-01-01T00:00:00Z' }
  });
  const result = await refreshToolMetrics(tools[0], { fetcher });
  assert.equal(result.stars, 42);
  assert.equal(result.releaseTag, 'v2-beta');
  assert.equal(result.releaseStatus, 'published');
});

test('a missing release is not confused with a failed release lookup', async () => {
  const base = async (url) =>
    url.includes('/releases?')
      ? { ok: true, status: 200, json: async () => [] }
      : {
          ok: true,
          status: 200,
          json: async () =>
            url.includes('/commits?') || url.includes('/issues?')
              ? []
              : url.includes('/commits/')
                ? { sha: 'a'.repeat(40), commit: { committer: { date: '2026-11-12T00:00:00Z' } } }
                : { default_branch: 'main', stargazers_count: 12, created_at: '2025-01-01T00:00:00Z' }
        };
  const result = await refreshToolMetrics(tools[0], { fetcher: base });
  assert.equal(result.release, null);
  assert.equal(result.releaseStatus, 'none');
  const failed = await refreshToolMetrics(tools[0], {
    fetcher: async (url) => (url.includes('/releases?') ? { ok: false, status: 500 } : base(url))
  });
  assert.equal(failed.release, tools[0].metrics.release);
  assert.equal(failed.error, 'GitHub HTTP 500');
});

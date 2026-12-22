import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { capabilityEvidence, capabilityResult, populatedFeatures } from '../site/assets/capabilities.js';
import {
  rankFeatures,
  toolHighlights,
  alternatives,
  relatedFeatures,
  matchesFeature,
  WORKFLOWS
} from '../site/assets/discovery.js';
import { comparisonFeatures } from '../site/assets/comparison.js';
import {
  LABELS,
  parseRoute,
  routeURL,
  sortTools,
  filterTools,
  guideSelection,
  guideMatrix,
  matrixCoverage,
  chooserSelection
} from '../site/assets/model.js';

import { reviewedTools } from '../scripts/catalog.mjs';

const catalog = JSON.parse(
  await readFile(new URL('../data/catalog.json', import.meta.url))
);
const tools = reviewedTools(catalog);
const tool = (id) => tools.find((t) => t.id === id);
const worktree = 'workspaces.runtime.worktree';
const inbox = 'attention.channels.inbox';

test('popular features count products once, including products with multiple positive variants', () => {
  const examples = [
    { capabilities: { [inbox]: [{ status: 'yes' }, { status: 'yes' }], [worktree]: [{ status: 'yes' }] } },
    { capabilities: { [inbox]: [{ status: 'yes' }], [worktree]: [{ status: 'no' }] } },
    { capabilities: {} }
  ];
  assert.deepEqual(
    rankFeatures(examples).map((r) => [r.id, r.count]),
    [
      [inbox, 2],
      [worktree, 1]
    ]
  );
  assert.deepEqual(
    rankFeatures(examples, { order: 'uncommon' }).map((r) => r.id),
    [worktree, inbox]
  );
  assert.equal(rankFeatures(catalog.tools).length, catalog.capabilityAudit.populated);
  for (const row of rankFeatures(tools)) {
    assert.equal(row.count, tools.filter((t) => capabilityResult(t, row.id).status === 'yes').length);
    assert.deepEqual(row.tools, filterTools(tools, parseRoute('#/browse?features=' + row.id)));
  }
});

test('topic and workflow filters intersect the active product set and respect ordering and synonyms', () => {
  const active = tools.filter((t) => t.status === 'active');
  const list = rankFeatures(active, { workflow: 'ship', topic: 'review', order: 'az' });
  assert(list.length > 1);
  assert(
    list.every(
      (r) =>
        r.id.startsWith('review.') &&
        WORKFLOWS.ship[3].includes(r.id) &&
        r.tools.every((t) => t.status === 'active')
    )
  );
  assert.deepEqual(
    list.map((r) => r.label),
    list.map((r) => r.label).sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
  );
  assert(matchesFeature('delivery.requests.create', 'open PR'));
  assert(matchesFeature('tasks.planning.delegate', 'delegate tasks'));
  assert(matchesFeature('review.inspection.side-by-side', 'side by side'));
  assert(matchesFeature('sessions.conversation.copy', 'duplicate session'));
  assert(matchesFeature('sessions.conversation.fork', 'fork session'));
  assert(matchesFeature('git.changes.stage-hunk', 'stage hunk'));
  assert(!matchesFeature('git.changes.stage-all', 'stage hunk'));
  assert(!matchesFeature('git.changes.stage', 'stage all'));
  assert(!matchesFeature(worktree, 'PR'));
  assert(!matchesFeature('constructor', 'PR'));
  assert(rankFeatures(tools, { query: 'inbox notification' }).some((row) => row.id === inbox));
  assert.equal(rankFeatures(tools, { query: 'zzz-no-such-workflow' }).length, 0);
});

test('search distinguishes agent names, inboxes, boards and cron syntax from incidental text', () => {
  for (const [id, label] of Object.entries(LABELS.agents)) {
    const expected = tools.filter((t) => t.agents.some((a) => a.id === id));
    for (const term of [id.toUpperCase(), label]) {
      const results = filterTools(tools, parseRoute('#/browse?q=' + encodeURIComponent(term)));
      assert.deepEqual(results, expected);
    }
    assert.deepEqual(filterTools(tools, parseRoute('#/browse?agents=' + id)), expected);
  }
  assert(!matchesFeature('attention.channels.os', 'inbox'));
  assert(matchesFeature(inbox, 'inbox'));
  assert(matchesFeature(inbox, inbox));
  assert(!matchesFeature('extension.api.http', 'board'));
  assert(matchesFeature('tasks.organization.board', 'board'));
  assert(!matchesFeature('automation.triggers.cron', 'cron'));
  assert(matchesFeature('automation.triggers.cron-expression', 'cron'));
  assert(matchesFeature('automation.triggers.cron', 'weekday'));
});

test('SlayZone can be found by agent name, CLI support and task workflow', () => {
  const slayzone = tool('slayzone');
  assert.equal(slayzone.repository, 'debuglebowski/slayzone');
  for (const [agent, name] of [['antigravity', 'Antigravity'], ['qwen', 'Qwen Code']]) {
    const state = parseRoute('#/browse?q=' + encodeURIComponent(name) + '&agents=' + agent);
    state.filters.features = [
      'agents.integration.cli',
      'tasks.organization.board',
      worktree,
      'environment.preview.browser'
    ];
    state.featureScopes = { 'agents.integration.cli': { agent } };
    assert(filterTools(tools, state).includes(slayzone));
  }
  assert.equal(capabilityResult(slayzone, 'attention.channels.push', { trigger: 'failure' }).status, 'yes');
  assert.equal(capabilityResult(slayzone, 'attention.channels.push', { action: 'approve' }).status, 'unknown');
});

test('discovery and comparison routes round-trip independently from directory filters', () => {
  const state = parseRoute(
    '#/compare?compare=dmux&compare=kandev&view=matrix&matrixTopic=git&start=5&topic=review&order=uncommon&find=split&maintained=1&pick=' +
      worktree +
      '&pick=' +
      inbox +
      '&pick=' +
      worktree +
      '&combine=any&match=commit&section=git&show=different&explain=1&tab=features&slot=kandev&slot=dmux&features=review&requirements=chooser&mustHave=' +
      inbox +
      '&step=7'
  );
  assert.deepEqual(state.guide.picks, [worktree, inbox]);
  assert.equal(state.compareView.explain, true);
  assert.equal(state.compareView.source, 'chooser');
  assert.deepEqual(parseRoute(routeURL(state)), state);
  const malformed = parseRoute(
    '#/browse?tab=prototype&topic=constructor&pick=__proto__&workflow=x&start=-9&view=no&order=none&show=other&pick=legacy'
  );
  assert.deepEqual(malformed.guide, parseRoute('').guide);
  assert.equal(malformed.matrixIndex, 0);
  assert.equal(malformed.compareView.tab, 'features');
  assert.equal(malformed.view, 'overview');
});

test('a set of guide picks opens a fresh directory, preserving the old search until requested', () => {
  const state = parseRoute(
    '#/features?q=missing&features=boards&agents=codex&maintained=1&pick=' + worktree + '&pick=' + inbox
  );
  const next = guideSelection(state);
  assert.equal(state.q, 'missing');
  assert.deepEqual(state.filters.features, ['boards']);
  assert.deepEqual(next.filters.features, [worktree, inbox]);
  assert.deepEqual(next.filters.status, ['active']);
  const all = filterTools(tools, next);
  assert(
    all.length > 0 &&
      all.every((t) => t.status === 'active' && t.capabilities[worktree] && t.capabilities[inbox])
  );
  state.guide.mode = 'any';
  assert(filterTools(tools, guideSelection(state)).length > all.length);
});

test('transferring requirements opens a clean directory and preserves the chooser for Back', () => {
  const state = parseRoute(
    '#/choose?step=7&osi=1&view=matrix&matrixTopic=git&matrixFeature=' +
      worktree +
      '&start=5&mostMatches=1&q=old&chooseOs=linux&chooseAgent=codex&mustHave=' +
      inbox +
      '&compare=kandev'
  );
  const selection = chooserSelection(state);
  assert.equal(selection.page, 'browse');
  assert.deepEqual(selection.filters.features, [inbox]);
  assert.deepEqual(selection.filters.agents, ['codex']);
  assert.deepEqual(selection.filters.os, ['linux']);
  assert.deepEqual(selection.filters.status, ['active']);
  assert.deepEqual(selection.compare, ['kandev']);
  assert.deepEqual(selection.answers, state.answers);
  for (const key of ['view', 'matrixIndex', 'matrixByMatches', 'matrixTopic', 'matrixFeatures', 'q', 'osi']) {
    assert.deepEqual(selection[key], parseRoute('')[key]);
  }
  assert.deepEqual(parseRoute(routeURL(selection)), selection);
  assert.equal(state.osi, true);
  assert.equal(state.view, 'matrix');
});

test('tool highlights and alternative counts use only positive evidence and exclude self', () => {
  for (const tool of tools) {
    const ids = populatedFeatures([tool]),
      matches = alternatives(tool, tools);
    assert.deepEqual(new Set(toolHighlights(tool)), ids);
    assert(!matches.some((m) => m.tool === tool));
    assert(matches.length > 0);
    for (const [i, match] of matches.entries()) {
      if (i) assert(match.shared.length <= matches[i - 1].shared.length);
      const other = populatedFeatures([match.tool]);
      assert.deepEqual(new Set(match.shared), new Set([...ids].filter((id) => other.has(id))));
      assert(match.extra.every((id) => !ids.has(id) && other.has(id)));
    }
  }
  assert.equal(toolHighlights(tool('kandev'), [inbox])[0], inbox);
});

test('workflow highlights surface distinctive capabilities but put selected features first', () => {
  const project = {
    id: 'another-tool',
    capabilities: Object.fromEntries(
      ['git.branches.create', worktree, 'tasks.organization.board'].map((id) => [
        id,
        [{ status: 'yes', summary: 'Supported', conditions: [] }]
      ])
    )
  };
  assert.deepEqual(toolHighlights(project), ['tasks.organization.board', worktree, 'git.branches.create']);
  assert.equal(toolHighlights(project, ['git.branches.create'])[0], 'git.branches.create');
});

test('guide matrix keeps unknown tools, independent columns and the selected project status', () => {
  const state = parseRoute(
    '#/features?features=boards&maintained=1&pick=' +
      inbox +
      '&pick=attention.channels.push&matrixFeature=nope&matrixFeature=' +
      worktree +
      '&matrixFeature=' +
      worktree
  );
  assert.deepEqual(state.matrixFeatures, [worktree]);
  const selection = guideSelection(state);
  assert.deepEqual(
    filterTools(tools, selection),
    tools.filter(
      (t) =>
        t.status === 'active' &&
        capabilityResult(t, inbox).status === 'yes' &&
        capabilityResult(t, 'attention.channels.push').status === 'yes'
    )
  );
  assert(filterTools(tools, selection).includes(tool('kandev')));
  const matrix = guideMatrix(state);
  assert.equal(matrix.view, 'matrix');
  assert.deepEqual(matrix.matrixFeatures, [inbox, 'attention.channels.push']);
  assert.deepEqual(matrix.filters.features, []);
  assert.deepEqual(
    filterTools(tools, matrix),
    tools.filter((t) => t.status === 'active')
  );
  matrix.matrixByMatches = true;
  assert.deepEqual(parseRoute(routeURL(matrix)), matrix);
  assert.deepEqual(
    comparisonFeatures([tool('cezar'), tool('gastown')], matrix).selected,
    matrix.matrixFeatures
  );
});

test('matrix counts across pages, honors exact conditions, and preserves the initial sort within ties', () => {
  const state = parseRoute('#/browse?view=matrix&mostMatches=1');
  const id = 'attention.channels.os';
  state.matrixFeatures = [
    'attention.channels.push',
    'attention.channels.inbox',
    'workspaces.runtime.worktree',
    'git.branches.create',
    'workspaces.cleanup.cleanup',
    id
  ];
  state.featureScopes[id] = { trigger: 'approval' };
  const input = ['agent-orchestrator', 'cezar', 'kandev', 'paseo', 'agentapi'].map(tool);
  const { ordered, counts } = matrixCoverage(input, state);
  assert.deepEqual(ordered.map((t) => t.id), ['kandev', 'agent-orchestrator', 'cezar', 'paseo', 'agentapi']);
  assert.deepEqual([...counts.values()], [4, 4, 5, 4, 0]);
  state.featureScopes = {};
  const next = matrixCoverage([...input].reverse(), state);
  assert.deepEqual(
    next.ordered.map((t) => t.id),
    ['kandev', 'agent-orchestrator', 'paseo', 'cezar', 'agentapi']
  );
  assert.equal(next.counts.get('agent-orchestrator'), 5);
  assert.deepEqual(
    input.map((t) => t.id),
    ['agent-orchestrator', 'cezar', 'kandev', 'paseo', 'agentapi']
  );
});

test('related features exclude the starting point and count verified co-occurrence', () => {
  const ranking = rankFeatures(tools);
  const list = relatedFeatures(worktree, ranking);
  assert(!list.some((row) => row.id === worktree));
  assert(list.some((row) => row.id === 'workspaces.runtime.container'));
  for (const row of list) {
    assert.equal(
      row.cooccurrence,
      row.tools.filter((t) => capabilityResult(t, worktree).status === 'yes').length
    );
  }
});

test('comparison shared count includes only displayed rows matching the requested scope', () => {
  const selected = 'attention.channels.os';
  const state = parseRoute('#/compare?features=' + selected + '&section=attention&match=desktop');
  const pair = [tool('cezar'), tool('t3code')];
  const base = comparisonFeatures(pair, state);
  assert(!base.ids.includes(selected));
  assert.equal(base.sharedCount, base.shared.length + 1);
  state.featureScopes[selected] = { trigger: 'quota' };
  const scoped = comparisonFeatures(pair, state);
  assert.equal(scoped.sharedCount, base.sharedCount - 1);
  state.compareView.source = 'chooser';
  state.answers.features = [selected];
  assert.equal(comparisonFeatures(pair, state).sharedCount, base.sharedCount);
  state.answers.featureScopes[selected] = { trigger: 'quota' };
  assert.equal(comparisonFeatures(pair, state).sharedCount, scoped.sharedCount);
});

test('resume support and exclusions are specific to the agent adapter', () => {
  const id = 'sessions.lifecycle.resume',
    prowl = tool('prowl');
  const evidence = capabilityEvidence(prowl, id);
  assert.equal(evidence.status, 'yes');
  assert.deepEqual(
    evidence.facts.map((f) => f.status),
    ['yes', 'no']
  );
  assert.equal(capabilityEvidence(prowl, id, { agent: 'gemini' }).status, 'no');
  assert.equal(capabilityEvidence(prowl, id, { agent: 'claude' }).facts.length, 1);
  assert.equal(capabilityEvidence(prowl, id, { agent: 'aider' }).status, 'unknown');
});

test('activity metrics sort numerically with absent metrics last in both directions', () => {
  const data = [
    { name: 'B', metrics: { activity: { participants: 12 } } },
    { name: 'A', metrics: { activity: { participants: 0 } } },
    { name: 'C', metrics: {} }
  ];
  assert.deepEqual(
    sortTools(data, 'participants', 'desc').map((t) => t.name),
    ['B', 'A', 'C']
  );
  assert.deepEqual(
    sortTools(data, 'participants', 'asc').map((t) => t.name),
    ['A', 'B', 'C']
  );
  assert.deepEqual(
    data.map((t) => t.name),
    ['B', 'A', 'C']
  );
});

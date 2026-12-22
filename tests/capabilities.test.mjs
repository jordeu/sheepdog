import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { capabilityResult, evaluateFeatures, selectFeature, changeFeatureSelection, populatedFeatures, leafIDs, featureLabel, SCOPE_OPTIONS } from '../site/assets/capabilities.js';
import { FEATURES, parseRoute, routeURL, filterTools, evaluateTool, recommend } from '../site/assets/model.js';
import { reviewedTools } from '../scripts/catalog.mjs';

// Historical reviews remain useful test fixtures as projects enter and leave the directory.
const tools = reviewedTools(JSON.parse(await readFile(new URL('../data/catalog.json', import.meta.url))));
const tool = id => tools.find(t => t.id === id);

test('each finding is reachable in the matrix under its recorded conditions', () => {
  for (const project of tools) {
    for (const [id, facts] of Object.entries(project.capabilities)) {
      for (const fact of facts) {
        let filters = [{ implementation: fact.implementation }];
        for (const [key, values] of Object.entries(fact.scope)) {
          const options = values.includes('*') ? Object.keys(SCOPE_OPTIONS[key].values) : values;
          filters = filters.flatMap(filter => options.map(value => ({ ...filter, [key]: value })));
        }
        for (const filter of filters) {
          const result = capabilityResult(project, id, filter);
          const context = `${project.id} ${id} ${JSON.stringify(filter)}`;
          assert.equal(result.status, fact.status, context);
          assert(result.facts.some(match => match.summary === fact.summary), context);
        }
      }
    }
  }
});

test('a parent requires one confirmed descendant and does not fan broad claims into children', () => {
  assert.equal(capabilityResult(tool('cezar'), 'any:automation.engine').status, 'yes');
  assert.equal(capabilityResult(tool('cezar'), 'automation.engine.visual').status, 'unknown');
  const legacyOnly = { ...tool('claude-squad'), capabilities: {} };
  assert.equal(capabilityResult(legacyOnly, 'worktrees').status, 'yes');
  assert.equal(capabilityResult(legacyOnly, 'workspaces.runtime.worktree').status, 'unknown');
  assert.equal(capabilityResult(legacyOnly, 'any:workspaces').status, 'unknown');
});

test('parent absence requires explicit absence for every descendant', () => {
  const clone = structuredClone(tool('agentapi')); clone.capabilities = {};
  const children = leafIDs('any:agents.integration');
  const no = { status: 'no', summary: 'Explicitly unavailable in this test fixture.', conditions: [], implementation: 'builtin', scope: {}, evidence: [] };
  clone.capabilities[children[0]] = [no];
  assert.equal(capabilityResult(clone, 'any:agents.integration').status, 'unknown');
  for (const id of children) clone.capabilities[id] = [no];
  assert.equal(capabilityResult(clone, 'any:agents.integration').status, 'no');
});

test('ALL requirements and explicit OR alternatives produce different strict matches', () => {
  const ids = ['workspaces.runtime.worktree', 'coordination.messages.direct'];
  assert.equal(evaluateFeatures(tool('claude-squad'), ids).status, 'unknown');
  assert.equal(evaluateFeatures(tool('claude-squad'), ids, 'any').status, 'yes');
  const state = parseRoute('#/browse?features=workspaces.runtime.worktree&features=coordination.messages.direct&featureMode=any');
  assert(filterTools(tools, state).some(t => t.id === 'claude-squad'));
  state.featureMode = 'all';
  assert(!filterTools(tools, state).some(t => t.id === 'claude-squad'));
});

test('child selection refines a parent; choosing a parent clears its descendants', () => {
  assert.deepEqual(selectFeature(['any:attention', 'git.changes.commit'], 'attention.channels.inbox', true), ['git.changes.commit', 'attention.channels.inbox']);
  assert.deepEqual(selectFeature(['attention.channels.inbox', 'attention.channels.os', 'any:attention.triggers'], 'any:attention', true), ['any:attention']);
  assert.deepEqual(selectFeature(['attention.channels.os'], 'attention.channels.push', true), ['attention.channels.os', 'attention.channels.push']);
  assert.deepEqual(selectFeature(['any:attention.channels'], 'any:attention.channels', false), []);
});

test('notification channel, trigger and action must be supported in the same fact', () => {
  assert.equal(capabilityResult(tool('cezar'), 'attention.channels.os', { trigger: 'approval', action: 'open' }).status, 'yes');
  assert.equal(capabilityResult(tool('cezar'), 'attention.channels.os', { trigger: 'approval', action: 'reply' }).status, 'unknown');
  assert.equal(capabilityResult(tool('paseo'), 'attention.channels.push', { trigger: 'approval' }).status, 'yes');
  assert.equal(capabilityResult(tool('paseo'), 'attention.channels.push', { trigger: 'failure' }).status, 'yes');
  assert.equal(capabilityResult(tool('paseo'), 'attention.channels.push', { trigger: 'quota' }).status, 'unknown');
  assert.equal(capabilityResult(tool('paseo'), 'attention.channels.push', { trigger: 'approval', action: 'approve' }).status, 'unknown');
});

test('Kero tracks CLI launch and conversation recovery separately for each agent', () => {
  const kero = tool('kero');
  assert.equal(kero.repository, 'egoist/kero');
  assert.equal(capabilityResult(kero, 'agents.integration.cli', { agent: 'gemini' }).status, 'yes');
  assert.equal(capabilityResult(kero, 'sessions.lifecycle.resume', { agent: 'gemini' }).status, 'unknown');
  assert.equal(capabilityResult(kero, 'sessions.lifecycle.resume', { agent: 'codex' }).status, 'yes');
});

test('separate provider facts cannot invent a matching provider/runtime combination', () => {
  const clone = structuredClone(tool('agentapi'));
  const fact = { status: 'yes', summary: 'Test fixture', conditions: [], implementation: 'builtin', evidence: [] };
  clone.capabilities = { 'human.approval.tool': [{ ...fact, scope: { agent: ['codex'], runtime: ['host'] } }, { ...fact, scope: { agent: ['claude'], runtime: ['container'] } }] };
  assert.equal(capabilityResult(clone, 'human.approval.tool', { agent: 'codex', runtime: 'container' }).status, 'unknown');
  assert.equal(capabilityResult(clone, 'human.approval.tool', { agent: 'codex', runtime: 'host' }).status, 'yes');
  assert.equal(capabilityResult(clone, 'human.approval.tool', { os: 'linux' }).status, 'unknown');
});

test('an add-on cannot satisfy a built-in implementation requirement', () => {
  assert.equal(capabilityResult(tool('paseo'), 'workspaces.provisioning.ignored').status, 'yes');
  assert.equal(capabilityResult(tool('paseo'), 'workspaces.provisioning.ignored', { implementation: 'builtin' }).status, 'unknown');
  assert.equal(capabilityResult(tool('paseo'), 'workspaces.provisioning.ignored', { implementation: 'first-party-addon' }).status, 'yes');
});

test('whole-session copies and branches from a chosen message have independent evidence', () => {
  assert.equal(capabilityResult(tool('pane'), 'sessions.conversation.copy').status, 'yes');
  assert.equal(capabilityResult(tool('pane'), 'sessions.conversation.fork').status, 'unknown');
  assert.equal(capabilityResult(tool('slayzone'), 'sessions.conversation.fork').status, 'yes');
});

test('staging the whole tree does not imply a choice of files or hunks', () => {
  assert.equal(capabilityResult(tool('agentvan'), 'git.changes.stage-all').status, 'yes');
  assert.equal(capabilityResult(tool('agentvan'), 'git.changes.stage').status, 'unknown');
  assert.equal(capabilityResult(tool('agentvan'), 'git.changes.stage-hunk').status, 'unknown');
  assert.equal(capabilityResult(tool('ordewell'), 'git.changes.stage-hunk').status, 'yes');
  assert.equal(capabilityResult(tool('ordewell'), 'git.changes.stage').status, 'yes');
});

test('direct terminal attachment respects Herdr’s platform restrictions', () => {
  const attach = 'sessions.lifecycle.attach';
  assert.equal(capabilityResult(tool('herdr'), attach).status, 'yes');
  assert.equal(capabilityResult(tool('herdr'), attach, { os: 'linux' }).status, 'yes');
  assert.equal(capabilityResult(tool('herdr'), attach, { os: 'windows' }).status, 'no');
});

test('group/leaf choices, scopes, alternatives and chooser answers survive shared URLs', () => {
  const state = parseRoute('#/browse?features=any:attention.channels&features=human.approval.tool');
  state.featureMode = 'any'; state.featureScopes = { 'human.approval.tool': { agent: 'codex' } };
  state.answers.features = ['attention.channels.push']; state.answers.featureMode = 'any';
  state.answers.featureScopes = { 'attention.channels.push': { trigger: 'approval' } };
  assert.deepEqual(parseRoute(routeURL(state)), state);
});

test('malformed or stale saved conditions never broaden a strict requirement', () => {
  const base = '#/browse?features=human.approval.tool&featureScopes=';
  for (const value of ['broken', 'null', '[]', '42', '"text"', '{"human.approval.tool":null}', '{"human.approval.tool":{"agent":"future-agent"}}']) {
    const state = parseRoute(base + encodeURIComponent(value));
    assert(state.featureScopes['human.approval.tool']._invalid);
    assert.equal(filterTools(tools, state).length, 0);
    assert.deepEqual(parseRoute(routeURL(state)), state);
  }
  const scopes = { 'human.approval.tool': { agent: 'codex', trigger: 'invented', unknown: true }, stale: { agent: 'claude' } };
  const state = parseRoute(base + encodeURIComponent(JSON.stringify(scopes)));
  assert.equal(state.featureScopes['human.approval.tool'].agent, 'codex');
  assert(state.featureScopes['human.approval.tool']._invalid);
  assert(!Object.hasOwn(state.featureScopes, 'stale'));
  assert.equal(filterTools(tools, state).length, 0);
  assert.equal(filterTools(tools, parseRoute('#/browse?features=not-a-feature')).length, 0);
});

test('legacy attention links retain their original audited meaning despite the new attention family', () => {
  const legacy = filterTools(tools, parseRoute('#/browse?features=attention')).map(t => t.id);
  assert.deepEqual(legacy, tools.filter(t => t.features.attention.status === 'yes').map(t => t.id));
  const broad = filterTools(tools, parseRoute('#/browse?features=any:attention')).map(t => t.id);
  assert(broad.includes('oh-my-claudecode'));
  assert(!legacy.includes('oh-my-claudecode'));
  assert.equal(featureLabel('attention', FEATURES), 'Attention notifications');
  assert.match(featureLabel('any:attention', FEATURES), /^Any:/);
});

test('chooser and directory use the same scoped evaluator and explain absent vs unverified requirements', () => {
  const state = parseRoute('#/browse?features=sessions.lifecycle.resume');
  state.featureScopes = { 'sessions.lifecycle.resume': { agent: 'antigravity' } };
  state.answers.features = [...state.filters.features]; state.answers.featureScopes = structuredClone(state.featureScopes); state.answers.includeArchived = true;
  const results = recommend(tools, state.answers);
  assert.deepEqual(new Set(results.confirmed.map(r => r.tool.id)), new Set(filterTools(tools, state).map(t => t.id)));
  assert(results.confirmed.some(r => r.tool.id === 'wake'));
  assert.equal(evaluateTool(tool('prowl'), state.answers).missing.length, 1);
  assert.equal(evaluateTool(tool('claude-squad'), state.answers).unknown.length, 1);
});

test('verified-only vocabulary does not include unaudited feature promises', () => {
  const populated = populatedFeatures(tools);
  assert(populated.has('human.approval.tool'));
  assert(!populated.has('automation.engine.visual'));
  assert(!populated.has('remote.actions.sleep'));
});

test('unknown requirements from a shared URL are escaped in feature controls', async () => {
  const { renderFeaturePicker } = await import('../site/assets/feature-picker.js');
  const html = renderFeaturePicker({ tools, selected: ['\"><img src=x onerror=alert(1)>'], context: 'rail', legacy: FEATURES });
  assert(!html.includes('<img'));
  assert(html.includes('&lt;img'));
});

test('refining a scoped family preserves its requirements on the selected child', () => {
  const result = changeFeatureSelection(['any:attention'], { 'any:attention': { trigger: 'approval', action: 'open' } }, 'attention.channels.os', true);
  assert.deepEqual(result, { features: ['attention.channels.os'], scopes: { 'attention.channels.os': { trigger: 'approval', action: 'open' } } });
  assert.equal(evaluateFeatures(tool('cezar'), result.features, 'all', result.scopes).status, 'yes');
  const narrowed = changeFeatureSelection(['any:attention.channels'], { 'any:attention.channels': { trigger: 'failure' } }, 'attention.channels.push', true);
  assert.equal(evaluateFeatures(tool('paseo'), narrowed.features, 'all', narrowed.scopes).status, 'yes');
  const excluded = changeFeatureSelection(['any:sessions.lifecycle'], { 'any:sessions.lifecycle': { agent: 'gemini' } }, 'sessions.lifecycle.resume', true);
  assert.equal(evaluateFeatures(tool('prowl'), excluded.features, 'all', excluded.scopes).status, 'no');
});

test('a restriction-specific negative cannot claim that every variant is absent', () => {
  const clone = structuredClone(tool('paseo'));
  clone.capabilities['attention.channels.push'] = [
    { status: 'no', summary: 'Test fixture', scope: { trigger: ['failure'] }, conditions: [], implementation: 'builtin', evidence: [] }
  ];
  assert.equal(capabilityResult(clone, 'attention.channels.push').status, 'unknown');
  assert.equal(capabilityResult(clone, 'attention.channels.push', { trigger: 'failure' }).status, 'no');
  assert.equal(capabilityResult(clone, 'attention.channels.push', { trigger: 'approval' }).status, 'unknown');
});

test('unrecognized URL names do not resolve inherited object properties', () => {
  const answers = parseRoute('#/choose?task=constructor').answers;
  assert.equal(recommend(tools, answers).possible.length, 0);
  assert.equal(featureLabel('constructor', FEATURES), 'constructor');
  assert.equal(featureLabel('__proto__', FEATURES), '__proto__');
});

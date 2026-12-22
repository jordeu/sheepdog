import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { TOPICS, WORKFLOWS, EXAMPLES, HIGHLIGHTS } from '../site/assets/discovery.js';
import { PACKAGES } from './refresh-metrics.mjs';
import { ACTIVE_DAYS, eligible, reviewedTools, publishedCatalog } from './catalog.mjs';
import { FEATURES, LABELS } from '../site/assets/model.js';
import { FEATURE_GROUPS, CAPABILITIES, IMPLEMENTATIONS, SCOPE_OPTIONS } from '../site/assets/capabilities.js';
const catalog = JSON.parse(await readFile(new URL('../data/catalog.json', import.meta.url), 'utf8'));
const manifest = JSON.parse(await readFile(new URL('../data/audit-manifest.json', import.meta.url), 'utf8'));
const ids = new Set();
const repositories = new Set();
const reviewed = reviewedTools(catalog);
const active = new Set(catalog.tools);
assert.equal(catalog.activityWindowDays, ACTIVE_DAYS);
assert(Number.isFinite(Date.parse(catalog.activityCheckedAt)), 'Missing eligibility check timestamp');
let claims = 0;
const files = new Map(manifest.files.map((f) => [f.tool + '/' + f.path, f]));
const unusedFiles = new Set(files.keys());
assert.equal(files.size, manifest.files.length, 'Duplicate source manifest entry');
function validateMetrics(tool) {
  const m = tool.metrics;
  const count = (value, key) =>
    assert(Number.isSafeInteger(value) && value >= 0, `${tool.id}: invalid ${key}`);
  const timestamp = (value, key) =>
    assert(typeof value === 'string' && Number.isFinite(Date.parse(value)), `${tool.id}: invalid ${key}`);
  for (const key of ['stars', 'forks', 'npmDownloads', 'binaryDownloads'])
    if (m[key] != null) count(m[key], key);
  for (const key of ['created', 'commit', 'release', 'fetchedAt', 'attemptedAt', 'binaryPublished'])
    if (m[key] != null) timestamp(m[key], key);
  assert(['published', 'none', 'unknown'].includes(m.releaseStatus));
  if (m.releaseStatus === 'published') assert(m.release && m.releaseTag);
  if (m.releaseStatus === 'none') assert.equal(m.release, null);
  if (m.binaryDownloads != null) {
    assert(m.binaryRelease && m.binaryPublished, `${tool.id}: missing binary release`);
    assert(m.release && Date.parse(m.release) >= Date.parse(m.binaryPublished));
  }
  if (m.npmDownloads != null) {
    assert(
      m.activity && m.npmPackage && m.npmPackage === PACKAGES[tool.id],
      `${tool.id}: unknown npm package`
    );
  }
  const a = m.activity;
  if (!a) {
    assert(!m.fetchedAt || m.error, `${tool.id}: successful snapshot missing activity`);
    return;
  }
  assert(/^[a-f0-9]{40}$/.test(m.head), `${tool.id}: invalid default-branch head`);
  assert(m.fetchedAt && m.commit && m.created);
  for (const key of ['start', 'end']) {
    timestamp(a[key], key);
    assert.equal(new Date(a[key]).toISOString().slice(0, 10), a[key]);
  }
  assert.equal(Date.parse(a.end) - Date.parse(a.start), 27 * 86400000);
  assert(a.end < m.fetchedAt.slice(0, 10), `${tool.id}: partial UTC day`);
  for (const key of [
    'commits',
    'activeDays',
    'authors',
    'openers',
    'participants',
    'releases',
    'prereleases'
  ])
    count(a[key], key);
  assert.equal(a.daily.length, 28);
  a.daily.forEach((value) => count(value, 'daily commits'));
  assert.equal(
    a.commits,
    a.daily.reduce((sum, n) => sum + n, 0)
  );
  assert.equal(a.activeDays, a.daily.filter(Boolean).length);
  assert(a.authors <= a.commits);
  assert(a.participants >= Math.max(a.authors, a.openers) && a.participants <= a.authors + a.openers);
  assert(a.prereleases <= a.releases);
}

function evidence(tool, e, implementation = false) {
  assert.equal(typeof e.path, 'string');
  assert(
    e.path.split('/').every((part) => part && part !== '.' && part !== '..' && !part.includes('\\')),
    `${tool.id}: invalid source path`
  );
  const key = tool.id + '/' + e.path;
  const file = files.get(key);
  assert(
    file && file.commit === tool.audit.commit,
    `${tool.id}: missing pinned source manifest for ${e.path}`
  );
  assert(/^[a-f0-9]{64}$/.test(file.sha256), 'Invalid source checksum');
  unusedFiles.delete(key);
  if (e.line)
    assert(
      Number.isInteger(e.line) && e.line > 0 && e.line <= file.lines,
      `${tool.id}: invalid line reference`
    );
  if (e.end) assert(e.end >= e.line && e.end <= file.lines, `${tool.id}: invalid end line`);
  if (implementation)
    assert(
      /\.(?:go|rs|ts|tsx|[cm]?jsx?|py|ex|sh|swift|vue|svelte|kt|cs|rb|lua|dart)$/.test(e.path),
      `${tool.id}: feature claim must reference implementation code`
    );
}
assert.equal(catalog.schemaVersion, 2);
const validDate = (date) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  Number.isFinite(Date.parse(date)) &&
  new Date(date).toISOString().slice(0, 10) === date;
assert(validDate(catalog.reviewedAt));
assert.equal(manifest.reviewedAt, catalog.reviewedAt);
assert(
  validDate(catalog.capabilityAudit.extendedAt) && catalog.capabilityAudit.extendedAt >= catalog.reviewedAt
);
assert.equal(manifest.extendedAt, catalog.capabilityAudit.extendedAt);
assert.equal(catalog.capabilityTaxonomy.groups, FEATURE_GROUPS.length);
function validateInspectionDate(tool, record) {
  if (record.checkedAt === undefined) return;
  assert(
    validDate(record.checkedAt) &&
      record.checkedAt >= tool.audit.date &&
      record.checkedAt <= catalog.capabilityAudit.extendedAt,
    `${tool.id}: invalid evidence inspection date`
  );
}
const taxonomyIDs = FEATURE_GROUPS.flatMap((g) => [
  g.id,
  ...g.children.flatMap((b) => [b.id, ...b.children.map((l) => l.id)])
]);
assert.equal(new Set(taxonomyIDs).size, taxonomyIDs.length, 'Duplicate taxonomy ID');
assert.equal(Object.keys(CAPABILITIES).length, catalog.capabilityTaxonomy.defined);
for (const group of FEATURE_GROUPS)
  for (const branch of group.children) {
    assert(branch.id.startsWith(group.id + '.'));
    for (const leaf of branch.children) {
      assert(leaf.id.startsWith(branch.id + '.'));
      assert(leaf.label && leaf.description);
    }
  }
let granularClaims = 0;
const populated = new Set();
assert(reviewed.length > 0);
for (const tool of reviewed) {
  assert(/^[a-z0-9-]+$/.test(tool.id), 'Invalid tool id');
  assert(!ids.has(tool.id), 'Duplicate tool id');
  ids.add(tool.id);
  for (const key of ['name', 'summary', 'repository'])
    assert(typeof tool[key] === 'string' && tool[key].length > 0, `${tool.id}: missing ${key}`);
  assert(/^[\w.-]+\/[\w.-]+$/.test(tool.repository), 'Invalid repository');
  const slug = tool.repository.toLowerCase();
  assert(!repositories.has(slug), `Duplicate repository: ${slug}`);
  repositories.add(slug);
  assert.equal(typeof tool.sourceAvailable, 'boolean');
  assert.equal(
    eligible(tool, catalog.activityCheckedAt),
    active.has(tool),
    `${tool.id}: wrong activity list`
  );
  assert(/^[a-f0-9]{40}$/.test(tool.audit.commit), 'Evidence must be pinned to a full commit');
  assert.equal(tool.audit.method, 'source-inspection');
  assert(validDate(tool.audit.date) && tool.audit.date <= catalog.capabilityAudit.extendedAt);
  assert.equal(tool.audit.runtimeTested, false);
  for (const key of ['categories', 'interfaces', 'execution', 'os', 'autonomy']) {
    assert(Array.isArray(tool[key]));
    for (const id of tool[key]) assert(Object.hasOwn(LABELS[key], id), `${tool.id}: unknown ${key} ${id}`);
  }
  assert(Object.hasOwn(LABELS.status, tool.status));
  assert(Object.hasOwn(LABELS.maturity, tool.maturity));
  assert(Object.hasOwn(LABELS.forms, tool.form));
  assert.equal(typeof tool.license.osi, 'boolean');
  assert(tool.license.name.length > 0);
  evidence(tool, { path: tool.license.path });
  for (const e of tool.compatibilityEvidence) evidence(tool, e);
  const agents = new Set(tool.agents.map((a) => a.id));
  assert.equal(agents.size, tool.agents.length, `${tool.id}: duplicate agent integration`);
  for (const agent of tool.agents) {
    validateInspectionDate(tool, agent);
    assert(Object.hasOwn(LABELS.agents, agent.id));
    assert(agent.integration && agent.evidence.length);
    for (const e of agent.evidence) evidence(tool, e, true);
  }
  for (const key of Object.keys(FEATURES)) {
    const feature = tool.features[key];
    validateInspectionDate(tool, feature);
    assert(['yes', 'no', 'unknown'].includes(feature?.status));
    assert(feature.summary);
    if (feature.status !== 'unknown') {
      assert(feature.evidence.length > 0, `${tool.id}: unsupported feature claim`);
      for (const e of feature.evidence) evidence(tool, e, true);
      claims++;
    }
  }
  assert(tool.capabilities && Object.keys(tool.capabilities).length, `${tool.id}: missing granular audit`);
  for (const [id, facts] of Object.entries(tool.capabilities)) {
    assert(Object.hasOwn(CAPABILITIES, id), `${tool.id}: invalid capability ${id}`);
    assert(Array.isArray(facts) && facts.length, `${tool.id}: empty facts for ${id}`);
    for (const fact of facts) {
      assert(['yes', 'no'].includes(fact.status));
      validateInspectionDate(tool, fact);
      assert(fact.summary && typeof fact.summary === 'string');
      assert(Object.hasOwn(IMPLEMENTATIONS, fact.implementation));
      assert(
        Array.isArray(fact.conditions) && fact.conditions.every((c) => typeof c === 'string' && c.length)
      );
      assert(fact.scope && typeof fact.scope === 'object' && !Array.isArray(fact.scope));
      for (const [key, values] of Object.entries(fact.scope)) {
        assert(SCOPE_OPTIONS[key] && key !== 'implementation', `Unknown scope ${key}`);
        assert(Array.isArray(values) && values.length);
        for (const value of values) {
          assert(
            value === '*' || Object.hasOwn(SCOPE_OPTIONS[key].values, value),
            `${tool.id}: invalid ${key} ${value}`
          );
          if (key === 'agent' && value !== '*' && fact.status === 'yes')
            assert(agents.has(value), `${tool.id}: ${id} is missing the ${value} integration`);
        }
      }
      if (fact.maturity) assert(Object.hasOwn(LABELS.maturity, fact.maturity));
      if (fact.enabledByDefault !== undefined) assert.equal(typeof fact.enabledByDefault, 'boolean');
      assert(fact.evidence?.length, `${tool.id}: missing granular evidence for ${id}`);
      for (const e of fact.evidence) evidence(tool, e, true);
      if (fact.status === 'yes') populated.add(id);
      granularClaims++;
    }
  }
  validateMetrics(tool);
}
assert.deepEqual(FEATURE_GROUPS.map((g) => g.id).sort(), Object.keys(TOPICS).sort());
for (const [id, workflow] of Object.entries(WORKFLOWS)) {
  assert(workflow[3].length > 0 && new Set(workflow[3]).size === workflow[3].length);
  for (const feature of workflow[3])
    assert(populated.has(feature), `${id}: unverified workflow feature ${feature}`);
  const example = EXAMPLES[id];
  assert(example?.goal && example?.reason && example.features.length >= 2, `${id}: missing example`);
  for (const feature of example.features)
    assert(workflow[3].includes(feature), `${id}: unknown example feature ${feature}`);
}
for (const [id, features] of Object.entries(HIGHLIGHTS)) {
  const tool = reviewed.find((t) => t.id === id);
  assert(tool, `Unknown highlight tool ${id}`);
  for (const feature of features)
    assert(
      tool.capabilities[feature]?.some((f) => f.status === 'yes'),
      `${id}: unsupported highlight ${feature}`
    );
}
for (const file of manifest.files) {
  assert(/^[a-f0-9]{64}$/.test(file.sha256), `Invalid manifest checksum for ${file.path}`);
  const tool = reviewed.find((t) => t.id === file.tool);
  assert(
    tool && tool.audit.commit === file.commit && Number.isInteger(file.lines) && file.lines > 0,
    `Invalid manifest entry for ${file.path}`
  );
}
assert.deepEqual(publishedCatalog(catalog).capabilityAudit, catalog.capabilityAudit);
assert.deepEqual([...unusedFiles], [], 'Unreferenced files in the audit manifest');
console.log(
  `Validated ${active.size} listed tools and ${catalog.dormant.length} inactive records. ${claims} broad claims, ${granularClaims} granular facts, ${files.size} pinned files.`
);

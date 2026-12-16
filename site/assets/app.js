import { renderCatalogViews, rangeControls } from './catalog-views.js';
import { renderCompare, renderRepository } from './comparison.js';
import { TOPICS, shortLabel, rankFeatures, matchesFeature, topicOf } from './discovery.js';
import { esc, button, icon, friendlyDate, metric, plural, searchBox } from './ui.js';
import {
  FEATURE_GROUPS,
  CAPABILITIES,
  IMPLEMENTATIONS,
  capabilityResult,
  capabilityEvidence,
  featureLabel,
  changeFeatureSelection,
  populatedFeatures,
  cleanScopes
} from './capabilities.js';
import { renderFeaturePicker, scopeText } from './feature-picker.js';
import {
  FEATURES,
  LABELS,
  COLUMNS,
  DEFAULT_COLUMNS,
  FILTER_KEYS,
  MATCH_PAGE_SIZE,
  toolPage,
  emptyFilters,
  parseRoute,
  routeURL,
  filterTools,
  recommend,
  sourceURL,
  chooserSelection
} from './model.js';

const catalog = JSON.parse(document.getElementById('catalog-data').textContent);
const tools = catalog.tools;
const main = document.getElementById('main');
const filterDialog = document.getElementById('filter-dialog');
const columnDialog = document.getElementById('column-dialog');
let state = parseRoute(location.hash);
const pickerViews = {
  rail: { search: '', showAll: false },
  sheet: { search: '', showAll: false },
  chooser: { search: '', showAll: false }
};
let detailShowAll = false;
const evidenceDialog = document.getElementById('evidence-dialog');
let filterDraft, filterDraftBase, columnDraft, searchTimer, toastTimer;
function views() {
  const helpers = {
    catalog,
    state,
    tools,
    toolHref,
    toolIcon,
    pick,
    badges,
    filters,
    chips,
    filterCount,
    tray,
    evidenceList,
    capabilityConditions
  };
  return { ...helpers, ...renderCatalogViews(helpers) };
}
const label = (group, value) => (Object.hasOwn(LABELS[group] || {}, value) ? LABELS[group][value] : value);
const link = (tool, evidence, text) =>
  `<a href="${esc(sourceURL(tool, evidence))}" target="_blank" rel="noopener noreferrer">${esc(text || evidence.path)}</a>`;
const toolHref = (tool) => routeURL({ ...state, toolId: tool.id }, 'tool');
const selected = (id) => state.compare.includes(id);
const toolById = (id) => tools.find((tool) => tool.id === id);
function filterCount(s = state) {
  return FILTER_KEYS.reduce((sum, key) => sum + s.filters[key].length, 0) + Number(s.osi);
}
function featureStatus(tool, id, where = {}) {
  const status = capabilityResult(tool, id, where).status;
  return `<span class="status-text ${status}">${status === 'yes' ? '✓ Implemented' : status === 'no' ? '— Not implemented' : '? Unknown'}</span>`;
}
function badges(tool, compact = false) {
  const list = compact
    ? []
    : tool.categories.map(
        (id) => `<span class="badge" data-category="${id}">${esc(label('categories', id))}</span>`
      );
  if (tool.status !== 'active')
    list.push(`<span class="badge caution">${esc(label('status', tool.status))}</span>`);
  if (tool.maturity !== 'evolving')
    list.push(`<span class="badge caution">${esc(label('maturity', tool.maturity))}</span>`);
  if (tool.form !== 'application')
    list.push(`<span class="badge" data-form="${tool.form}">${esc(label('forms', tool.form))}</span>`);
  return list.join('');
}
// Small pictograms identify each project consistently across the directory and guide.
function toolIcon(tool) {
  const marks = {
    '1code': ['terminal', 'blue'],
    'agent-deck': ['layers', 'mint'],
    agentapi: ['plug', 'amber'],
    cezar: ['cpu', 'coral'],
    'claude-squad': ['people', 'peach'],
    dmux: ['columns', 'aqua'],
    emdash: ['terminal', 'rose'],
    gastown: ['branch', 'blue'],
    hcom: ['chat', 'amber'],
    kamacu: ['board', 'coral'],
    kandev: ['board', 'aqua'],
    'oh-my-claudecode': ['branch', 'peach'],
    'agent-orchestrator': ['grid', 'blue'],
    paperclip: ['layers', 'rose'],
    paseo: ['globe', 'mint'],
    t3code: ['source', 'blue'],
    worktrunk: ['merge', 'amber']
  };
  const symbols = {
    command: 'board',
    terminal: 'terminal',
    autonomous: 'cpu',
    execution: 'branch',
    coordination: 'chat'
  };
  const tones = ['blue', 'peach', 'aqua', 'amber', 'rose', 'mint', 'coral'];
  const hash = [...tool.id].reduce((n, c) => n + c.charCodeAt(0), 0);
  const [symbol, tone] = marks[tool.id] || [
    symbols[tool.categories[0]] || 'source',
    tones[hash % tones.length]
  ];
  return `<span class="tool-icon tone-${tone}" aria-hidden="true">${icon(symbol, 20)}</span>`;
}
function pick(tool, prefix) {
  return `<input type="checkbox" id="${prefix}-${tool.id}" data-compare="${tool.id}" aria-label="Compare ${esc(tool.name)}" ${selected(tool.id) ? 'checked' : ''}>`;
}
function issueURL(tool) {
  const p = new URLSearchParams({ template: 'correction.yml', title: `Correction: ${tool.name}` });
  return `https://github.com/jordeu/sheepdog/issues/new?${p}`;
}
function filterGroup(s, key, title, values, prefix, hint = '', collapsed = false) {
  const checks = Object.entries(values)
    .map(([value, text]) => {
      const checked = s.filters[key].includes(value);
      return `<label class="check" ${key === 'categories' ? `data-category="${esc(value)}"` : ''}><input type="checkbox" id="${prefix}-${key}-${esc(encodeURIComponent(value))}" data-filter="${key}" value="${esc(value)}" ${checked ? 'checked' : ''}>${key === 'categories' ? '<span class="category-dot" aria-hidden="true"></span>' : ''}<span>${esc(text)}</span></label>`;
    })
    .join('');
  const body = `${hint ? `<p class="filter-hint">${esc(hint)}</p>` : ''}${checks}`;
  const count = s.filters[key].length;
  return collapsed
    ? `<details class="filter-section" data-feature-node="${prefix}-section-${key}" ${count || (key === 'categories' && prefix === 'rail' && !filterCount(s)) ? 'open' : ''}><summary>${esc(title)}${count ? `<span>${count}</span>` : ''}${icon('down', 16)}</summary>${body}</details>`
    : `<fieldset class="filter-section"><legend>${esc(title)}</legend>${body}</fieldset>`;
}
function featurePicker(s, context) {
  const a = context === 'chooser' ? s.answers : s;
  return renderFeaturePicker({
    tools,
    selected: context === 'chooser' ? a.features : s.filters.features,
    mode: a.featureMode,
    scopes: a.featureScopes,
    context,
    ...pickerViews[context],
    legacy: FEATURES
  });
}
function capabilityConditions(fact, showDate = true) {
  const scope = Object.entries(fact.scope || {})
    .filter(([, values]) => !values.includes('*'))
    .map(([key, values]) => scopeText({ [key]: values }))
    .join(' · ');
  return `<div class="capability-badges">${fact.status === 'no' ? '<span class="badge caution">Unavailable in this case</span>' : ''}${showDate && fact.checkedAt ? `<span class="badge">Checked ${friendlyDate(fact.checkedAt)}</span>` : ''}<span class="badge">${esc(IMPLEMENTATIONS[fact.implementation] || fact.implementation)}</span>${fact.maturity ? `<span class="badge caution">${esc(fact.maturity)}</span>` : ''}${fact.enabledByDefault === false ? '<span class="badge caution">Disabled by default</span>' : ''}</div>${scope ? `<p class="small muted">${esc(scope)}</p>` : ''}${fact.conditions.length ? `<p class="small muted">${fact.conditions.map(esc).join(' · ')}</p>` : ''}`;
}
function detailedCapabilities(tool) {
  const populated = populatedFeatures([tool]);
  const renderLeaf = (leaf) => {
    const { facts } = capabilityEvidence(tool, leaf.id);
    const count = tools.filter((t) => t !== tool && capabilityResult(t, leaf.id).status === 'yes').length;
    return `<details class="feature" data-capability="${leaf.id}" data-feature-node="detail-${leaf.id}">
      <summary><span>${esc(leaf.label)}</span>${featureStatus(tool, leaf.id)}</summary>
      <div class="feature-body"><p>${esc(leaf.description)}</p>
      ${button('feature-guide', count ? plural(count, 'other tool') + ' with this feature' : 'Explore related features', `data-id="${leaf.id}"`, 'text-button guide-jump')}
      ${
        facts.length
          ? facts
              .map(
                (fact) =>
                  `<div class="capability-fact"><p>${esc(fact.summary)}</p>${capabilityConditions(fact)}${evidenceList(tool, fact.evidence)}</div>`
              )
              .join('')
          : '<p class="small muted">This audit has no implementation evidence for the feature yet.</p>'
      }
      </div></details>`;
  };
  const groups = FEATURE_GROUPS.map((group) => {
    const leaves = group.children
      .flatMap((branch) => branch.children)
      .filter((leaf) => detailShowAll || populated.has(leaf.id));
    if (!leaves.length) return '';
    const preview = leaves
      .filter((leaf) => populated.has(leaf.id))
      .slice(0, 3)
      .map((leaf) => esc(shortLabel(leaf.id)))
      .join(' · ');
    return `<details class="detail-capability-group" data-topic="${group.id}" data-feature-node="detail-${group.id}">
      <summary>${icon(TOPICS[group.id][1])}<span class="topic-name">${esc(TOPICS[group.id][0])}${preview ? `<small class="group-preview">${preview}</small>` : ''}</span><span>${leaves.length}</span>${icon('down', 16)}</summary>
      ${leaves.map(renderLeaf).join('')}</details>`;
  }).join('');
  return `<section class="granular-capabilities" id="verified-features"><h2>Verified features</h2>
   <p class="small muted">${populated.size} features confirmed. Expand a topic to see how each works and who else offers it.</p>
   <label class="check"><input type="checkbox" id="detail-show-all" ${detailShowAll ? 'checked' : ''}>Show unverified capabilities</label>
   ${groups}</section>`;
}
function filters(s, prefix = 'rail') {
  return `<div class="filter-head"><h2>${icon('filters')} Filters</h2>${filterCount(s) ? button('clear-filters', 'Clear all', '', 'text-button') : ''}</div>
    ${filterGroup(s, 'categories', 'Category', LABELS.categories, prefix, '', true)}
    ${filterGroup(s, 'agents', 'Works with', LABELS.agents, prefix, 'Must support all selected agents', true)}
    ${featurePicker(s, prefix)}
    ${filterGroup(s, 'os', 'Operating system', LABELS.os, prefix, 'Match any selected OS', true)}
    ${filterGroup(s, 'interfaces', 'Interface', LABELS.interfaces, prefix, '', true)}
    ${filterGroup(s, 'execution', 'Execution location', LABELS.execution, prefix, '', true)}
    <details class="filter-section" data-feature-node="${prefix}-license" ${s.osi || s.filters.licenses.length ? 'open' : ''}><summary>License${icon('down', 16)}</summary><label class="check"><input type="checkbox" id="${prefix}-only-osi" data-only-osi ${s.osi ? 'checked' : ''}>OSI-approved licenses only</label>${filterGroup(s, 'licenses', 'Exact license', Object.fromEntries([...new Set(tools.map((t) => t.license.name))].sort().map((x) => [x, x])), prefix)}</details>
    ${filterGroup(s, 'status', 'Project status', LABELS.status, prefix, '', true)}
    ${filterGroup(s, 'maturity', 'Maturity', LABELS.maturity, prefix, '', true)}
    ${filterGroup(s, 'forms', 'Tool form', LABELS.forms, prefix, '', true)}
    <div class="filter-footer">Categories overlap. Missing evidence never counts as a confirmed feature.<br><a href="${routeURL(state, 'methodology')}">How we check features</a></div>`;
}
function chips() {
  let html = '';
  for (const key of FILTER_KEYS)
    for (const value of state.filters[key]) {
      const text = key === 'features' ? featureLabel(value, FEATURES) : label(key, value);
      html += button(
        'remove-filter',
        `${esc(text)}${key === 'features' && state.featureScopes[value] ? `<small>${esc(scopeText(state.featureScopes[value]))}</small>` : ''} <span aria-hidden="true">×</span>`,
        `${key === 'categories' ? `data-category="${esc(value)}"` : ''} data-key="${key}" data-value="${esc(value)}" aria-label="Remove ${esc(text)} filter"`,
        'chip'
      );
    }
  if (state.osi)
    html += button(
      'remove-osi',
      'OSI-approved <span aria-hidden="true">×</span>',
      'aria-label="Remove OSI-approved filter"',
      'chip'
    );
  return html
    ? `<div class="filter-chips" aria-label="Applied filters">${state.filters.features.length > 1 ? `<span class="chip feature-mode-chip">Features: ${state.featureMode === 'any' ? 'ANY' : 'ALL'}</span>` : ''}${html}${button('clear-filters', 'Clear all', '', 'text-button')}</div>`
    : '';
}
function tray() {
  const picked = state.compare.map(toolById).filter(Boolean);
  if (!picked.length || state.page === 'compare') return '';
  return `<aside class="compare-tray" aria-label="Selected tools"><span class="selection-list"><strong>${picked.length} of 4 selected</strong> <span class="tray-names">${picked.map((t) => button('remove-comparison', esc(t.name) + icon('close', 13), `data-id="${t.id}" aria-label="Remove ${esc(t.name)} from comparison"`, 'tray-choice')).join('')}</span></span>${button('clear-compare', 'Clear', '', 'text-button')}${picked.length >= 2 ? `<a class="button" href="${routeURL(state, 'compare')}">Compare tools</a>` : `<a class="button secondary" href="${routeURL(state, 'compare')}">Choose another</a>`}</aside>`;
}
function evidenceList(tool, evidence = []) {
  return evidence.length
    ? `<ul class="evidence-list">${evidence.map((e) => `<li>${link(tool, e, `${e.path}${e.line ? ':' + e.line : ''}`)}</li>`).join('')}</ul>`
    : '<p class="small muted">No implementation evidence recorded yet.</p>';
}
function renderTool() {
  const tool = toolById(state.toolId);
  if (!tool)
    return `<div class="page empty-state"><h1>Tool not found</h1><p>This tool may no longer have downloadable source or a commit in the last ${catalog.activityWindowDays} days. Check the link or browse the current catalog.</p><a class="button" href="${routeURL(state, 'browse')}">Return to the directory</a></div>`;
  const verified = Object.values(tool.features).filter((f) => f.status === 'yes').length;
  const { renderAlternatives, highlights } = views();
  return `<article class="page tool-page"><a class="back-link" href="${routeURL(state, 'browse')}">Back to your directory</a><header class="page-header"><div class="tool-heading">${toolIcon(tool)}<h1>${esc(tool.name)}</h1></div><p>${esc(tool.summary)}</p>${tool.aliases.length ? `<p class="small">Also known as ${tool.aliases.map(esc).join(', ')}.</p>` : ''}<div class="row-badges">${badges(tool)}</div><div class="tool-signals"><span>${icon('star', 16)}${metric(tool, 'stars')} stars</span>${tool.metrics.activity ? `<span>${icon('people', 16)}${metric(tool, 'participants')} GitHub participants · 28d</span><span>${icon('pulse', 16)}${metric(tool, 'activeDays')} days active</span>` : ''}</div><div class="detail-actions"><a class="button" href="https://github.com/${esc(tool.repository)}" target="_blank" rel="noopener noreferrer">View repository</a>${button('toggle-tool-compare', selected(tool.id) ? 'Remove from comparison' : 'Add to comparison', `data-id="${tool.id}"`, 'button secondary')}<a class="button secondary" href="${esc(issueURL(tool))}">Suggest a correction</a></div>
    <div class="tool-shortcuts" role="group" aria-label="On this page">
    ${[
      ['verified-features', 'Features'],
      ['similar', 'Similar tools'],
      ['activity', 'Activity'],
      ['setup', 'Setup']
    ]
      .map(([id, label]) => button('jump', label, `data-jump="${id}"`, 'text-button'))
      .join('')}</div></header>
    ${tool.status !== 'active' ? `<div class="notice">${esc(label('status', tool.status))} project. This entry is kept for reference and is excluded from chooser results unless you include archived and unmaintained projects.</div>` : ''}
    <div class="detail-grid"><div>${highlights(tool, 3)}${renderAlternatives(tool)}${detailedCapabilities(tool)}<details class="legacy-audit"><summary>Original broad audit checks</summary><h2>Implemented capabilities</h2><p class="small muted" style="margin:10px 0 18px">${verified} of ${Object.keys(FEATURES).length} capabilities confirmed by this focused source audit. Unknown means we haven’t verified it; it does not mean the feature is absent.</p><div class="feature-list">${Object.entries(
      FEATURES
    )
      .map(([id, info]) => {
        const f = tool.features[id];
        return `<details class="feature"><summary><span>${esc(info.label)}</span>${featureStatus(tool, id)}</summary><div class="feature-body"><p>${esc(f?.summary || 'Not verified in this focused audit.')}</p><p class="small" style="margin-top:10px">Definition: ${esc(info.description)}</p>${evidenceList(tool, f?.evidence)}</div></details>`;
      })
      .join('')}</div>
    </details><h2 class="section-title">Agent integrations</h2><div class="panel">${tool.agents.length ? tool.agents.map((agent) => `<div class="agent-detail"><strong>${esc(label('agents', agent.id))}</strong><p>${esc(agent.integration)}</p>${evidenceList(tool, agent.evidence)}</div>`).join('') : '<p class="small muted">We haven’t verified any agent-specific integrations yet.</p>'}</div>
    ${tool.notes.length ? `<h2 class="section-title">Things to know</h2><div class="panel"><ul class="small muted">${tool.notes.map((note) => `<li>${esc(note)}</li>`).join('')}</ul></div>` : ''}
    <div class="audit-note"><strong>Initial inspection · ${friendlyDate(tool.audit.date)}</strong><p style="margin-top:6px">Evidence is pinned to commit <code>${esc(tool.audit.commit.slice(0, 12))}</code>. Later checks use the same source version. Runtime execution was not tested. An implemented feature can still have version, configuration, or host requirements.</p></div>
    <h2 class="section-title">Compatibility &amp; setup evidence</h2><p class="small muted">Platform and interface information is taken from upstream build configuration and setup documentation. Only the listed environments were checked; unlisted platforms remain unverified.</p>${evidenceList(tool, tool.compatibilityEvidence)}</div>
    <aside>${renderRepository(tool, state)}<section id="setup" class="panel"><h2>At a glance</h2><dl class="facts"><div><dt>License</dt><dd>${link(tool, { path: tool.license.path }, tool.license.name)}<p class="fact-note">${tool.license.osi ? 'OSI-approved license' : 'Source available · check its terms'}${tool.license.note ? '. ' + esc(tool.license.note) : ''}</p></dd></div><div><dt>Operating systems</dt><dd>${tool.os.map((id) => esc(label('os', id))).join(', ') || 'Not verified'}</dd></div><div><dt>Interface</dt><dd>${tool.interfaces.map((id) => esc(label('interfaces', id))).join(', ')}</dd></div><div><dt>Execution</dt><dd>${tool.execution.map((id) => esc(label('execution', id))).join(', ')}</dd></div><div><dt>Workflow</dt><dd>${tool.autonomy.map((id) => esc(label('autonomy', id))).join('; ')}</dd></div><div><dt>Project status / maturity</dt><dd>${esc(label('status', tool.status))} / ${esc(label('maturity', tool.maturity))}</dd></div></dl></section></aside></div></article>${tray()}`;
}
const TASKS = {
  sessions: [
    'Supervise parallel coding sessions',
    'Launch agents, inspect their changes, and stay in control.'
  ],
  delegation: ['Delegate a goal to an agent team', 'Have a lead assign tasks and coordinate the work.'],
  delivery: [
    'Run an ongoing issue-to-review workflow',
    'Pick up work, recover failures, and prepare changes for review.'
  ],
  extend: [
    'Add coordination to an existing setup',
    'Find messaging, worktree, scheduling, or task building blocks.'
  ],
  '': ['I’m exploring', 'Start broad and narrow the field with the next questions.']
};
const QUESTIONS = [
  {
    key: 'task',
    title: 'What do you want help with?',
    hint: 'Choose your main task. This guides the ordering; it does not silently add requirements.',
    options: TASKS
  },
  {
    key: 'agents',
    title: 'Which coding agents do you use?',
    hint: 'Select any you need. A confirmed match must have source evidence for every selected agent. Leave empty for no preference.',
    options: LABELS.agents,
    multi: true
  },
  {
    key: 'os',
    title: 'Which operating system should it run on?',
    hint: 'This is the machine that runs the tool or its server, not just the device you use to browse it.',
    options: { '': 'No preference', ...LABELS.os }
  },
  {
    key: 'interface',
    title: 'How would you like to work?',
    hint: 'Choose your preferred interface. Tools with an unverified interface will appear as possible matches.',
    options: { '': 'No preference', ...LABELS.interfaces }
  },
  {
    key: 'execution',
    title: 'Where should your agents run?',
    hint: 'Local means your machine. Self-hosted means a server you manage. Managed cloud features need accessible implementation evidence too.',
    options: { '': 'No preference', ...LABELS.execution }
  },
  {
    key: 'autonomy',
    title: 'How much should the tool coordinate?',
    hint: 'Choose the workflow you require. This is a capability match, not a guarantee of unattended reliability.',
    options: { '': 'No preference', ...LABELS.autonomy }
  },
  {
    key: 'features',
    title: 'Which features are non-negotiable?',
    hint: 'Choose broad groups or specific capabilities, then decide whether all requirements or any alternative must match. Possible matches explain missing or unverified evidence.',
    options: Object.fromEntries(Object.entries(FEATURES).map(([id, f]) => [id, [f.label, f.description]])),
    multi: true
  }
];
function chooserQuestion() {
  const q = QUESTIONS[state.step];
  const current = state.answers[q.key];
  const matches = recommend(tools, state.answers).confirmed.length;
  return `<div class="page chooser-page"><a class="back-link" href="${routeURL(state, 'browse')}">Back to directory</a><div class="chooser-header"><span class="eyebrow">Find my tool</span><span>Step ${state.step + 1} of ${QUESTIONS.length}</span></div><div class="progress-track" aria-hidden="true"><span style="width:${((state.step + 1) / QUESTIONS.length) * 100}%"></span></div><form id="chooser-form"><fieldset class="question-fieldset"><legend><h1 class="question-title">${esc(q.title)}</h1></legend><p class="question-help" id="question-help">${esc(q.hint)}</p>${
    q.key === 'features'
      ? featurePicker(state, 'chooser')
      : Object.entries(q.options)
          .map(([value, content], index) => {
            const [name, help] = Array.isArray(content) ? content : [content, ''];
            return `<label class="option"><input id="answer-${index}" type="${q.multi ? 'checkbox' : 'radio'}" name="${q.key}" data-answer="${q.key}" value="${esc(value)}" aria-describedby="question-help" ${q.multi ? (current.includes(value) ? 'checked' : '') : current === value ? 'checked' : ''}><span><strong>${esc(name)}</strong>${help ? `<small>${esc(help)}</small>` : ''}</span></label>`;
          })
          .join('')
  }</fieldset>${state.step === 6 ? `<label class="check" style="margin-top:20px"><input type="checkbox" id="include-archived" ${state.answers.includeArchived ? 'checked' : ''}>Include archived and unmaintained projects</label>` : ''}<div class="question-footer">${state.step > 0 ? button('choose-back', 'Back', '', 'button secondary') : '<span></span>'}<span class="question-count" role="status" aria-live="polite">${matches} confirmed ${matches === 1 ? 'candidate' : 'candidates'} so far</span><button type="submit" class="button">${state.step === 6 ? 'See my matches' : 'Continue'}</button></div></form></div>`;
}
function answerChips() {
  const a = state.answers;
  const summaries = [
    TASKS[a.task]?.[0],
    a.agents.map((id) => label('agents', id)).join(', ') || 'Any agent',
    label('os', a.os) || 'Any OS',
    label('interfaces', a.interface) || 'Any interface',
    label('execution', a.execution) || 'Any execution',
    label('autonomy', a.autonomy) || 'Any autonomy',
    a.features.length
      ? (a.featureMode === 'any' ? 'Any of: ' : 'All: ') +
        a.features
          .map(
            (id) =>
              featureLabel(id, FEATURES) +
              (a.featureScopes?.[id] ? ' (' + scopeText(a.featureScopes[id]) + ')' : '')
          )
          .join(', ')
      : 'No mandatory features'
  ];
  return `<div class="answer-summary">${summaries.map((text, step) => button('edit-answer', `${esc(text)} <span aria-hidden="true">✎</span>`, `data-step="${step}" aria-label="Edit answer: ${esc(text)}"`, 'chip')).join('')}</div>`;
}
function reasonList(entries, status) {
  return entries
    .map(
      (r) =>
        `<li><span class="symbol ${status}" aria-hidden="true">${status === 'yes' ? '✓' : status === 'no' ? '—' : '?'}</span><strong>${status === 'no' ? 'Missing: ' : status === 'unknown' ? 'Unverified: ' : ''}${esc(r.label)}</strong>${r.detail ? `<span class="muted"> · ${esc(r.detail)}</span>` : ''}</li>`
    )
    .join('');
}
function recommendationCard(result) {
  const { tool, isMatch, confirmed, missing, unknown, preferred } = result;
  return `<article class="recommendation" data-category="${esc(tool.categories[0])}"><span class="badge ${isMatch ? 'positive' : 'caution'}">${isMatch ? '✓ Confirmed match' : missing.length ? 'Does not meet all requirements' : '? Needs verification'}</span><h3><a href="${toolHref(tool)}">${esc(tool.name)}</a></h3><p>${esc(tool.summary)}</p><div class="row-badges">${badges(tool)}<span class="badge">${esc(tool.license.name)}</span></div><div class="tool-signals"><span>${icon('star', 16)}${metric(tool, 'stars')} stars</span><span>${icon('pulse', 16)}${metric(tool, 'activeDays')} days active</span></div><ul class="reasons">${reasonList(missing, 'no')}${reasonList(unknown, 'unknown')}${reasonList(confirmed, 'yes')}</ul>${!confirmed.length && isMatch ? '<p class="small">No mandatory requirements selected. Explore the features to narrow your choices.</p>' : ''}${preferred.length ? `<p class="small">Relevant to your task: ${preferred.map((id) => esc(FEATURES[id].label.toLowerCase())).join(', ')}.</p>` : ''}<div class="result-actions"><a href="${toolHref(tool)}">Inspect source evidence</a><label class="check">${pick(tool, 'recommendation')}Compare</label></div></article>`;
}
function matchGroup(results, group) {
  const rows = results[group];
  const visible = toolPage(rows, state.matchPages[group], MATCH_PAGE_SIZE);
  const controls = (bottom) =>
    rangeControls(visible, rows.length, {
      bottom,
      group,
      description: rows.length + ' ' + group + ' matches'
    });
  return `<div class="match-group" id="${group}-matches">
    ${controls(false)}
    ${visible.rows.map(recommendationCard).join('')}
    ${controls(true)}
  </div>`;
}

function chooserResults() {
  const results = recommend(tools, state.answers);
  const { confirmed, possible, excluded } = results;
  const count = (rows, label) => rows.length + ' ' + label + (rows.length === 1 ? ' match' : ' matches');
  return `<div class="page chooser-page">
    <a class="back-link" href="${routeURL(state, 'browse')}">Back to directory</a>
    <header class="page-header"><p class="eyebrow">Your field notes</p><h1>Your shortlist, explained.</h1>
      <p>Confirmed matches meet every mandatory requirement in the recorded source audit. Possible matches below explain the gaps.</p>
    </header>
    ${answerChips()}
    <div class="detail-actions">
      ${button('answers-to-filters', 'Browse these requirements', '', 'button secondary')}
      ${button('share', 'Share shortlist', '', 'button secondary')}
      ${button('restart-chooser', 'Start again', '', 'text-button')}
    </div>
    <div class="result-heading">
      <h2>${count(confirmed, 'confirmed')}</h2>
      ${confirmed.length && possible.length ? button('possible-matches', 'See ' + count(possible, 'possible'), '', 'text-button') : ''}
      <span class="small muted">Ordered by task fit, then name</span>
    </div>
    ${confirmed.length ? matchGroup(results, 'confirmed') : '<div class="empty-state"><h2>No confirmed matches yet.</h2><p>Your requirements stay intact. Edit an answer above, or inspect the possible matches to see what needs checking.</p></div>'}
    ${
      possible.length
        ? `<details class="possible-group" data-feature-node="possible" ${!confirmed.length || state.matchPages.possible !== 1 ? 'open' : ''}>
      <summary id="possible-summary">${count(possible, 'possible')} · missing or unverified requirements ▾</summary>
      ${matchGroup(results, 'possible')}
    </details>`
        : ''
    }
    <p class="small muted" style="margin-top:20px">${excluded} archived or unmaintained ${excluded === 1 ? 'project excluded' : 'projects excluded'}. ${button('toggle-archived', state.answers.includeArchived ? 'Exclude archived projects' : 'Include archived projects', '', 'text-button')}</p>
    <div class="audit-note">The chooser checks the catalog against your answers. Popularity has no effect on the order. The evidence comes from reading source code. We have not run these products.</div>
  </div>${tray()}`;
}
function renderMethodology() {
  const { capabilityAudit: audit } = catalog;
  return `<article class="page prose">
    <a class="back-link" href="${routeURL(state, 'browse')}">Back to your directory</a>
    <header class="page-header">
      <p class="eyebrow">Methodology</p>
      <h1>How to read <em>Sheepdog</em></h1>
      <p>Sheepdog helps developers choose tools for coordinating coding agents. We check features in downloadable source code and track public signs of project activity.</p>
    </header>
    <h2>Which tools qualify?</h2>
    <p>We list coding-agent coordination tools that meet two requirements.</p>
    <ol>
      <li><strong>Downloadable source code.</strong> Anyone can inspect the implementation. All licenses qualify, including source-available licenses with restrictions.</li>
      <li><strong>Recent activity.</strong> The repository’s default branch has a commit in the preceding ${catalog.activityWindowDays} days, measured at the latest catalog check on ${friendlyDate(catalog.activityCheckedAt)} (UTC). Merges and automated commits count.</li>
    </ol>
    <p>There is no minimum star count. A tool drops out when it no longer qualifies and can return on a later refresh. Activity charts cover the previous 28 complete UTC days. A project updated only today or 29 days ago can qualify with zero days on the chart.</p>
    <p><a href="https://github.com/jordeu/sheepdog/issues/new?template=add-tool.yml">Suggest a tool on GitHub</a> with its source repository URL. The maintainer checks the code and curates the listing.</p>
    <h2>How much has been checked?</h2>
    <p>Across ${tools.length} tools we have recorded ${audit.facts} findings and confirmed support for ${audit.populated} of ${Object.keys(CAPABILITIES).length} individual features. Each tool has its own source inspection date. The latest checks were on ${friendlyDate(audit.extendedAt || audit.date)}.</p>
    <p>Each finding links to implementation code at a particular version. We inspect how a feature works, such as where a worker starts or how an alert reaches your desktop. We have not run these products or tested every possible combination. New releases can change what is available.</p>
    <dl class="panel">
      <dt>✓ Implemented</dt><dd>We found code for the feature under the stated conditions.</dd>
      <dt>× Not implemented</dt><dd>Explicit evidence rules out the feature for the stated case.</dd>
      <dt>? Unknown</dt><dd>We have insufficient evidence. The feature may be available.</dd>
    </dl>
    <h2>Which features are common?</h2>
    <p>The <a href="${routeURL(state, 'features')}">feature guide</a> counts each tool once per confirmed feature. Ties are alphabetical. Low counts can reflect gaps in the inspection. Use “Maintained tools only” to change the set of tools counted.</p>
    <p>Choose a task to explore a worked example. You can also select your own combination. “Match all” looks for every selection together. “Match any” finds tools that meet at least one selection. Opening results starts a fresh directory search.</p>
    <p>The feature matrix ranks features within your filtered results and puts selected requirements first. Use “Choose features” to view specific columns without removing any tools. “Most matches first” counts all selected columns, including later pages, and uses the directory sort for ties. The tool profile suggests alternatives ordered by the number of confirmed features they share. Related features are chosen by topic, tasks and how often the same tools support both.</p>
    <h2>How to compare alternatives</h2>
    <p>Choose two to four tools. On small screens you can switch between pairs. “Shared features” counts the rows verified for every visible tool. “Show differences only” highlights differences in evidence status, implementation type or recorded conditions. Open a cell for the specific behavior and its source. Two tools with the same status may behave differently.</p>
    <p>Check conditions like the agent, operating system, runtime, notification trigger and action. All conditions on one requirement must be supported by the same recorded implementation. For example, support for mobile push and failure detection separately does not establish that failures trigger a push notification.</p>
    <p>Platform and interface information comes from upstream build configuration and setup documentation. Agent integrations distinguish launching an installed CLI, using a protocol adapter and controlling sessions through an SDK. Check whether an add-on, subscription, separate host or particular version is required.</p>
    <h2>Project activity and community</h2>
    <p>Comparable active user counts are unavailable. Stars are GitHub bookmarks and forks are repository copies. Use the other figures alongside them to judge community participation, distribution and update frequency.</p>
    <p>Activity covers the 28 complete UTC days before each snapshot. We track the whole repository, which may contain several projects.</p>
    <ul>
      <li><strong>Participants</strong> are distinct GitHub accounts that authored a default-branch commit or opened an issue or pull request. Each account counts once. We exclude GitHub-identified bots and unlinked authors. This misses people who use the tool without contributing, and some automated accounts may appear.</li>
      <li><strong>Active days</strong> are days with a default-branch commit, including merges and automation, using the committer date. Read each chart from oldest to newest. Bar height uses a square-root scale relative to that project’s busiest day. Compare totals using the numbers.</li>
      <li><strong>Releases</strong> include published prereleases such as nightly builds. A Git tag alone does not count. The latest release and commit can be newer than the last complete day in the chart.</li>
      <li><strong>npm downloads</strong> cover the named package over the same 28 days. <strong>Binary downloads</strong> count recognized installers and archives on the latest stable GitHub release since it was published. The period varies with the release date. Reinstalls, updates and automated builds can each add downloads. The two channels can overlap, so we keep them separate.</li>
    </ul>
    <p>Creation refers to the repository. Missing metrics sort last. If a chart refresh fails, we label the earlier figures with their date. A temporary GitHub error can leave a source check pending. In that case the last verified commit must still fall in the 30-day window. Refreshing activity never changes the commit used for source inspection.</p>
    <p>Data sources include GitHub’s <a href="https://docs.github.com/en/graphql/reference/objects#repository">repository data</a>, <a href="https://docs.github.com/en/graphql/reference/objects#commit">commit history</a>, <a href="https://docs.github.com/en/rest/releases/releases">releases</a> and <a href="https://docs.github.com/en/rest/releases/assets">asset downloads</a>, plus <a href="https://github.com/npm/registry/blob/main/docs/download-counts.md">npm package downloads</a>.</p>
    <h2>Licenses and project labels</h2>
    <p>Experimental tools, archived projects, plugins and building blocks are labeled. Categories can overlap.</p>
    <p>We display the license found at the inspected commit. Use the OSI-approved filter to narrow the license list. Terms can vary between components. An open-source plugin can require a proprietary host. Follow the license link on each tool to check its terms.</p>
    <p>“Maintained” means the repository was neither archived nor declared unmaintained at inspection. Check recent activity to see how often it changes.</p>
    <h2>Filters and recommendations</h2>
    <p>Multiple categories, platforms, interfaces, execution environments, licenses or statuses allow any choice within that group. The directory then combines groups and requires <strong>all selected agents</strong>. A feature group matches any verified child. Choosing a more specific child replaces the parent requirement. Turn on “Include unverified features” to search the complete vocabulary.</p>
    <p>The <a href="${routeURL(state, 'choose')}">chooser</a> lists confirmed matches first and identifies missing and unknown requirements in possible matches. Your intended task orders results by relevant confirmed capabilities. Ties are alphabetical. Stars have no effect. Archived and unmaintained projects are excluded unless you opt in.</p>
    <p>“Browse these requirements” transfers compatible filters. Autonomy stays in the chooser. The original, broader audit checks remain available for saved links. Each is evaluated independently of the detailed features.</p>
    <details class="legacy-audit"><summary>Original broad feature definitions</summary>
      <dl class="feature-definitions">${Object.values(FEATURES)
        .map((f) => `<dt>${esc(f.label)}</dt><dd>${esc(f.description)}</dd>`)
        .join('')}</dl>
    </details>
    <h2>Help improve the guide</h2>
    <p>For a new tool, share its repository URL. For a correction, include a link to the relevant implementation if you have one.</p>
    <div class="detail-actions">
      <a class="button" href="https://github.com/jordeu/sheepdog/issues/new/choose">Suggest a change</a>
      <a class="button secondary" href="data/catalog.json" download>Download the catalog ↓</a>
      <a class="button secondary" href="data/features.json" download>Download feature definitions ↓</a>
    </div>
  </article>`;
}
function matrixEvidence(target) {
  const tool = toolById(target.dataset.tool),
    id = target.dataset.requirement;
  const scope = Object.hasOwn(state.featureScopes, id) ? state.featureScopes[id] : {};
  const result = capabilityEvidence(tool, id, scope);
  const title = featureLabel(id, FEATURES);
  const desc = Object.hasOwn(CAPABILITIES, id)
    ? CAPABILITIES[id].description
    : Object.hasOwn(FEATURES, id)
      ? FEATURES[id].description
      : 'At least one feature in the selected group must match.';
  evidenceDialog.innerHTML = `<div class="dialog-header"><h2 id="evidence-title">${esc(title)}</h2>${button('close-evidence', icon('close'), 'aria-label="Close evidence"', 'dialog-close')}</div>
    <div class="dialog-body"><p>${esc(desc)}</p><h3>${toolIcon(tool)}${esc(tool.name)}</h3>${featureStatus(tool, id, scope)}
    ${Object.keys(scope).length ? `<p class="muted small">${esc(scopeText(scope))}</p>` : ''}
    ${result.facts.length && result.status !== 'unknown' ? result.facts.map((f) => `<div class="capability-fact">${f.feature === id ? '' : `<h3>${esc(CAPABILITIES[f.feature].label)}</h3>`}<p>${esc(f.summary)}</p>${capabilityConditions(f)}${evidenceList(tool, f.evidence)}</div>`).join('') : `<p>${esc(result.detail)}</p>${result.evidence?.length ? evidenceList(tool, result.evidence) : ''}`}</div>
    <div class="dialog-footer"><a href="${toolHref(tool)}">View tool</a>${Object.hasOwn(CAPABILITIES, id) ? `<a class="button" href="${views().featureHref(id)}">See all implementations</a>` : ''}</div>`;
  evidenceDialog.showModal();
}
// Keep scroll and open evidence local to each history entry. Filters and
// comparison choices live in the URL so a copied link works in a fresh tab.
const positions = new Map();
let displayedHash = location.hash;
history.scrollRestoration = 'manual';
function rememberPosition() {
  const active = document.activeElement;
  positions.set(displayedHash, {
    y: window.scrollY,
    id: active?.id,
    href: active?.getAttribute('href'),
    sections: readSections(main),
    offsets: readOffsets()
  });
  if (positions.size > 40) positions.delete(positions.keys().next().value);
}
function readSections(container) {
  const sectionState = new Map();
  for (const el of container.querySelectorAll('details')) {
    const key = el.dataset.featureNode || el.querySelector(':scope > summary')?.textContent;
    if (key) sectionState.set(key, el.open);
  }
  return sectionState;
}
function restoreSections(container, snapshot) {
  if (!snapshot) return;
  for (const el of container.querySelectorAll('details')) {
    const key = el.dataset.featureNode || el.querySelector(':scope > summary')?.textContent;
    const searching =
      el.matches('.capability-group,.capability-branch') &&
      pickerViews[el.closest('[data-picker]')?.dataset.picker]?.search.trim();
    if (snapshot.has(key) && !searching) el.open = snapshot.get(key);
  }
}
function readOffsets() {
  return [
    '.filter-rail',
    '.filter-rail .capability-tree',
    '.filter-rail .capability-requirements',
    '.topic-list',
    '.table-wrap'
  ].flatMap((selector) => {
    const el = main.querySelector(selector);
    return el ? [[selector, el.scrollLeft, el.scrollTop]] : [];
  });
}
function jumpTo(id) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ block: 'start' });
  const heading = target.querySelector('h2') || target;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}
function render({ focusHeading = false, position } = {}) {
  state.compare = state.compare.filter((id) => toolById(id));
  displayedHash = location.hash;
  const active = document.activeElement;
  const focusId = active?.id;
  const inputStart = active?.selectionStart,
    inputEnd = active?.selectionEnd;
  const openGroups = position?.sections || (!focusHeading && readSections(main));
  const offsets = position?.offsets || (focusHeading ? [] : readOffsets());
  if (state.page === 'tool') main.innerHTML = renderTool();
  else if (state.page === 'choose') main.innerHTML = state.step === 7 ? chooserResults() : chooserQuestion();
  else if (state.page === 'methodology') main.innerHTML = renderMethodology();
  else if (state.page === 'compare') main.innerHTML = renderCompare(views());
  else if (state.page === 'features') main.innerHTML = views().renderFeatures();
  else if (state.page === 'feature') main.innerHTML = views().renderFeature();
  else main.innerHTML = views().renderBrowse();
  restoreSections(main, openGroups);
  for (const [selector, left, top] of offsets) main.querySelector(selector)?.scrollTo(left, top);
  for (const nav of document.querySelectorAll('[data-nav]')) {
    const page = nav.dataset.nav;
    nav.href = routeURL(state, page);
    if (
      page === state.page ||
      (page === 'browse' && state.page === 'tool') ||
      (page === 'features' && state.page === 'feature')
    )
      nav.setAttribute('aria-current', 'page');
    else nav.removeAttribute('aria-current');
  }
  document.getElementById('comparison-count').textContent = state.compare.length || '';
  document.title = `${state.page === 'features' ? 'Feature guide' : state.page === 'feature' ? CAPABILITIES[state.featureId]?.label || 'Feature' : state.page === 'tool' ? toolById(state.toolId)?.name || 'Tool not found' : state.page === 'choose' ? 'Find my tool' : state.page === 'compare' ? 'Compare tools' : state.page === 'methodology' ? 'Methodology' : 'A field guide to coding-agent tools'} — Sheepdog`;
  if (position) {
    const link =
      position.href &&
      [...main.querySelectorAll('a')].find(
        (a) => a.getAttribute('href') === position.href && a.getClientRects().length
      );
    (document.getElementById(position.id) || link || main).focus({ preventScroll: true });
    window.scrollTo(0, position.y);
  } else if (focusHeading) {
    window.scrollTo(0, 0);
    const heading = main.querySelector('h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  } else if (focusId && document.getElementById(focusId)) {
    const element = document.getElementById(focusId);
    element.focus({ preventScroll: true });
    if (element.type === 'search' && inputStart !== null) element.setSelectionRange(inputStart, inputEnd);
  }
}
function update({ navigate = false, focusHeading = false } = {}) {
  const hash = routeURL(state);
  clearTimeout(searchTimer);
  if (navigate && hash !== location.hash) {
    rememberPosition();
    history.pushState(null, '', hash);
  } else history.replaceState(null, '', hash);
  render({ focusHeading });
}
function guideUpdate(navigate = false) {
  const top = main.querySelector('.ranked-results')?.getBoundingClientRect().top;
  const resultsY = window.scrollY + top - 12;
  update({ navigate });
  if (top < 0) window.scrollTo(0, resultsY);
}
function changeToolPage(value) {
  state.toolPage = value === 'all' ? value : Number(value);
  updateResults(true);
  document.getElementById('tool-page')?.focus({ preventScroll: true });
}
function changeMatchPage(control, value) {
  const group = control.closest('[data-matches]').dataset.matches;
  state.matchPages[group] = value === 'all' ? value : Number(value);
  update({ navigate: true });
  const selector = document.getElementById(group + '-page');
  selector?.focus({ preventScroll: true });
  document.getElementById(group + '-matches')?.scrollIntoView({ block: 'start' });
}
function resetToolPage() {
  if (state.toolPage !== 'all') state.toolPage = 1;
}
function updateResults(navigate = false) {
  update({ navigate });
  // A sticky search or filter sheet can change the results far down the page.
  const results = main.querySelector('.results');
  if (results && results.getBoundingClientRect().top < 0) {
    window.scrollBy(0, results.getBoundingClientRect().top - 12);
  }
}
function changePage(hash, restore = false) {
  if (hash !== location.hash) {
    rememberPosition();
    history.pushState(null, '', hash);
  }
  navigateFromLocation(restore);
}
function toast(message) {
  const target = document.getElementById('toast');
  target.textContent = message;
  target.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => target.classList.remove('visible'), 3800);
}
function toggleCompare(id, checked) {
  const next = checked ?? !selected(id);
  if (next && !selected(id) && state.compare.length >= 4) {
    toast('Compare up to four tools. Remove one to add another.');
    render();
    return;
  }
  state.compare = next ? [...new Set([...state.compare, id])] : state.compare.filter((x) => x !== id);
  state.compareView.pair = state.compareView.pair.filter((value) => state.compare.includes(value));
  if (
    state.page === 'compare' &&
    next &&
    state.compare.length > 2 &&
    matchMedia('(max-width:767px)').matches
  ) {
    state.compareView.pair = [state.compareView.pair[0] || state.compare[0], id];
  }
  update();
}
function toggleArray(array, value, checked) {
  return checked ? [...new Set([...array, value])] : array.filter((x) => x !== value);
}
async function share() {
  try {
    await navigator.clipboard.writeText(location.href);
    toast('Link copied. Your selection is included.');
  } catch (_) {
    toast('Copy the address from your browser to share this view.');
  }
}
function openFilters() {
  if (!filterDraft || filterDraftBase !== routeURL(state)) {
    filterDraft = structuredClone(state);
    filterDraftBase = routeURL(state);
  }
  filterDialog.innerHTML = `<div class="dialog-header"><h2 id="filter-dialog-title">Filter tools</h2>${button('close-filters', '×', 'aria-label="Close filters"', 'dialog-close')}</div><div class="dialog-body">${filters(filterDraft, 'sheet')}</div><div class="dialog-footer">${button('clear-filters', 'Clear filters', '', 'text-button')}${button('apply-filters', `Show ${filterTools(tools, filterDraft).length} tools`, '', 'button')}</div>`;
  filterDialog.showModal();
}
function refreshFeatureDialog() {
  const body = filterDialog.querySelector('.dialog-body');
  const scrollTop = body.scrollTop;
  const active = document.activeElement;
  const opened = readSections(body);
  body.innerHTML = filters(filterDraft, 'sheet');
  restoreSections(body, opened);
  body.scrollTop = scrollTop;
  if (active?.id) document.getElementById(active.id)?.focus({ preventScroll: true });
  filterDialog.querySelector('[data-action="apply-filters"]').textContent =
    `Show ${filterTools(tools, filterDraft).length} tools`;
}
function featureInput(input) {
  const context = input.dataset.featureContext || input.dataset.featureMode || input.dataset.featureAll;
  const s = context === 'sheet' ? filterDraft : state,
    a = context === 'chooser' ? s.answers : s;
  const selected = context === 'chooser' ? a.features : s.filters.features;
  if (input.matches('[data-feature-all]')) pickerViews[context].showAll = input.checked;
  else if (input.matches('[data-feature-mode]')) a.featureMode = input.value;
  else if (input.matches('[data-feature-scope]')) {
    a.featureScopes ||= {};
    const id = input.dataset.featureScope;
    if (!Object.hasOwn(a.featureScopes, id))
      Object.defineProperty(a.featureScopes, id, {
        value: {},
        configurable: true,
        enumerable: true,
        writable: true
      });
    if (input.value) a.featureScopes[id][input.dataset.scopeKey] = input.value;
    else delete a.featureScopes[id][input.dataset.scopeKey];
    a.featureScopes = cleanScopes(a.featureScopes, selected);
  } else {
    const next = changeFeatureSelection(selected, a.featureScopes, input.dataset.feature, input.checked);
    if (context === 'chooser') a.features = next.features;
    else s.filters.features = next.features;
    a.featureScopes = next.scopes;
  }
  if (context === 'sheet') return refreshFeatureDialog();
  if (context === 'rail') {
    state.matrixIndex = 0;
    resetToolPage();
  }
  update();
  const replacement = [...main.querySelectorAll('select[data-feature-scope]')].find(
    (el) =>
      el.dataset.featureScope === input.dataset.featureScope && el.dataset.scopeKey === input.dataset.scopeKey
  );
  replacement?.focus({ preventScroll: true });
}
let matrixDraft;
function openMatrixColumns() {
  matrixDraft = [...state.matrixFeatures];
  const rows = rankFeatures(tools, { includeUnknown: true }).filter(
    (row) => row.count || matrixDraft.includes(row.id) || state.guide.picks.includes(row.id)
  );
  rows.sort((a, b) => Number(matrixDraft.includes(b.id)) - Number(matrixDraft.includes(a.id)));
  columnDialog.innerHTML = `
    <div class="dialog-header"><h2 id="column-dialog-title">Choose features</h2>
      ${button('close-columns', icon('close'), 'aria-label="Close columns"', 'dialog-close')}
    </div>
    <div class="matrix-picker">
      <p>Choose columns without filtering out tools. The matrix shows five features at a time.</p>
      ${searchBox('matrix-search', 'Search matrix features', 'Search features', '')}
      <div class="matrix-choices">
        <span role="status" id="matrix-count"></span>
        ${state.guide.picks.length ? button('use-guide-picks', 'Use guide selection', '', 'text-button') : ''}
        ${button('clear-matrix-picks', 'Clear', '', 'text-button')}
      </div>
    </div>
    <div class="dialog-body matrix-options">
      ${rows
        .map(
          (row) => `<label class="check" data-topic="${topicOf(row.id)}">
        <input type="checkbox" data-matrix-feature="${row.id}" ${matrixDraft.includes(row.id) ? 'checked' : ''}>
        <span>${esc(row.label)}<small>${esc(TOPICS[topicOf(row.id)][0])} · ${plural(row.count, 'tool')}</small></span>
      </label>`
        )
        .join('')}
      <p id="matrix-none" hidden>No features found. Try a different search.</p>
    </div>
    <div class="dialog-footer">
      ${button('close-columns', 'Cancel', '', 'text-button')}
      ${button('apply-matrix-picks', 'Apply columns', '', 'button')}
    </div>`;
  updateMatrixPicker();
  columnDialog.showModal();
  document.getElementById('matrix-search').focus();
}
function updateMatrixPicker() {
  const query = document.getElementById('matrix-search').value.trim();
  let visible = 0;
  for (const input of columnDialog.querySelectorAll('[data-matrix-feature]')) {
    const id = input.dataset.matrixFeature;
    input.checked = matrixDraft.includes(id);
    const matches = !query || matchesFeature(id, query);
    input.closest('label').hidden = !matches;
    if (matches) visible++;
  }
  document.getElementById('matrix-none').hidden = visible > 0;
  document.getElementById('matrix-count').textContent = matrixDraft.length + ' selected';
  columnDialog.querySelector('[data-action="apply-matrix-picks"]').textContent = matrixDraft.length
    ? 'Apply columns'
    : 'Show all features';
}
function setMatrixFeatures(features) {
  state.matrixFeatures = [...features];
  if (!features.length) state.matrixByMatches = false;
  state.matrixTopic = '';
  if (state.matrixByMatches) resetToolPage();
  state.matrixIndex = 0;
  update({ navigate: true });
}
function openColumns() {
  columnDraft = [...state.columns];
  columnDialog.innerHTML = `<div class="dialog-header"><h2 id="column-dialog-title">Table columns</h2>${button('close-columns', '×', 'aria-label="Close columns"', 'dialog-close')}</div><div class="dialog-body"><p class="small muted">Tool names always stay visible.</p>${Object.entries(
    COLUMNS
  )
    .map(
      ([id, text]) =>
        `<label class="check"><input type="checkbox" data-column="${id}" ${columnDraft.includes(id) ? 'checked' : ''}>${esc(text)}</label>`
    )
    .join(
      ''
    )}</div><div class="dialog-footer">${button('reset-columns', 'Reset defaults', '', 'text-button')}${button('apply-columns', 'Apply columns', '', 'button')}</div>`;
  columnDialog.showModal();
}
document.addEventListener('click', (event) => {
  if (event.target.closest('.skip')) {
    event.preventDefault();
    main.focus();
    return;
  }
  const anchor = event.target.closest('a[href^="#/"]');
  if (
    anchor &&
    !event.defaultPrevented &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    !event.button &&
    !anchor.target
  ) {
    event.preventDefault();
    const jump = anchor.dataset.jump;
    if (!jump || anchor.hash !== location.hash)
      changePage(anchor.hash, anchor.matches('.back-link,.breadcrumbs a:first-child'));
    if (jump) jumpTo(jump);
    return;
  }
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'share') return void share();
  if (action === 'jump') return jumpTo(target.dataset.jump);
  if (action === 'compare-tab') {
    state.compareView.tab = target.dataset.tab;
    if (state.compareView.mode === 'shared') state.compareView.mode = 'all';
    return update({ navigate: true });
  }
  if (action === 'set-view') {
    state.view = target.dataset.view;
    return update({ navigate: true });
  }
  if (action === 'guide-workflow') {
    state.guide.workflow = state.guide.workflow === target.dataset.id ? '' : target.dataset.id;
    state.guide.topic = '';
    state.guide.query = '';
    return guideUpdate(true);
  }
  if (action === 'guide-topic') {
    state.guide.topic = target.dataset.id;
    state.guide.workflow = '';
    state.guide.query = '';
    return guideUpdate(true);
  }
  if (action === 'clear-guide-picks' || action === 'remove-guide-pick') {
    state.guide.picks =
      action === 'clear-guide-picks' ? [] : state.guide.picks.filter((id) => id !== target.dataset.id);
    return update();
  }
  if (action === 'reset-guide') {
    Object.assign(state.guide, { query: '', topic: '', workflow: '', order: 'common', active: false });
    return guideUpdate();
  }
  if (action === 'possible-matches') {
    main.querySelector('.possible-group').open = true;
    return jumpTo('possible-summary');
  }
  if (action === 'match-page') return changeMatchPage(target, target.dataset.page);
  if (action === 'tool-page') return changeToolPage(target.dataset.page);
  if (action === 'matrix-page') {
    state.matrixIndex = Number(target.dataset.start);
    return update();
  }
  if (action === 'matrix-columns') return openMatrixColumns();
  if (action === 'all-matrix-columns') return setMatrixFeatures([]);
  if (action === 'clear-matrix-picks' || action === 'use-guide-picks') {
    matrixDraft = action === 'use-guide-picks' ? [...state.guide.picks] : [];
    document.getElementById('matrix-search').value = '';
    return updateMatrixPicker();
  }
  if (action === 'apply-matrix-picks') {
    columnDialog.close();
    return setMatrixFeatures(matrixDraft);
  }
  if (action === 'matrix-evidence') return matrixEvidence(target);
  if (action === 'close-evidence') return evidenceDialog.close();
  if (action === 'feature-guide') {
    return changePage(views().featureHref(target.dataset.id));
  }
  if (action === 'more-alternatives') {
    const more = target.getAttribute('aria-expanded') !== 'true';
    const list = target.previousElementSibling;
    [...list.children].slice(3).forEach((item) => (item.hidden = !more));
    target.setAttribute('aria-expanded', String(more));
    target.textContent = more ? 'Show fewer alternatives' : `Show all ${list.children.length} alternatives`;
    return;
  }
  if (action === 'reset-compare-view') {
    Object.assign(state.compareView, { topic: '', query: '', mode: 'all' });
    return update();
  }
  if (action === 'show-filters') return openFilters();
  if (action === 'close-filters') return filterDialog.close();
  if (action === 'apply-filters') {
    resetToolPage();
    state.matrixIndex = 0;
    state.filters = filterDraft.filters;
    state.osi = filterDraft.osi;
    state.featureMode = filterDraft.featureMode;
    state.featureScopes = filterDraft.featureScopes;
    filterDraft = undefined;
    filterDialog.close();
    return updateResults();
  }
  if (action === 'show-columns') return openColumns();
  if (action === 'close-columns') return columnDialog.close();
  if (action === 'apply-columns') {
    state.columns = columnDraft;
    columnDialog.close();
    return update();
  }
  if (action === 'reset-columns') {
    columnDraft = [...DEFAULT_COLUMNS];
    for (const input of columnDialog.querySelectorAll('[data-column]'))
      input.checked = columnDraft.includes(input.dataset.column);
    return;
  }
  if (
    [
      'remove-filter',
      'remove-osi',
      'clear-filters',
      'reset-browse',
      'clear-capability-conditions',
      'remove-capability'
    ].includes(action) &&
    !filterDialog.open
  ) {
    state.matrixIndex = 0;
    resetToolPage();
  }
  if (action === 'sort' || action === 'reverse-sort') resetToolPage();
  if (action === 'clear-filters') {
    if (filterDialog.open && target.closest('#filter-dialog')) {
      filterDraft.filters = emptyFilters();
      filterDraft.osi = false;
      filterDraft.featureMode = 'all';
      filterDraft.featureScopes = {};
      refreshFeatureDialog();
      filterDialog.querySelector('[data-action="apply-filters"]').textContent =
        `Show ${filterTools(tools, filterDraft).length} tools`;
      return;
    }
    state.filters = emptyFilters();
    state.osi = false;
    state.featureMode = 'all';
    state.featureScopes = {};
  } else if (action === 'remove-filter') {
    state.filters[target.dataset.key] = state.filters[target.dataset.key].filter(
      (x) => x !== target.dataset.value
    );
    state.featureScopes = cleanScopes(state.featureScopes, state.filters.features);
  } else if (action === 'clear-capability-conditions') {
    const context = target.dataset.featureContext;
    const s = context === 'sheet' ? filterDraft : state,
      a = context === 'chooser' ? s.answers : s;
    delete a.featureScopes[target.dataset.feature];
    if (context === 'sheet') return refreshFeatureDialog();
  } else if (action === 'remove-capability') {
    const context = target.dataset.featureContext;
    const s = context === 'sheet' ? filterDraft : state;
    const a = context === 'chooser' ? s.answers : s;
    const selected = context === 'chooser' ? a.features : s.filters.features;
    const next = changeFeatureSelection(selected, a.featureScopes, target.dataset.feature, false);
    if (context === 'chooser') a.features = next.features;
    else s.filters.features = next.features;
    a.featureScopes = next.scopes;
    if (context === 'sheet') return refreshFeatureDialog();
  } else if (action === 'remove-osi') state.osi = false;
  else if (action === 'reset-browse') {
    state.filters = emptyFilters();
    state.osi = false;
    state.featureMode = 'all';
    state.featureScopes = {};
    state.q = '';
  } else if (action === 'reverse-sort') state.dir = state.dir === 'asc' ? 'desc' : 'asc';
  else if (action === 'sort') {
    state.dir =
      state.sort === target.dataset.sort
        ? state.dir === 'asc'
          ? 'desc'
          : 'asc'
        : target.dataset.sort === 'name'
          ? 'asc'
          : 'desc';
    state.sort = target.dataset.sort;
  } else if (action === 'toggle-tool-compare') return toggleCompare(target.dataset.id);
  else if (action === 'remove-comparison') return toggleCompare(target.dataset.id, false);
  else if (action === 'clear-compare') {
    state.compare = [];
    state.compareView = parseRoute('').compareView;
  } else if (action === 'choose-back') {
    state.step = Math.max(0, state.step - 1);
    return update({ navigate: true, focusHeading: true });
  } else if (action === 'edit-answer') {
    state.step = Number(target.dataset.step);
    return update({ navigate: true, focusHeading: true });
  } else if (action === 'restart-chooser') {
    state.answers = parseRoute('').answers;
    state.step = 0;
    return update({ navigate: true, focusHeading: true });
  } else if (action === 'toggle-archived') {
    state.matchPages = { confirmed: 1, possible: 1 };
    state.answers.includeArchived = !state.answers.includeArchived;
  } else if (action === 'answers-to-filters') {
    state = chooserSelection(state);
    update({ navigate: true, focusHeading: true });
    if (state.answers.autonomy)
      toast('Agents, OS, interface, execution, and features transferred. Autonomy stays in the chooser.');
    return;
  } else return;
  update();
});
document.addEventListener('change', (event) => {
  const input = event.target;
  if (input.matches('[data-guide-pick]')) {
    const y = input.getBoundingClientRect().top;
    state.guide.picks = toggleArray(state.guide.picks, input.dataset.guidePick, input.checked);
    update();
    const diff = document.getElementById(input.id).getBoundingClientRect().top - y;
    if (window.scrollY > 0 && diff) window.scrollBy(0, diff);
    return;
  }
  if (input.id === 'guide-mode') {
    state.guide.mode = input.value;
    return update();
  }
  if (input.id === 'guide-topic') {
    state.guide.topic = input.value;
    state.guide.workflow = '';
    return guideUpdate();
  }
  if (input.id === 'guide-order') {
    state.guide.order = input.value;
    return guideUpdate();
  }
  if (input.id === 'guide-active') {
    state.guide.active = input.checked;
    return guideUpdate();
  }
  if (input.matches('[data-match-page]')) return changeMatchPage(input, input.value);
  if (input.matches('[data-tool-page]')) return changeToolPage(input.value);
  if (input.id === 'matrix-topic') {
    state.matrixTopic = input.value;
    state.matrixIndex = 0;
    return update();
  }
  if (input.id === 'matrix-order') {
    state.matrixByMatches = input.checked;
    resetToolPage();
    return update();
  }
  if (input.matches('[data-matrix-feature]')) {
    matrixDraft = toggleArray(matrixDraft, input.dataset.matrixFeature, input.checked);
    return updateMatrixPicker();
  }
  if (input.id === 'explain-features') {
    state.compareView.explain = input.checked;
    return update();
  }
  if (input.id === 'compare-topic') {
    state.compareView.topic = input.value;
    return update();
  }
  if (input.id === 'compare-add' && input.value) return toggleCompare(input.value, true);
  if (input.matches('[data-feature], [data-feature-mode], [data-feature-all], [data-feature-scope]'))
    return featureInput(input);
  if (input.id === 'detail-show-all') {
    detailShowAll = input.checked;
    return render();
  }
  if (input.matches('[data-compare]')) return toggleCompare(input.dataset.compare, input.checked);
  if (input.matches('[data-filter], [data-only-osi]')) {
    const s = input.closest('#filter-dialog') ? filterDraft : state;
    if (input.matches('[data-only-osi]')) s.osi = input.checked;
    else
      s.filters[input.dataset.filter] = toggleArray(
        s.filters[input.dataset.filter],
        input.value,
        input.checked
      );
    if (input.closest('#filter-dialog')) {
      filterDialog.querySelector('[data-action="apply-filters"]').textContent =
        `Show ${filterTools(tools, filterDraft).length} tools`;
      return;
    }
    state.matrixIndex = 0;
    resetToolPage();
    update();
  } else if (input.matches('[data-column]'))
    columnDraft = toggleArray(columnDraft, input.dataset.column, input.checked);
  else if (input.id === 'sort-select') {
    resetToolPage();
    state.sort = input.value;
    update();
  } else if (input.matches('[data-answer]')) {
    const key = input.dataset.answer;
    state.answers[key] =
      input.type === 'checkbox' ? toggleArray(state.answers[key], input.value, input.checked) : input.value;
    update();
  } else if (input.id === 'include-archived') {
    state.answers.includeArchived = input.checked;
    update();
  } else if (input.id === 'differences-only' || input.id === 'shared-only') {
    state.compareView.mode = !input.checked
      ? 'all'
      : input.id === 'differences-only'
        ? 'different'
        : 'shared';
    update();
  } else if (input.matches('[data-compare-slot]')) {
    const slot = Number(input.dataset.compareSlot),
      other = slot === 0 ? 1 : 0;
    const pair = [...main.querySelectorAll('[data-compare-slot]')].map(
      (select) => select.querySelector('[selected]').value
    );
    if (pair[other] === input.value) pair[other] = pair[slot];
    pair[slot] = input.value;
    state.compareView.pair = pair;
    update();
  }
});
document.addEventListener('input', (event) => {
  if (event.target.id === 'matrix-search') {
    updateMatrixPicker();
    columnDialog.querySelector('.matrix-options').scrollTop = 0;
    return;
  }
  if (event.target.matches('[data-feature-search]')) {
    const context = event.target.dataset.featureSearch;
    pickerViews[context].search = event.target.value;
    const input = event.target,
      start = input.selectionStart,
      end = input.selectionEnd;
    if (context === 'sheet') refreshFeatureDialog();
    else render();
    const replacement = document.getElementById(input.id);
    replacement?.focus({ preventScroll: true });
    replacement?.setSelectionRange(start, end);
    return;
  }
  const { id, value } = event.target;
  if (!['search', 'guide-search', 'compare-search'].includes(id)) return;
  clearTimeout(searchTimer);
  if (id === 'search') {
    resetToolPage();
    state.q = value;
    state.matrixIndex = 0;
  }
  if (id === 'guide-search') state.guide.query = value;
  if (id === 'compare-search') state.compareView.query = value;
  searchTimer = setTimeout(
    () => (id === 'guide-search' ? guideUpdate() : id === 'search' ? updateResults() : update()),
    100
  );
});
main.addEventListener('submit', (event) => {
  if (event.target.id !== 'chooser-form') return;
  event.preventDefault();
  state.matchPages = { confirmed: 1, possible: 1 };
  state.step = Math.min(7, state.step + 1);
  update({ navigate: true, focusHeading: true });
});
function navigateFromLocation(restore = false) {
  for (const dialog of [evidenceDialog, filterDialog, columnDialog]) if (dialog.open) dialog.close();
  clearTimeout(searchTimer);
  const next = parseRoute(location.hash);
  if (next.toolId !== state.toolId) detailShowAll = false;
  state = next;
  render({ focusHeading: true, position: restore ? positions.get(location.hash) : null });
}
function restoreLocation() {
  if (displayedHash === location.hash) return;
  rememberPosition();
  navigateFromLocation(true);
}
window.addEventListener('hashchange', restoreLocation);
window.addEventListener('popstate', restoreLocation);
render();

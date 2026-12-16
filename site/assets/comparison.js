import {
  CAPABILITIES,
  FEATURE_GROUPS,
  capabilityResult,
  capabilityEvidence,
  featureLabel,
  populatedFeatures
} from './capabilities.js';
import { FEATURES, LABELS, COMPARE_TABS, routeURL } from './model.js';
import { TOPICS, matchesFeature, topicOf } from './discovery.js';
import { scopeText } from './feature-picker.js';
import {
  esc,
  button,
  icon,
  friendlyDate,
  number,
  metric,
  metricLabel,
  activityChart,
  options,
  topicOptions,
  plural,
  searchBox
} from './ui.js';

const labels = (key, values) =>
  values
    .map((value) => LABELS[key][value])
    .sort()
    .join(', ') || 'Unverified';

export function renderRepository(tool, state) {
  const { metrics: m } = tool;
  const a = m.activity;
  const repo = 'https://github.com/' + tool.repository;
  const github = (path, text) =>
    `<a href="${esc(repo + path)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;
  const binary =
    m.binaryDownloads != null
      ? github('/releases/tag/' + encodeURIComponent(m.binaryRelease), m.binaryRelease)
      : '';
  return `<section id="activity" class="panel repository"><h2>Project activity</h2>
      ${
        a
          ? `<p class="activity-summary"><strong>${a.activeDays} of 28 days active</strong> · ${plural(a.commits, 'commit')}</p>${activityChart(tool, true)}
        <dl class="facts"><div><dt>GitHub participants</dt><dd>${number(a.participants)}</dd></div></dl>
        <p class="small muted">${plural(a.authors, 'commit author')} and ${plural(a.openers, 'issue or PR author')}. Each GitHub account counts once across both groups.</p>
        <dl class="facts"><div><dt>Releases in 28 days</dt><dd>${a.releases}${a.prereleases ? ` (including ${plural(a.prereleases, 'prerelease')})` : ''}</dd></div></dl>`
          : ''
      }
      <dl class="facts">
      <div><dt>GitHub stars</dt><dd>${github('/stargazers', metric(tool, 'stars'))}</dd></div>
      <div><dt>Forks</dt><dd>${github('/forks', metric(tool, 'forks'))}</dd></div>
      ${m.npmDownloads != null ? `<div><dt>npm downloads · 28 days</dt><dd><a href="https://api.npmjs.org/downloads/point/${a.start}:${a.end}/${esc(m.npmPackage)}" target="_blank" rel="noopener noreferrer">${number(m.npmDownloads)}</a><small>${esc(m.npmPackage)}</small></dd></div>` : ''}
      ${binary ? `<div><dt>Binary downloads · one release</dt><dd>${number(m.binaryDownloads)}<small>${binary} · since ${friendlyDate(m.binaryPublished)}</small></dd></div>` : ''}
      <div><dt>Last commit</dt><dd>${github('/commit/' + m.head, metric(tool, 'commit'))}</dd></div>
      <div><dt>Latest release</dt><dd>${m.releaseTag ? github('/releases/tag/' + encodeURIComponent(m.releaseTag), metric(tool, 'release')) : metric(tool, 'release')}<small>${esc(m.releaseTag)}${m.prerelease ? ' · prerelease' : ''}</small></dd></div>
      <div><dt>Repository created</dt><dd>${metric(tool, 'created')}</dd></div></dl>
      <p class="source-meta">Activity snapshot from ${friendlyDate(m.fetchedAt)}. Stars and downloads indicate interest. Active user counts are unavailable.${m.error ? ' The latest refresh was incomplete. Activity figures are from the previous check.' : ''}</p>
      <a class="small" href="${routeURL(state, 'methodology')}">How we measure activity</a></section>`;
}

function rowFor(id, picked, scopes, { featureHref, capabilityConditions, evidenceList, state }, prefix) {
  const scope = Object.hasOwn(scopes, id) ? scopes[id] : {};
  const name = featureLabel(id, FEATURES);
  const title = Object.hasOwn(CAPABILITIES, id) ? `<a href="${featureHref(id)}">${esc(name)}</a>` : esc(name);
  const results = picked.map((t) => capabilityEvidence(t, id, scope));
  const description = CAPABILITIES[id]?.description || FEATURES[id]?.description;
  const explanation =
    state.compareView.explain && description
      ? `<small class="row-description">${esc(description)}</small>`
      : '';
  return {
    id,
    title: title + (Object.keys(scope).length ? `<small>${esc(scopeText(scope))}</small>` : '') + explanation,
    values: results.map(({ status, facts }) =>
      JSON.stringify([
        status,
        facts.map(({ feature, status, scope, conditions, implementation, maturity, enabledByDefault }) => ({
          feature,
          status,
          scope,
          conditions,
          implementation,
          maturity,
          enabledByDefault
        }))
      ])
    ),
    shared: results.every((r) => r.status === 'yes'),
    cells: results.map(({ status, facts, detail, evidence }, i) => {
      const statusText = status === 'yes' ? 'Implemented' : status === 'no' ? 'Not implemented' : 'Unknown';
      const text = `<span class="status-text ${status}">${status === 'yes' ? icon('check', 16) : status === 'no' ? '×' : '?'} ${statusText}</span>`;
      if (status === 'unknown') return text;
      const tool = picked[i];
      const hasSetup = facts.some(
        (f) =>
          f.status === 'no' ||
          f.implementation !== 'builtin' ||
          f.conditions.length ||
          f.enabledByDefault === false ||
          f.maturity
      );
      const note = hasSetup ? '<small class="condition-note">Check setup</small>' : '';
      return `<details data-feature-node="${prefix}-${esc(id)}-${tool.id}" class="compare-evidence"><summary>${text}${note}${icon('down', 14)}</summary>${facts.length ? facts.map((f) => `<div class="compare-condition">${f.feature === id ? '' : `<strong>${esc(CAPABILITIES[f.feature].label)}</strong>`}<p>${esc(f.summary)}</p>${capabilityConditions(f)}${evidenceList(tool, f.evidence)}</div>`).join('') : `<div class="compare-condition">${esc(detail)}${evidenceList(tool, evidence)}</div>`}</details>`;
    })
  };
}

function overview(picked) {
  const values = (title, get) => {
    const cells = picked.map(get);
    return { title, cells, values: cells };
  };
  const metricRow = (key) => values(metricLabel(key), (t) => esc(metric(t, key)));
  const details = [
    values('Supported agents', (t) =>
      esc(
        labels(
          'agents',
          t.agents.map((a) => a.id)
        )
      )
    ),
    ...['interfaces', 'os', 'execution'].map((key, i) =>
      values(['Interface', 'Operating systems', 'Execution'][i], (t) => esc(labels(key, t[key])))
    ),
    values('License', (t) => esc(t.license.name)),
    values('Project status', (t) => esc(LABELS.status[t.status])),
    values('Maturity', (t) => esc(LABELS.maturity[t.maturity])),
    values('Tool type', (t) => esc(LABELS.forms[t.form]))
  ];
  const stats = [
    metricRow('stars'),
    metricRow('participants'),
    values('Days with commits · 28d', (t) => metric(t, 'activeDays') + activityChart(t)),
    metricRow('commits'),
    metricRow('authors'),
    values(
      'Releases · 28d',
      (t) =>
        metric(t, 'releases') +
        (t.metrics.activity?.prereleases
          ? ` <small>Includes ${plural(t.metrics.activity.prereleases, 'prerelease')}</small>`
          : '')
    ),
    metricRow('commit'),
    metricRow('release'),
    metricRow('forks'),
    metricRow('created'),
    values('npm downloads · 28d', (t) =>
      t.metrics.npmDownloads == null
        ? 'Not tracked'
        : number(t.metrics.npmDownloads) + `<small>${esc(t.metrics.npmPackage)}</small>`
    ),
    values('Binary downloads · one release', (t) =>
      t.metrics.binaryDownloads == null
        ? 'Not tracked'
        : number(t.metrics.binaryDownloads) +
          `<small>${esc(t.metrics.binaryRelease)} since ${friendlyDate(t.metrics.binaryPublished)}</small>`
    ),
    values(
      'Metrics checked',
      (t) => friendlyDate(t.metrics.fetchedAt) + (t.metrics.error ? ' · Previous snapshot' : '')
    )
  ];
  return { activity: ['Project activity', stats], setup: ['Compatibility', details] };
}

export function comparisonFeatures(picked, state) {
  const fromChooser = state.compareView.source === 'chooser';
  const selected = new Set(
    fromChooser
      ? state.answers.features
      : [...state.filters.features, ...(state.view === 'matrix' ? state.matrixFeatures : [])]
  );
  const scopes = fromChooser ? state.answers.featureScopes : state.featureScopes;
  const ids = [...populatedFeatures(picked)].filter((id) => !selected.has(id));
  const shared = ids.filter((id) => picked.every((t) => capabilityResult(t, id).status === 'yes'));
  const term = state.compareView.query.trim().toLowerCase(),
    topic = state.compareView.topic;
  const matches = (id) =>
    (!topic || topicOf(id) === topic) &&
    (!term ||
      (Object.hasOwn(CAPABILITIES, id)
        ? matchesFeature(id, term)
        : featureLabel(id, FEATURES).toLowerCase().includes(term)));
  const requirements = [...selected].filter(matches);
  const sharedCount =
    shared.filter(matches).length +
    requirements.filter((id) => picked.every((t) => capabilityResult(t, id, scopes[id]).status === 'yes'))
      .length;
  return {
    selected: requirements,
    ids: ids.filter(matches),
    shared: shared.filter(matches),
    scopes,
    sharedCount
  };
}

function comparisonTable(picked, mobile, helpers, features) {
  const { state, toolHref, toolIcon } = helpers;
  const { mode, topic, tab, query, source } = state.compareView;
  const { selected, ids, shared, scopes } = features;
  const prefix = mobile ? 'mobile' : 'desktop';
  const section = (name, ids, where = {}) => [
    name,
    ids.map((id) => rowFor(id, picked, where, helpers, prefix))
  ];
  const sharedSet = new Set(shared);
  const sections =
    tab === 'features'
      ? [
          section(
            source === 'chooser'
              ? 'Chooser requirements'
              : state.view === 'matrix' && state.matrixFeatures.length
                ? 'Selected features'
                : 'Your requirements',
            selected,
            scopes
          ),
          section('Shared features', shared),
          ...FEATURE_GROUPS.map((g) =>
            section(
              TOPICS[g.id][0],
              ids.filter((id) => topicOf(id) === g.id && !sharedSet.has(id))
            )
          )
        ]
      : [overview(picked)[tab]];
  if (tab === 'features' && !query.trim() && !topic && mode !== 'shared') {
    const [, original] = section(
      'Original broad checks',
      Object.keys(FEATURES).filter((id) => !selected.includes(id))
    );
    sections.push([
      'Original broad checks',
      original.map((row) => ({ ...row, title: 'Original check: ' + row.title }))
    ]);
  }
  const span = picked.length + Number(!mobile);
  const html = sections
    .map(([title, rows], group) => {
      const visible = rows.filter((row) =>
        mode === 'different'
          ? new Set(row.values).size > 1
          : tab === 'features' && mode === 'shared'
            ? row.shared
            : true
      );
      if (!visible.length) return '';
      return `<tbody><tr class="comparison-section"><th colspan="${span}" scope="rowgroup">${esc(title)} <span>${visible.length}</span></th></tr>
      ${visible
        .map((row, i) => {
          const id = `${prefix}-row-${group}-${i}`;
          return `<tr class="comparison-row"><th id="${id}" scope="row" ${mobile ? `colspan="${span}"` : ''}>${row.title}</th>${mobile ? '</tr><tr class="value-pair">' : ''}${row.cells.map((cell, j) => `<td headers="${prefix}-tool-${j} ${id}">${cell}</td>`).join('')}</tr>`;
        })
        .join('')}</tbody>`;
    })
    .join('');
  return `<div class="${prefix}-compare-table">
    <table class="compare-table"><caption class="sr-only">Compare ${picked.map((t) => esc(t.name)).join(' and ')}</caption>
    <thead><tr>${mobile ? '' : '<th scope="col">' + COMPARE_TABS[tab] + '</th>'}${picked
      .map(
        (
          tool,
          i
        ) => `<th scope="col" id="${prefix}-tool-${i}"><div>${toolIcon(tool)}<a class="tool-name" href="${toolHref(tool)}">${esc(tool.name)}</a>${button('remove-comparison', icon('close', 16), `data-id="${tool.id}" aria-label="Remove ${esc(tool.name)} from comparison" title="Remove ${esc(tool.name)}"`, 'compare-remove')}</div>
    ${tab === 'features' ? `<div class="compare-signals"><span>${icon('star', 13)}${metric(tool, 'stars')}<span class="sr-only"> GitHub stars</span></span>${tool.metrics.activity ? `<span>${metric(tool, 'activeDays')} days active</span>` : ''}</div>` : ''}</th>`
      )
      .join('')}</tr></thead>
    ${html || `<tbody><tr><td class="compare-empty" colspan="${span}">No rows match these filters. ${button('reset-compare-view', 'Show all rows', '', 'text-button')}</td></tr></tbody>`}</table></div>`;
}

export function renderCompare(helpers) {
  const { state, tools, toolHref, toolIcon, showShare, metricNote } = helpers;
  const picked = state.compare.map((id) => tools.find((t) => t.id === id)).filter(Boolean);
  const { mode, topic, query, pair, tab, explain } = state.compareView;
  const chosen = pair.map((id) => picked.find((t) => t.id === id)).filter(Boolean);
  const mobilePicked = chosen.length === 2 && chosen[0] !== chosen[1] ? chosen : picked.slice(0, 2);
  const add =
    picked.length < 4
      ? `<label class="add-tool">${icon('plus', 17)}<select id="compare-add" aria-label="Add a tool to compare">${options({ '': 'Add a tool', ...Object.fromEntries(tools.filter((t) => !picked.includes(t)).map((t) => [t.id, t.name])) }, '')}</select></label>`
      : '';
  const empty = `<section class="compare-builder"><h2>${picked.length ? 'Choose one more tool' : 'Choose two to four tools'}</h2><p>Start with a tool you know, then pick an alternative to see which features they share.</p>
    <div class="builder-options">${tools.map((t) => `<label>${toolIcon(t)}<span>${esc(t.name)}<small>${esc(LABELS.categories[t.categories[0]])} ${t.status !== 'active' ? ' · ' + esc(LABELS.status[t.status]) : ''}</small></span>${helpers.pick(t, 'builder')}</label>`).join('')}</div></section>`;
  const desktopFeatures = comparisonFeatures(picked, state),
    mobileFeatures = comparisonFeatures(mobilePicked, state);
  const guidance = {
    features: 'Open an implementation for setup and source. Unknown means support remains unverified.',
    activity:
      'Compare GitHub interest, public participation and update frequency. Downloads can include repeat installs.',
    setup: 'Check the available agents, operating systems, interfaces and license before choosing a tool.'
  };
  return `<div class="page compare-page">
    <a class="back-link" href="${routeURL(state, 'browse')}">Back to your directory</a>
    <header class="guide-head"><div><h1>Compare <em>tools</em></h1>${picked.length >= 2 ? `<p>${guidance[tab]}</p>` : ''}</div>
    <div class="compare-actions">${add}${showShare('Share comparison')}</div></header>
    ${
      picked.length < 2
        ? empty
        : `<div class="compare-tabs">
    <div class="view-switch" role="group" aria-label="Comparison view">${Object.entries(COMPARE_TABS)
      .map(([id, label]) =>
        button('compare-tab', label, `id="tab-${id}" data-tab="${id}" aria-pressed="${tab === id}"`)
      )
      .join('')}</div>
    ${tab === 'features' ? `<label class="check"><input type="checkbox" id="explain-features" ${explain ? 'checked' : ''}>Explain features</label>` : ''}</div>
    <div class="compare-controls">
    ${
      tab === 'features'
        ? `${searchBox('compare-search', 'Search comparison features', 'Find a feature', query)}
    <select id="compare-topic" aria-label="Filter comparison by topic">${topicOptions(topic)}</select>`
        : ''
    }
    <label class="check"><input type="checkbox" id="differences-only" ${mode === 'different' ? 'checked' : ''}>Show differences only</label>
    ${tab === 'features' ? `<label class="check"><input type="checkbox" id="shared-only" ${mode === 'shared' ? 'checked' : ''}>Shared features <span class="desktop-count">${desktopFeatures.sharedCount}</span><span class="mobile-count">${mobileFeatures.sharedCount}</span></label>` : ''}
    </div>
    ${tab === 'activity' ? metricNote(picked) : ''}
    ${picked.length > 2 ? `<div class="mobile-compare-controls">${mobilePicked.map((t, i) => `<label>${i ? 'Right tool' : 'Left tool'}<select id="slot-${i}" data-compare-slot="${i}">${options(Object.fromEntries(picked.map((tool) => [tool.id, tool.name])), t.id)}</select></label>`).join('')}</div>` : ''}
    ${comparisonTable(picked, false, helpers, desktopFeatures)}${comparisonTable(mobilePicked, true, helpers, mobileFeatures)}
    ${mode === 'different' || (tab === 'features' && (mode === 'shared' || topic || query)) ? button('reset-compare-view', 'Show all rows', '', 'button secondary') : ''}
    `
    }</div>`;
}

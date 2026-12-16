import {
  CAPABILITIES,
  capabilityResult,
  capabilityEvidence,
  featureLabel,
  changeFeatureSelection
} from './capabilities.js';
import {
  FEATURES,
  LABELS,
  METRICS,
  COLUMNS,
  ACTIVITY_COLUMNS,
  toolPage,
  DEFAULT_COLUMNS,
  guideSelection,
  guideMatrix,
  matrixCoverage,
  VIEWS,
  RANK_ORDERS,
  newDirectory,
  filterTools,
  routeURL,
  sortTools,
  agentQuery
} from './model.js';
import {
  TOPICS,
  WORKFLOWS,
  EXAMPLES,
  topicOf,
  shortLabel,
  toolHighlights,
  rankFeatures,
  matchesFeature,
  relatedFeatures,
  alternatives
} from './discovery.js';
import {
  esc,
  icon,
  featureIcon,
  button,
  number,
  plural,
  options,
  topicOptions,
  friendlyDate,
  metric,
  metricLabel,
  activityChart,
  searchBox
} from './ui.js';
import { scopeText } from './feature-picker.js';

// Directory pages and the two independent lists of chooser results share a
// range selector. Each can show every result without changing the others.
export function rangeControls(visible, total, { bottom = false, group, description, alphabetical }) {
  const { page, start, end, size, count } = visible;
  if (count < 2) return '';
  const key = group || 'tool';
  const action = group ? 'match-page' : 'tool-page';
  const label = group ? group + ' matches' : 'tools';
  const rangeLabel = group ? 'Range of ' + label : bottom ? 'Jump to tool range' : 'Tools to display';
  const ranges = Array.from({ length: count }, (_, i) => {
    const first = i * size;
    const last = Math.min(first + size, total);
    const initials = alphabetical
      ? [alphabetical[first], alphabetical[last - 1]].map((t) => t.name.charAt(0).toUpperCase())
      : [];
    const letters = initials.length ? ' · ' + [...new Set(initials)].join('–') : '';
    return `<option value="${i + 1}" ${page === i + 1 ? 'selected' : ''}>${first + 1}–${last} of ${total}${esc(letters)}</option>`;
  }).join('');
  const arrow = (next) => {
    const title = (next ? 'Next ' : 'Previous ') + label;
    const disabled = next ? end === total : !start;
    return button(
      action,
      icon('down', 17),
      `data-page="${next ? page + 1 : page - 1}" aria-label="${title}" title="${title}" ${disabled ? 'disabled' : ''}`,
      'icon-button ' + (next ? 'next' : 'previous')
    );
  };
  return `<div class="tool-pager ${bottom ? 'bottom' : 'top'}" ${group ? `data-matches="${group}"` : ''}>
    ${bottom ? '' : `<span id="${group ? group + '-' : ''}result-count" role="status" class="sr-only">${description}. Showing ${start + 1}–${end}.</span>`}
    ${page === 'all' ? '' : arrow(false)}
    <select aria-label="${rangeLabel}" id="${bottom ? 'bottom-' : ''}${key}-page" data-${action}>
      ${ranges}<option value="all" ${page === 'all' ? 'selected' : ''}>All ${total} ${group ? 'matches' : 'tools'}</option>
    </select>
    ${page === 'all' ? '' : arrow(true)}
    ${bottom && !group ? button('jump', 'Back to top', 'data-jump="directory-results"', 'text-button') : ''}
  </div>`;
}

export function renderCatalogViews({
  catalog,
  state,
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
}) {
  const { tools } = catalog;
  const inGuide = ['features', 'feature'].includes(state.page);
  const featureHref = (id) =>
    routeURL(
      { ...state, featureId: id, guide: inGuide ? state.guide : { ...state.guide, active: false } },
      'feature'
    );
  const topicHref = (topic) =>
    routeURL({ ...state, guide: { ...state.guide, topic, workflow: '', query: '' } }, 'features');
  const browseHref = (id, fresh = false) => {
    const directory = fresh ? newDirectory(state) : state;
    const next = changeFeatureSelection(directory.filters.features, directory.featureScopes, id, true);
    const filters = { ...directory.filters, features: next.features };
    if (fresh && state.guide.active && inGuide) filters.status = ['active'];
    return routeURL(
      { ...directory, filters, featureScopes: next.scopes, matrixIndex: 0, toolPage: 1 },
      'browse'
    );
  };
  const filterLink = (id, text) =>
    `<a class="button" href="${browseHref(id, true)}">${icon('filters')}${text}</a>`;
  const maintained = tools.filter((t) => t.status === 'active');
  const guideTools = state.guide.active && inGuide ? maintained : tools;
  const showShare = (text) =>
    button(
      'share',
      icon('share') + (text ? esc(text) : ''),
      `aria-label="${esc(text || 'Share view')}" title="${esc(text || 'Share view')}"`,
      'copy-link' + (text ? '' : ' icon-button')
    );
  function miniRanking() {
    const ranking = rankFeatures(tools);
    return `<aside class="mini-ranking" aria-label="Most common features"><div class="mini-title"><h2>Most common features</h2><a href="${routeURL({ ...state, guide: { ...state.guide, active: false, query: '', topic: '', workflow: '', order: 'common' } }, 'features')}">All ${ranking.length} features</a></div>
      <ol>${ranking
        .slice(0, 4)
        .map(
          (row) =>
            `<li><a href="${featureHref(row.id)}" data-topic="${topicOf(row.id)}">${icon(TOPICS[topicOf(row.id)][1], 16)}<span>${esc(shortLabel(row.id))}</span>${meter(row.count, tools.length)}<strong>${row.count}<span> / ${tools.length}</span></strong></a></li>`
        )
        .join('')}</ol>
    </aside>`;
  }
  function meter(value, total) {
    return `<span class="meter" aria-hidden="true"><i style="width:${(value / total) * 100}%"></i></span>`;
  }
  const categoryLabels = {
    command: 'Command center',
    autonomous: 'Orchestration',
    terminal: 'Sessions',
    execution: 'Infrastructure',
    coordination: 'Coordination'
  };
  function downloadSummary(tool) {
    const { npmDownloads, binaryDownloads, binaryPublished, binaryRelease } = tool.metrics;
    const items = [];
    if (npmDownloads != null) {
      items.push(`<span><strong>${number(npmDownloads)}</strong> npm downloads · 28 days</span>`);
    }
    if (binaryDownloads != null) {
      items.push(
        `<span title="${esc(binaryRelease)}"><strong>${number(binaryDownloads)}</strong> binary downloads <span>since ${friendlyDate(binaryPublished)}</span></span>`
      );
    }
    if (!items.length) return '<span class="download-summary">Downloads not tracked</span>';
    return `<a class="download-summary" href="${toolHref(tool)}" data-jump="activity">
      ${items.join('')}<span class="sr-only">See distribution details for ${esc(tool.name)}</span></a>`;
  }
  function toolIntro(tool, mobile, compact) {
    return `<div class="tool-cell">
        <label class="pick" title="Compare ${esc(tool.name)}">${pick(tool, mobile ? 'mobile' : 'desktop')}${mobile ? '<span>Compare</span>' : ''}</label>
        ${toolIcon(tool)}
        <div class="tool-info"><div class="tool-title"><a class="tool-name" href="${toolHref(tool)}">${esc(tool.name)}</a>${badges(tool, true)}</div>
          ${
            compact
              ? state.view === 'activity'
                ? downloadSummary(tool)
                : ''
              : `<p class="tool-summary">${esc(tool.summary)}</p>
          <div class="tool-meta">${tool.categories.map((id) => `<span data-category="${id}" title="${esc(LABELS.categories[id])}">${esc(categoryLabels[id])}</span>`).join('')}<span>${esc(tool.license.name)}</span></div>`
          }
        </div></div>`;
  }
  function highlights(tool, limit = 2) {
    const ids = toolHighlights(tool, state.filters.features, state.featureScopes);
    if (state.q.trim())
      ids.sort((a, b) => Number(matchesFeature(b, state.q)) - Number(matchesFeature(a, state.q)));
    return `<div class="highlights">${ids
      .slice(0, limit)
      .map(
        (id) =>
          `<a data-topic="${topicOf(id)}" href="${featureHref(id)}" title="${esc(CAPABILITIES[id].description)}">${icon(TOPICS[topicOf(id)][1], 15)}${esc(shortLabel(id))}</a>`
      )
      .join(
        ''
      )}${ids.length > limit ? `<a class="more-features" href="${toolHref(tool)}" data-jump="verified-features">+${ids.length - limit} more<span class="sr-only"> verified features of ${esc(tool.name)}</span></a>` : ''}</div>`;
  }
  function agentNames(tool) {
    const query = agentQuery(state.q);
    const priority = (a) => (a.id === query ? 2 : Number(state.filters.agents.includes(a.id)));
    return [...tool.agents].sort((a, b) => priority(b) - priority(a)).map((a) => LABELS.agents[a.id]);
  }
  const unnamedAgents = (tool) =>
    tool.capabilities['agents.integration.custom']?.some((fact) => fact.status === 'yes')
      ? 'Custom CLI'
      : 'Unverified';
  function agents(tool) {
    const all = agentNames(tool);
    return all.length
      ? `<div class="agent-list">${all
          .slice(0, 2)
          .map((agent) => `<span>${esc(agent)}</span>`)
          .join('')}${
          all.length > 2
            ? `<details data-feature-node="agents-${tool.id}"><summary>+${all.length - 2} more</summary>${all
                .slice(2)
                .map((name) => `<span>${esc(name)}</span>`)
                .join('')}</details>`
            : ''
        }</div>`
      : unnamedAgents(tool);
  }
  function cell(tool, key) {
    const a = tool.metrics.activity;
    if (key === 'highlights') return highlights(tool);
    if (key === 'agents') return agents(tool);
    if (['interfaces', 'os', 'execution'].includes(key))
      return tool[key].map((id) => esc(LABELS[key][id])).join(', ') || 'Unverified';
    if (key === 'license')
      return `${esc(tool.license.name)}<small>${tool.license.osi ? 'OSI-approved' : 'Source available'}</small>`;
    if (key === 'stars')
      return `<span class="star-value">${icon('star', 15)}${metric(tool, key)}<span class="sr-only"> stars</span></span>`;
    if (key === 'npmDownloads' && tool.metrics.npmDownloads == null)
      return '<span class="muted">Not tracked</span>';
    if (key === 'activeDays' && a)
      return `<div class="cadence">${activityChart(tool)}<span>${plural(a.activeDays, 'day')} active</span>${state.view === 'overview' ? `<small>Last commit<br>${friendlyDate(tool.metrics.commit)}</small>` : ''}</div>`;
    if (key === 'releases' && a)
      return `${a.releases}${a.prereleases ? `<small>${plural(a.prereleases, 'prerelease')}</small>` : ''}`;
    return esc(metric(tool, key));
  }
  function sortHeader(id, text) {
    const sortable = Object.hasOwn(METRICS, id);
    const current = state.sort === id;
    const attr = sortable
      ? `aria-sort="${current ? (state.dir === 'asc' ? 'ascending' : 'descending') : 'none'}"`
      : '';
    return `<th scope="col" class="col-${id}" ${attr}>${sortable ? button('sort', esc(text) + icon(current ? state.dir : 'desc', 15), `id="sort-${id}" data-sort="${id}" title="Sort by ${METRICS[id]}"`) : esc(text)}</th>`;
  }
  function sortControl() {
    const order = Object.fromEntries(Object.keys(METRICS).map((k) => [k, metricLabel(k)]));
    return `<div class="sort-control"><label for="sort-select">${state.view === 'matrix' && state.matrixFeatures.length && state.matrixByMatches ? 'Then by' : 'Sort by'}</label><select id="sort-select" aria-label="Sort tools by">${options(order, state.sort)}</select>${button('reverse-sort', icon(state.dir), `aria-label="Sort ${state.dir === 'asc' ? 'descending' : 'ascending'}" title="Sort ${state.dir === 'asc' ? 'descending' : 'ascending'}"`, 'icon-button sort-direction')}</div>`;
  }
  function community(tool) {
    const a = tool.metrics.activity;
    return a
      ? `<small class="community" title="GitHub accounts that authored commits or opened issues or pull requests in 28 days">${icon('people', 14)} ${plural(a.participants, 'participant')}<span class="sr-only"> on GitHub in 28 days</span></small>`
      : '';
  }
  function staleNote(tool) {
    return tool.metrics.error
      ? `<small class="stale">Previous snapshot · ${friendlyDate(tool.metrics.fetchedAt)}</small>`
      : '';
  }
  function overviewTable(results, columns) {
    const activity = state.view === 'activity';
    const names = {
      ...COLUMNS,
      highlights: 'Key features',
      agents: 'Agents',
      activeDays: 'Activity · 28d',
      participants: 'Participants'
    };
    const standard = columns.join() === (activity ? ACTIVITY_COLUMNS : DEFAULT_COLUMNS).join();
    const layout = standard
      ? activity
        ? 'activity-table'
        : 'default-table'
      : columns.length > 5
        ? 'wide-table'
        : '';
    return `<div class="table-wrap tool-table-wrap ${layout}"><table class="tool-table"><caption class="sr-only">Coding-agent coordination tools sorted by ${METRICS[state.sort]} ${state.dir === 'asc' ? 'ascending' : 'descending'}. Check two to four tools to compare.</caption>
    <thead><tr>${sortHeader('name', 'Tool')}${columns.map((id) => sortHeader(id, names[id])).join('')}</tr></thead>
    <tbody>${results.map((tool) => `<tr class="${state.compare.includes(tool.id) ? 'picked' : ''}"><td>${toolIntro(tool, false, activity)}${staleNote(tool)}</td>${columns.map((key) => `<td class="col-${key}">${cell(tool, key)}${key === 'stars' && !columns.includes('participants') ? community(tool) : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function mobileRecords(results) {
    const activity = state.view === 'activity';
    const keys = activity ? ['participants', 'commits', 'releases', 'commit', 'release', 'forks'] : [];
    if (
      !(activity && state.sort === 'npmDownloads') &&
      !['name', 'stars', 'participants', 'activeDays', ...keys].includes(state.sort)
    )
      keys.unshift(state.sort);
    return `<div class="mobile-records" aria-label="Tools">${results
      .map(
        (
          tool
        ) => `<article class="mobile-record ${state.compare.includes(tool.id) ? 'picked' : ''}">${toolIntro(tool, true, activity)}
      ${activity ? '' : `${highlights(tool)}<div class="mobile-agents"><strong>Agents</strong> ${agentNames(tool).map(esc).join(', ') || unnamedAgents(tool)}</div>`}
      <div class="record-stats">${cell(tool, 'stars')}${!activity ? community(tool) : ''}${tool.metrics.activity ? `<span>${plural(tool.metrics.activity.activeDays, 'active day')} / 28</span>${activityChart(tool)}` : '<span>Activity unavailable</span>'}</div>
      ${keys.length ? `<dl class="record-facts">${keys.map((id) => `<div><dt>${esc(id === 'commit' ? 'Last commit' : METRICS[id])}</dt><dd>${cell(tool, id)}</dd></div>`).join('')}</dl>` : ''}
      ${staleNote(tool)}</article>`
      )
      .join('')}</div>`;
  }
  function matrix(results, counts, visible) {
    const criteria = state.filters.features;
    const available = rankFeatures(results, { topic: state.matrixTopic }).map((row) => row.id);
    const custom = state.matrixFeatures.length > 0;
    const ids = custom
      ? state.matrixFeatures
      : [
          ...new Set([
            ...criteria.filter((id) => !state.matrixTopic || topicOf(id) === state.matrixTopic),
            ...available
          ])
        ];
    const coverage = (tool) =>
      custom ? `<small class="coverage">${counts.get(tool.id)} of ${ids.length} confirmed</small>` : '';
    const pageSize = 5;
    const start = Math.min(
      Math.floor(state.matrixIndex / pageSize) * pageSize,
      Math.max(0, Math.floor((ids.length - 1) / pageSize) * pageSize)
    );
    const page = ids.slice(start, start + pageSize);
    const rows = page.map((id) => ({
      id,
      label: featureLabel(id, FEATURES),
      scope: scopeText(state.featureScopes[id]),
      values: results.map((t) => capabilityResult(t, id, state.featureScopes[id]))
    }));
    const heading = (row) =>
      `${Object.hasOwn(CAPABILITIES, row.id) ? `<a href="${featureHref(row.id)}">${esc(shortLabel(row.id))}</a>` : esc(row.label)}${row.scope ? `<small>${esc(row.scope)}</small>` : ''}`;
    const mark = (row, index) => {
      const result = row.values[visible.start + index],
        tool = visible.rows[index];
      const status =
        result.status === 'yes' ? 'Implemented' : result.status === 'no' ? 'Not implemented' : 'Unknown';
      return `<button type="button" class="matrix-mark ${result.status}" data-action="matrix-evidence" data-tool="${tool.id}" data-requirement="${esc(row.id)}" aria-label="${esc(tool.name + ' · ' + row.label + ' · ' + status)}" title="${esc(status + ' · ' + tool.name)}">${result.status === 'yes' ? icon('check') : result.status === 'no' ? '×' : '?'}</button>`;
    };
    return `<div class="matrix-tools"><div class="matrix-actions">
      ${custom ? '' : `<label><span class="sr-only">Matrix topic</span><select id="matrix-topic">${topicOptions(state.matrixTopic)}</select></label>`}
      ${button('matrix-columns', icon('columns', 16) + (custom ? 'Edit ' + plural(ids.length, 'feature') : 'Choose features'), 'id="matrix-columns"')}
      ${custom ? button('all-matrix-columns', 'All features', '', 'text-button') : ''}
      </div>
      ${ids.length > pageSize ? `<div class="pager">${button('matrix-page', 'Previous', `id="matrix-previous" data-start="${start - pageSize}" ${start ? '' : 'disabled'}`)}<span>${start + 1}–${start + page.length} of ${ids.length}</span>${button('matrix-page', 'Next', `id="matrix-next" data-start="${start + pageSize}" ${start + pageSize >= ids.length ? 'disabled' : ''}`)}</div>` : ''}</div>
      ${custom ? `<label class="check coverage-control"><input type="checkbox" id="matrix-order" ${state.matrixByMatches ? 'checked' : ''}>Most matches first</label>` : ''}
      <p class="matrix-legend"><span>✓ Confirmed</span> <span>? Unverified</span> <span>× Unavailable</span> <span>Select a cell for evidence.</span></p>
      ${
        !ids.length
          ? '<p class="panel">No verified features for these tools in this topic. Choose another topic or clear a filter.</p>'
          : `
      <div class="matrix-wrap"><table class="matrix-table"><caption class="sr-only">Feature support across the current results</caption>
        <thead><tr><th scope="col">Tool</th>${rows.map((row) => `<th scope="col">${heading(row)}<small>${row.values.filter((v) => v.status === 'yes').length} / ${results.length}</small></th>`).join('')}</tr></thead>
        <tbody>${visible.rows.map((tool, i) => `<tr><th scope="row"><div><label class="pick">${pick(tool, 'matrix')}</label>${toolIcon(tool)}<span><a href="${toolHref(tool)}">${esc(tool.name)}</a>${coverage(tool)}</span></div></th>${rows.map((row) => `<td>${mark(row, i)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>
      <div class="mobile-matrix">${visible.rows.map((tool, i) => `<article class="mobile-record">${toolIntro(tool, true, true)}${coverage(tool)}${rows.map((row) => `<div class="matrix-line"><div>${heading(row)}</div>${mark(row, i)}</div>`).join('')}</article>`).join('')}</div>`
      }`;
  }
  function metricNote(results) {
    const dates = new Set(results.map((t) => t.metrics.activity?.end));
    const a = results[0]?.metrics.activity;
    return `<details class="metric-note"><summary>${icon('info', 16)}${a && dates.size === 1 ? `Activity · ${friendlyDate(a.start)} – ${friendlyDate(a.end)}` : 'Activity windows vary by tool'}${icon('down', 15)}</summary>
      <p>Each bar shows one day of default-branch commits, scaled to that project’s busiest day. Stars show interest. Participants are distinct GitHub accounts that authored commits or opened issues or pull requests. Releases include prereleases. Downloads include repeat installs and automated builds. Active user counts are unavailable.</p>
      <a href="${routeURL(state, 'methodology')}">How we measure activity</a></details>`;
  }
  function pageControls(results, visible, bottom = false) {
    const total = results.length;
    const description = plural(total, 'tool') + (total !== tools.length ? ' of ' + tools.length : '');
    if (visible.count < 2) return bottom ? '' : `<span id="result-count" role="status">${description}</span>`;
    return rangeControls(visible, total, {
      bottom,
      description,
      alphabetical:
        state.sort === 'name' && !(state.view === 'matrix' && state.matrixByMatches) ? results : null
    });
  }
  function renderBrowse() {
    const filtered = sortTools(filterTools(tools, state), state.sort, state.dir);
    const { ordered: results, counts } =
      state.view === 'matrix' ? matrixCoverage(filtered, state) : { ordered: filtered };
    const visible = toolPage(results, state.toolPage);
    const columns = state.view === 'activity' ? [...ACTIVITY_COLUMNS] : [...state.columns];
    if (state.sort !== 'name' && !columns.includes(state.sort)) {
      if (state.view === 'activity') columns.pop();
      columns.push(state.sort);
    }
    const count = filterCount();
    return `<div class="container">
      <section class="hero"><div class="hero-copy"><h1>Compare <em>coding agent</em> tools</h1>
        <p>Explore ${tools.length} tools for coordinating coding agents. Each has downloadable source code and a commit in the last ${catalog.activityWindowDays} days.</p>
        <div class="hero-meta"><a href="${routeURL(state, 'methodology')}">${icon('source', 17)} Checked ${friendlyDate(catalog.activityCheckedAt)}</a><a class="suggest-tool" href="https://github.com/jordeu/sheepdog/issues/new?template=add-tool.yml">Suggest a tool <span aria-hidden="true">↗</span></a></div>
      </div>${miniRanking()}</section>
      <div class="catalog-layout" data-view="${state.view}">
        <aside class="filter-rail" aria-label="Tool filters">${filters(state)}</aside>
        <section class="results" id="directory-results" aria-label="Directory results">
        <div class="toolbar">${searchBox('search', 'Search tools', matchMedia('(max-width: 540px)').matches ? 'Search tools' : 'Search tools, agents or features', state.q)}
        ${button('show-filters', icon('filters') + `Filters${count ? ' · ' + count : ''}`, '', 'mobile-filter-toggle')}
        ${state.view === 'overview' ? button('show-columns', icon('columns') + '<span>Columns</span>', 'aria-label="Columns" title="Columns"', 'columns-toggle') : ''}
        ${showShare('')}</div>
        ${chips()}
        <div class="results-head"><div class="view-switch" role="group" aria-label="Directory view">${Object.entries(
          VIEWS
        )
          .map(([id, name], i) =>
            button(
              'set-view',
              icon(['overview', 'grid', 'pulse'][i], 17) + name,
              `id="view-${id}" data-view="${id}" aria-pressed="${state.view === id}"`
            )
          )
          .join('')}</div>
        ${pageControls(results, visible)}${sortControl()}</div>
        ${
          results.length
            ? state.view === 'matrix'
              ? matrix(results, counts, visible)
              : `<div class="table-help"><span>${icon('compare', 15)}Select 2–4 tools to compare</span>${metricNote(results)}</div>
          ${state.view === 'activity' ? `<p class="activity-context">Stars and downloads indicate interest. Participants contributed code or opened issues or pull requests on GitHub in 28 days. Active user counts are unavailable.</p>` : ''}
          ${overviewTable(visible.rows, columns)}${mobileRecords(visible.rows)}`
            : `<div class="empty-state"><h2>No tools meet all these requirements.</h2><p>${state.q ? `No matches for “${esc(state.q)}” with these filters. ` : ''}Try removing a requirement. Strict filters exclude unverified features.</p>${button('reset-browse', 'Reset search and filters', '', 'button secondary')}<p><a href="${routeURL(state, 'choose')}">See possible matches in the chooser</a></p></div>`
        }
        ${pageControls(results, visible, true)}
        <div class="under-table"><p>Each verified feature links to implementation evidence and setup conditions.</p><a href="https://github.com/jordeu/sheepdog/issues/new/choose">Suggest a change</a></div>
        </section></div></div>${tray()}`;
  }
  function guidePick(id) {
    const picked = state.guide.picks.includes(id);
    return `<label class="guide-pick"><input type="checkbox" id="pick-${id}" data-guide-pick="${id}" ${picked ? 'checked' : ''} aria-label="${picked ? 'Selected' : 'Select'} ${esc(CAPABILITIES[id].label)}"><span>${picked ? 'Selected' : 'Select'}</span></label>`;
  }
  function guideSelectionBar() {
    const { picks, mode, active } = state.guide;
    if (!picks.length) return '';
    const selection = guideSelection(state);
    const matches = filterTools(tools, selection);
    const resultText = matches.length ? 'View ' + plural(matches.length, 'tool') : 'No matches';
    const compareURL = routeURL(
      {
        ...selection,
        compare: matches.map((t) => t.id),
        compareView: { tab: 'features', mode: 'all', query: '', topic: '', pair: [], source: 'directory' }
      },
      'compare'
    );
    const quickCompare =
      matches.length >= 2 && matches.length <= 4
        ? `<a class="button secondary quick-compare" href="${compareURL}">Compare ${matches.length}</a>`
        : '';
    return `<div class="guide-selection">
      <details data-feature-node="selected-guide-features"><summary>${picks.length} selected</summary>
      <div class="guide-picked-list">${picks.map((id) => button('remove-guide-pick', esc(shortLabel(id)) + icon('close', 13), `data-id="${id}" aria-label="Remove ${esc(CAPABILITIES[id].label)}"`, 'chip')).join('')}
      ${button('clear-guide-picks', 'Clear selection', '', 'text-button')}</div></details>
      <a class="matrix-link" href="${routeURL(guideMatrix(state), 'browse')}" title="See selected features across ${guideTools.length} tools">${icon('grid', 16)}Feature matrix</a>
      <select id="guide-mode" aria-label="Combine selected features">${options({ all: 'Match all', any: 'Match any' }, mode)}</select>
      ${quickCompare}
      <span role="status">${matches.length ? `<a href="${routeURL(selection, 'browse')}" class="button">${resultText}</a>` : `<span class="no-matches">${resultText}</span>`}</span>
      ${!matches.length ? `<p>No ${active ? 'maintained ' : ''}tool has verified support for ${mode === 'all' ? 'all' : 'any'} of these features. ${mode === 'all' && picks.length > 1 ? 'Try Match any or compare coverage in the matrix.' : 'Remove a selection or include all projects.'}</p>` : ''}
    </div>`;
  }
  function featureRankingRow(row, position) {
    const topic = topicOf(row.id);
    const matches = row.tools;
    return `<li data-ranked="${row.id}" data-topic="${topic}">
      <span class="position">${position}</span>${featureIcon(row.id, 20)}
      <div class="rank-info"><h3><a href="${featureHref(row.id)}">${esc(row.label)}</a></h3><p>${esc(row.description)}</p>
      <div class="rank-tools">${matches
        .slice(0, 3)
        .map((t) => `<a href="${toolHref(t)}">${toolIcon(t)}${esc(t.name)}</a>`)
        .join(
          ''
        )}${matches.length > 3 ? `<a href="${featureHref(row.id)}">+${matches.length - 3} more</a>` : ''}</div></div>
      <div class="rank-actions"><a class="rank-meter" href="${browseHref(row.id, true)}" ><strong>${row.count}<span> / ${guideTools.length} tools</span></strong>${meter(row.count, guideTools.length)}<span class="sr-only"> · Filter tools by ${esc(row.label)}</span></a>${guidePick(row.id)}</div>
    </li>`;
  }
  function workflowExample(id) {
    const example = EXAMPLES[id];
    if (!example) return '';
    const selection = guideSelection(state);
    selection.filters.features = example.features;
    selection.featureScopes = example.scopes || {};
    selection.featureMode = 'all';
    const matches = filterTools(tools, selection);
    if (!matches.length) return '';
    const compare = matches.length >= 2 && matches.length <= 4;
    const target = compare
      ? routeURL(
          {
            ...selection,
            compare: matches.map((t) => t.id),
            compareView: {
              tab: 'features',
              mode: 'all',
              query: '',
              topic: '',
              pair: [],
              source: 'directory',
              explain: true
            }
          },
          'compare'
        )
      : routeURL(selection, 'browse');
    const features = example.features.map(
      (feature) => `<a href="${featureHref(feature)}">${esc(shortLabel(feature))}</a>`
    );
    return `<aside class="workflow-example" aria-label="Example">
      <div><h3>${esc(example.goal)}</h3><p>${esc(example.reason)}</p>
        <div class="example-features">${features.join('<span>+</span>')}</div>
      </div>
      <a class="button secondary" href="${target}">${compare ? icon('compare', 16) + 'Compare' : 'View'} ${plural(matches.length, 'tool')}</a>
    </aside>`;
  }
  function renderFeatures() {
    const { guide } = state,
      { topic, query, workflow, order, active } = guide;
    const ranked = rankFeatures(guideTools, guide);
    const workflowInfo = WORKFLOWS[workflow];
    const all = !query && !topic && !workflow ? ranked : rankFeatures(guideTools);
    const sidebar = `<aside class="topic-list"><h2>Topics</h2>${button('guide-topic', 'All topics<span>' + all.length + '</span>', `id="topic-all" data-id="" aria-pressed="${!topic && !workflow}"`)}
      ${Object.entries(TOPICS)
        .map(([id, [label, symbol]]) =>
          button(
            'guide-topic',
            icon(symbol, 17) +
              esc(label) +
              `<span>${all.filter((row) => topicOf(row.id) === id).length}</span>`,
            `id="topic-${id}" data-id="${id}" data-topic="${id}" aria-pressed="${topic === id}"`
          )
        )
        .join('')}</aside>`;
    return `<div class="container guide-page">
      <header class="guide-head"><div><h1>Feature <em>guide</em></h1><p>Explore what each feature does. Select several to find tools that support them together.</p></div>${showShare('Share guide')}</header>
      <div class="workflows" role="group" aria-label="Explore by task">${Object.entries(WORKFLOWS)
        .map(([id, [label, symbol]]) =>
          button(
            'guide-workflow',
            icon(symbol) + esc(label),
            `id="workflow-${id}" data-id="${id}" aria-pressed="${workflow === id}"`
          )
        )
        .join('')}</div>
      <div class="catalog-layout">${sidebar}<section class="ranked-results">
      <div class="guide-sticky"><div class="guide-controls">${searchBox('guide-search', 'Search the feature guide', 'Search features', query)}
        <select id="guide-topic" aria-label="Guide topic">${topicOptions(topic)}</select>
        <select id="guide-order" aria-label="Rank features by">${options(RANK_ORDERS, order)}</select></div>${guideSelectionBar()}</div>
      <div class="guide-subhead"><h2>${esc(workflowInfo?.[0] || TOPICS[topic]?.[0] || (order === 'common' ? 'Most common features' : order === 'uncommon' ? 'Least common features' : 'All features'))} <span role="status" aria-live="polite">${ranked.length}</span></h2>
      <label class="check"><input type="checkbox" id="guide-active" ${active ? 'checked' : ''}>Maintained tools only</label></div>
      ${topic || workflow ? `<div class="topic-description"><p>${esc(workflowInfo?.[2] || TOPICS[topic][2])}</p>${button('guide-topic', 'All topics', 'data-id=""', 'text-button')}</div>` : ''}
      ${workflow && !query.trim() && !topic ? workflowExample(workflow) : ''}
      <p class="guide-caveat">Each tool counts once per verified feature. Other tools may also support it.</p>
      ${ranked.length ? `<ol class="ranking">${ranked.map((row, i) => featureRankingRow(row, i + 1)).join('')}</ol>` : `<div class="empty-state"><h2>No verified features found</h2><p>Try a shorter search or choose a different topic.</p>${button('reset-guide', 'Reset feature guide', '', 'button secondary')}</div>`}
      </section></div></div>${tray()}`;
  }
  function renderFeature() {
    const id = state.featureId;
    if (!Object.hasOwn(CAPABILITIES, id))
      return `<div class="page empty-state"><h1>Feature not found</h1><a href="${routeURL(state, 'features')}">Open the feature guide</a></div>`;
    const leaf = CAPABILITIES[id],
      topic = topicOf(id);
    const available = guideTools.filter((t) => capabilityResult(t, id).status === 'yes');
    const others = guideTools.filter((t) => !available.includes(t));
    const related = relatedFeatures(id, rankFeatures(guideTools)).slice(0, 5);
    const hasFilters = filterCount() || state.q;
    return `<article class="page feature-page" data-topic="${topic}">
      <div class="breadcrumbs"><a href="${routeURL(state, 'features')}">Feature guide</a><span>/</span><a href="${topicHref(topic)}">${esc(TOPICS[topic][0])}</a></div>
      <header class="guide-head"><div>${featureIcon(id, 24)}<h1>${esc(leaf.label)}</h1><p>${esc(leaf.description)}</p></div>${showShare('Share feature')}</header>
      ${guideSelectionBar()}<div class="feature-layout"><section>
      <div class="guide-subhead"><h2>Verified in ${available.length} of ${guideTools.length} ${state.guide.active ? 'maintained ' : ''}tools</h2>
        <div class="feature-actions">${available.length ? guidePick(id) : ''}${button('jump', 'Related features', 'data-jump="related"', 'text-button jump-related')}${available.length ? filterLink(id, 'View tools') : ''}</div></div>
        ${state.guide.active ? `<a class="small" href="${routeURL({ ...state, guide: { ...state.guide, active: false } })}">Include archived and unmaintained projects</a>` : ''}
        ${hasFilters && !state.filters.features.includes(id) ? `<a class="add-filter" href="${browseHref(id)}">Add to my current directory filters</a>` : ''}
        ${available
          .map((tool) => {
            const result = capabilityEvidence(tool, id);
            return `<article class="feature-tool"><header>${toolIcon(tool)}<h3><a href="${toolHref(tool)}">${esc(tool.name)}</a></h3>${badges(tool, true)}<label class="check">${pick(tool, 'feature-tool')}Compare</label></header>
          ${result.facts
            .map(
              (f, i) => `<div class="implementation"><p>${esc(f.summary)}</p>${capabilityConditions(f, false)}
          <details data-feature-node="proof-${tool.id}-${i}"><summary>Source evidence · ${friendlyDate(f.checkedAt || tool.audit.date)}</summary>${evidenceList(tool, f.evidence)}</details></div>`
            )
            .join('')}
          </article>`;
          })
          .join('')}
        ${others.length ? `<details class="other-tools"><summary>Other tools · ${others.length}</summary><p>These tools lack confirmation in this audit. Unknown support may still be available.</p>${others.map((t) => `<div><a href="${toolHref(t)}">${esc(t.name)}</a><span>${capabilityResult(t, id).status === 'no' ? 'Unavailable' : 'Unknown'}</span></div>`).join('')}</details>` : ''}
      </section>
      <aside class="related" id="related"><h2>Related features</h2>${related.map((item) => `<a href="${featureHref(item.id)}">${featureIcon(item.id)}<span>${esc(item.label)}<small>${plural(item.count, 'tool')}${item.cooccurrence ? ` · ${item.cooccurrence} ${item.cooccurrence === 1 ? 'offers' : 'offer'} both` : ''}</small></span></a>`).join('')}<a class="small" href="${topicHref(topic)}">All in ${esc(TOPICS[topic][0])}</a></aside></div>
      </article>${tray()}`;
  }
  function renderAlternatives(tool) {
    const suggestions = alternatives(tool, tools);
    return `<section class="alternatives" id="similar"><h2>Tools with similar features</h2><p>Ranked by the number of features verified in both tools. Setup requirements can differ.</p>
    <div class="alternatives-list">${suggestions
      .map(
        ({ tool: other, shared, extra }, i) => `<article class="alternative" ${i > 2 ? 'hidden' : ''}>
      <header>${toolIcon(other)}<h3><a href="${toolHref(other)}">${esc(other.name)}</a></h3>${badges(other, true)}<a class="pair-link" href="${routeURL({ ...state, compare: [tool.id, other.id], compareView: { mode: 'all', tab: 'features', pair: [], query: '', topic: '' } }, 'compare')}" aria-label="Compare ${esc(tool.name)} with ${esc(other.name)}">${icon('compare', 16)}Compare</a></header>
      <p><strong>${shared.length} shared</strong> · ${shared
        .slice(0, 3)
        .map((id) => `<a href="${featureHref(id)}">${esc(shortLabel(id))}</a>`)
        .join(', ')}${shared.length > 3 ? ' and ' + (shared.length - 3) + ' more' : ''}</p>
      ${extra.length ? `<p>Also offers <a href="${featureHref(extra[0])}">${esc(shortLabel(extra[0]))}</a></p>` : ''}
      </article>`
      )
      .join('')}</div>
    ${suggestions.length > 3 ? button('more-alternatives', `Show all ${suggestions.length} alternatives`, 'aria-expanded="false"', 'text-button') : ''}
    </section>`;
  }
  return {
    renderBrowse,
    renderFeature,
    renderFeatures,
    renderAlternatives,
    featureHref,
    highlights,
    metricNote,
    showShare
  };
}

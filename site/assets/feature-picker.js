import { TOPICS, matchesFeature } from './discovery.js';
import { icon, esc, options, button, plural } from './ui.js';
import {
  FEATURE_GROUPS,
  CAPABILITIES,
  SCOPE_OPTIONS,
  featureLabel,
  leafIDs,
  populatedFeatures
} from './capabilities.js';

export function scopeText(scope = {}) {
  return Object.entries(scope)
    .map(([key, value]) => {
      if (key === '_invalid') return value;
      const field = Object.hasOwn(SCOPE_OPTIONS, key) ? SCOPE_OPTIONS[key] : null;
      const values = (Array.isArray(value) ? value : [value]).map((v) =>
        Object.hasOwn(field?.values || {}, v) ? field.values[v] : v
      );
      return `${field?.label || key}: ${values.join(', ')}`;
    })
    .join(' · ');
}

function requirement(id, scopes, context, legacy) {
  const name = esc(id);
  const scope = Object.hasOwn(scopes, id) ? scopes[id] : {};
  const conditional = Object.keys(scope).length > 0;
  const attrs = `data-feature="${name}" data-feature-context="${context}"`;
  const fields = Object.entries(SCOPE_OPTIONS)
    .filter(
      ([key]) => !['trigger', 'action'].includes(key) || id.replace(/^any:/, '').startsWith('attention')
    )
    .map(
      ([key, field]) => `<label class="scope-field">${esc(field.label)}
      <select id="${context}-scope-${name}-${key}" data-feature-scope="${name}" data-scope-key="${key}" data-feature-context="${context}">
        <option value="">No preference</option>${options(field.values, scope[key])}
      </select>
    </label>`
    )
    .join('');
  return `<details class="capability-scope" data-feature-node="${context}-scope-${name}">
    <summary>${esc(featureLabel(id, legacy))}${conditional ? '<span class="scope-dot" aria-label="Conditions set">●</span>' : ''}</summary>
    <p class="filter-hint">${esc(scopeText(scope) || 'No extra conditions. Check the evidence for required providers or configuration.')}</p>
    ${fields}
    ${conditional ? button('clear-capability-conditions', 'Clear conditions', attrs, 'text-button') : ''}
    ${button('remove-capability', 'Remove requirement', attrs, 'text-button')}
  </details>`;
}

export function renderFeaturePicker({
  tools,
  selected,
  mode = 'all',
  scopes = {},
  context,
  search = '',
  showAll = false,
  legacy
}) {
  const populated = populatedFeatures(tools);
  const term = search.trim().toLowerCase();
  const heading = context === 'chooser' ? 'h2' : 'h3';
  const selectedLegacy = selected.filter((id) => !leafIDs(id).length);

  function check(id, text, count, description = '') {
    return `<label class="check capability-check">
      <input type="checkbox" id="${context}-feature-${esc(id)}" data-feature="${esc(id)}" data-feature-context="${context}" ${selected.includes(id) ? 'checked' : ''}>
      <span><span>${esc(text)}</span>${count !== undefined ? `<small>${plural(count, 'verified tool')}</small>` : ''}
      ${description ? `<small class="capability-description">${esc(description)}</small>` : ''}</span>
    </label>`;
  }
  function count(id) {
    const ids = leafIDs(Object.hasOwn(CAPABILITIES, id) ? id : 'any:' + id);
    return tools.filter((tool) =>
      ids.some((leaf) => tool.capabilities?.[leaf]?.some((f) => f.status === 'yes'))
    ).length;
  }
  function expanded(node) {
    const hasSelection = selected.some((value) => {
      const id = value.replace(/^any:/, '');
      return id === node.id || id.startsWith(node.id + '.');
    });
    return term || hasSelection ? 'open' : '';
  }
  let shown = 0;
  function branchView(branch, groupMatch) {
    const branchMatch = term === branch.label.toLowerCase();
    const leaves = branch.children.filter(
      (leaf) =>
        (showAll || populated.has(leaf.id) || selected.includes(leaf.id)) &&
        (!term || groupMatch || branchMatch || matchesFeature(leaf.id, term))
    );
    if (!leaves.length) return '';
    shown += leaves.length;
    return `<details class="capability-branch" data-feature-node="${context}-${branch.id}" ${expanded(branch)}>
      <summary>${esc(branch.label)}<span>${leaves.length}<span class="sr-only"> features</span></span></summary>
      ${check('any:' + branch.id, 'Any in this subgroup', count(branch.id))}
      <div class="capability-leaves">${leaves.map((leaf) => check(leaf.id, leaf.label, count(leaf.id), leaf.description)).join('')}</div>
    </details>`;
  }
  const tree = FEATURE_GROUPS.map((group) => {
    const [label, symbol] = TOPICS[group.id];
    const groupMatch = term === label.toLowerCase() || term === group.label.toLowerCase();
    const branches = group.children.map((branch) => branchView(branch, groupMatch)).join('');
    if (!branches) return '';
    const n = count(group.id);
    return `<details class="capability-group" data-feature-node="${context}-${group.id}" ${expanded(group)}>
      <summary>${icon(symbol, 16)}${esc(label)}<span>${n}<span class="sr-only"> verified tools</span></span></summary>
      <p class="filter-hint">${esc(group.rationale)}</p>
      ${check('any:' + group.id, 'Any in this group', n)}${branches}
    </details>`;
  }).join('');

  const requirements = selected.length
    ? `<div class="capability-requirements">
    <p class="filter-hint">${mode === 'any' ? 'At least one requirement below must match.' : 'Every requirement below must match.'} Open a requirement to set conditions.</p>
    ${selected.map((id) => requirement(id, scopes, context, legacy)).join('')}
  </div>`
    : '';
  const saved = selectedLegacy.length
    ? `<div class="legacy-requirements">
    <strong>Saved broad requirements</strong>
    <p class="filter-hint">These original checks are preserved from your shared link. Choose precise features above to refine them.</p>
    ${selectedLegacy.map((id) => check(id, Object.hasOwn(legacy, id) ? legacy[id].label : id)).join('')}
  </div>`
    : '';
  return `<section class="feature-picker" data-picker="${context}" aria-label="Feature requirements">
    <div class="feature-picker-heading"><${heading}>Features</${heading}><span>${populated.size} verified</span></div>
    <label class="feature-search-label search-box">${icon('search', 16)}<span class="sr-only">Search features</span>
      <input type="search" id="${context}-feature-search" data-feature-search="${context}" value="${esc(search)}" placeholder="Search features" autocomplete="off">
    </label>
    <label class="scope-field match-mode" ${selected.length ? '' : 'hidden'}>Match requirements
      <select id="${context}-feature-mode" data-feature-mode="${context}">
        ${options({ all: 'All selected (AND)', any: 'Any selected (OR)' }, mode)}
      </select>
    </label>
    <label class="check feature-all"><input type="checkbox" id="${context}-feature-all" data-feature-all="${context}" ${showAll ? 'checked' : ''}>Include unverified features</label>
    ${requirements}
    <p class="filter-hint feature-count ${term || showAll ? '' : 'sr-only'}" role="status" aria-live="polite">${plural(shown, 'feature')} shown${showAll ? ' · unverified features cannot confirm a match' : ' · verified features shown by default'}</p>
    <div class="capability-tree">${tree || '<p class="filter-hint">No features found. Try a shorter search or include unverified features.</p>'}</div>
    ${saved}
  </section>`;
}

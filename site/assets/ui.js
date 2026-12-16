import { METRICS, metricValue } from './model.js';
import { TOPICS, topicOf } from './discovery.js';

export const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
  );
export const button = (action, text, extra = '', className = '') =>
  `<button type="button" data-action="${action}" class="${className}" ${extra}>${text}</button>`;
const fmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC'
});
export const friendlyDate = (value) => (value ? fmt.format(new Date(value)) : 'Not available');
export const number = (value) =>
  Number.isFinite(value) ? new Intl.NumberFormat('en').format(value) : 'Not available';
export const plural = (count, text, pluralText = text + 's') =>
  `${number(count)} ${count === 1 ? text : pluralText}`;
export const options = (values, selected) =>
  Object.entries(values)
    .map(
      ([id, name]) => `<option value="${esc(id)}" ${selected === id ? 'selected' : ''}>${esc(name)}</option>`
    )
    .join('');
export const topicOptions = (id) =>
  options(
    { '': 'All topics', ...Object.fromEntries(Object.entries(TOPICS).map(([id, [title]]) => [id, title])) },
    id
  );

const symbols = {
  star: '<path d="m12 3 2.85 5.8 6.4.95-4.63 4.5 1.1 6.38L12 17.62l-5.72 3 1.1-6.37-4.63-4.5 6.4-.95Z"/>',
  search: '<circle cx="10.8" cy="10.8" r="7.4"/><path d="m16.1 16.1 5 5"/>',
  filters:
    '<path d="M3 6h6m4 0h8M3 12h11m4 0h3M3 18h3m4 0h11"/><circle cx="11" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
  compare:
    '<rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="16" rx="2"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  overview: '<path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1"/>',
  columns: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 4v16M16 4v16"/>',
  share:
    '<path d="M10 14a5 5 0 0 0 7.3.2l3-3a5 5 0 0 0-7-7L11.6 6M14 10a5 5 0 0 0-7.3-.2l-3 3a5 5 0 0 0 7 7l1.7-1.8"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  people:
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20v-1a6.5 5 0 0 1 13 0v1M16 5a3.5 3.5 0 0 1 0 6.5m2.5 3a6 6 0 0 1 3 5"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="3"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3"/>',
  terminal: '<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="m7 9 3 3-3 3m6 0h4"/>',
  board: '<rect x="3" y="3.5" width="18" height="17" rx="2"/><path d="M7.5 8v7M12 8v4m4.5-4v9"/>',
  bell: '<path d="M5 10a7 7 0 0 1 14 0c0 3 1.5 5 2 7H3c.5-2 2-4 2-7m4.5 10q2.5 3 5 0"/>',
  chat: '<path d="M4 17a8 8 0 0 1-1.5-5c0-5.5 4-9 9.5-9s9.5 3.5 9.5 9-4 9-9.5 9a11 11 0 0 1-5-1.2L3 21Z"/><path d="M7.5 12h.2m4.2 0h.2m4.2 0h.2"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7Zm-10 10 10 5 10-5M2 17l10 5 10-5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  hand: '<path d="M8 11V5a1.5 1.5 0 1 1 3 0v5-7a1.5 1.5 0 1 1 3 0v7-5a1.5 1.5 0 1 1 3 0v6-3a1.5 1.5 0 1 1 3 0v7a7 7 0 0 1-12 5l-5-6a1.6 1.6 0 0 1 2.5-2L8 14Z"/>',
  branch:
    '<circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="19" r="2.5"/><path d="M6 7.5v9M18 8.5c0 6-12 1-12 8"/>',
  merge:
    '<circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="18" r="2.5"/><circle cx="6" cy="19" r="2.5"/><path d="M6 7.5v9M6 8c0 6 12 1 12 7.5"/>',
  inspect: '<circle cx="10.5" cy="10.5" r="8"/><path d="m7 10 2.5 2.5L14 8m2.5 8.5 5 5"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  retry: '<path d="M4 10a8.5 8.5 0 1 1 2 8M3 5v6h6"/>',
  pulse: '<path d="M2 12h5l3-9 4 18 3-9h5"/>',
  plug: '<path d="M5 8h14v1a7 7 0 0 1-14 0Zm4-5v5m6-5v5m-3 8v6"/>',
  key: '<circle cx="8" cy="15" r="5"/><path d="m12 12 9-9m-4 4 3 3"/>',
  compass: '<circle cx="12" cy="12" r="9.5"/><path d="m16.5 7.5-3 6-6 3 3-6Z"/>',
  rank: '<path d="M3 5h18M3 12h13M3 19h7"/>',
  source: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-2-14-4 18"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  asc: '<path d="M5 5h3M5 12h9M5 19h15"/>',
  desc: '<path d="M5 5h15M5 12h9M5 19h3"/>'
};
export function icon(name, size = 18) {
  return `<svg class="icon icon-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]}</svg>`;
}
export function featureIcon(id, size = 18) {
  const topic = topicOf(id);
  return `<span class="feature-icon" data-topic="${topic}">${icon(TOPICS[topic][1], size)}</span>`;
}
export function searchBox(id, name, placeholder, value) {
  return `<label class="search-box"><span class="sr-only">${esc(name)}</span>${icon('search')}<input type="search" id="${id}" value="${esc(value)}" placeholder="${esc(placeholder)}" autocomplete="off"></label>`;
}
export function metric(tool, key) {
  const value = metricValue(tool, key);
  if (key === 'release' && tool.metrics.releaseStatus === 'none') return 'No published release';
  if (key === 'activeDays' && value != null) return `${value} / 28`;
  return ['release', 'created', 'commit'].includes(key) ? friendlyDate(value) : number(value);
}

export function activityChart(tool, detailed = false) {
  const a = tool.metrics.activity;
  if (!a) return '<span class="muted">Not available</span>';
  const total = a.daily.length;
  const start = Date.parse(a.start);
  const max = Math.max(...a.daily, 1);
  const bars = a.daily
    .map((n, i) => {
      const height = n > 0 ? 5 + Math.sqrt(n / max) * 21 : 2;
      const label = `${friendlyDate(start + i * 86400000)} · ${plural(n, 'commit')}`;
      return `<rect x="${i * 5}" width="3.6" y="${28 - height}" height="${height}" rx="1" class="${n ? 'on' : 'off'}"><title>${label}</title></rect>`;
    })
    .join('');
  const alt = `${plural(a.commits, 'commit')} on ${a.activeDays} of 28 days, ${friendlyDate(a.start)} to ${friendlyDate(a.end)}`;
  return `<div class="activity-chart ${detailed ? 'detailed' : ''}" title="${alt}"><svg role="img" aria-label="${alt}" preserveAspectRatio="none" viewBox="0 0 ${total * 5} 30">${bars}</svg>${detailed ? `<div class="axis"><span>${friendlyDate(a.start)}</span><span>${friendlyDate(a.end)}</span></div>` : ''}</div>`;
}
export function metricLabel(key) {
  return ['participants', 'authors', 'npmDownloads', 'activeDays', 'commits', 'releases'].includes(key)
    ? METRICS[key] + ' · 28d'
    : METRICS[key];
}

import { TOPICS, WORKFLOWS, matchesFeature } from './discovery.js';
import {
  CAPABILITIES,
  capabilityResult,
  evaluateFeatures,
  featureLabel,
  cleanScopes,
  populatedFeatures
} from './capabilities.js';

export const FEATURES = {
  communication: {
    label: 'Agent communication',
    description: 'Agents can exchange messages or structured coordination data.'
  },
  attention: {
    label: 'Attention notifications',
    description:
      'Alerts you when an agent needs input, approval, review, or intervention, through an in-app inbox or a notification channel. Status-only displays and completion-only alerts do not qualify.'
  },
  delegation: {
    label: 'Automatic delegation',
    description: 'A lead agent can assign work to other agents through an implemented dispatch mechanism.'
  },
  worktrees: {
    label: 'Worktree isolation',
    description: 'Tasks can run in separate Git worktrees. This is not a security sandbox.'
  },
  boards: { label: 'Task boards', description: 'A visual board organizes tasks and their progress.' },
  review: {
    label: 'Review tools',
    description: 'Inspect code changes or run a review workflow before accepting them.'
  },
  merge: {
    label: 'Merge tools',
    description: 'An implemented workflow integrates task branches or pull requests.'
  },
  scheduling: {
    label: 'Scheduling',
    description: 'A timer or recurring schedule can trigger coding-agent work.'
  },
  remote: {
    label: 'Remote access',
    description: 'An implemented network or SSH interface controls agent sessions from another machine.'
  }
};

export const LABELS = {
  categories: {
    command: 'Command centers',
    autonomous: 'Autonomous orchestrators',
    terminal: 'Terminal & session managers',
    execution: 'Execution infrastructure',
    coordination: 'Communication & task coordination'
  },
  agents: {
    claude: 'Claude Code',
    codex: 'Codex',
    cursor: 'Cursor Agent',
    opencode: 'OpenCode',
    gemini: 'Gemini CLI',
    aider: 'Aider',
    amp: 'Amp',
    pi: 'Pi',
    copilot: 'Copilot',
    goose: 'Goose'
  },
  os: { macos: 'macOS', linux: 'Linux', windows: 'Windows' },
  interfaces: { desktop: 'Desktop', web: 'Web', tui: 'Terminal UI', cli: 'CLI', api: 'API / protocol' },
  execution: { local: 'Local machine', selfhosted: 'Self-hosted server', managed: 'Managed cloud' },
  status: { active: 'Maintained', archived: 'Archived', unmaintained: 'Unmaintained' },
  maturity: { evolving: 'Evolving', experimental: 'Experimental', reference: 'Reference implementation' },
  forms: { application: 'Application', plugin: 'Plugin / extension', primitive: 'Building block' },
  autonomy: {
    supervised: 'I supervise each session',
    assisted: 'Agents coordinate, I review',
    autonomous: 'Ongoing automated workflows'
  }
};

export const METRICS = {
  name: 'Name',
  stars: 'GitHub stars',
  participants: 'GitHub participants',
  activeDays: 'Active days',
  commits: 'Commits',
  releases: 'Releases',
  authors: 'Commit authors',
  forks: 'GitHub forks',
  npmDownloads: 'npm downloads',
  created: 'Repository created',
  commit: 'Last default-branch commit',
  release: 'Latest release'
};
export const COLUMNS = {
  highlights: 'Feature highlights',
  agents: 'Supported agents',
  execution: 'Execution',
  license: 'License',
  interfaces: 'Interface',
  os: 'Operating systems',
  ...Object.fromEntries(Object.entries(METRICS).slice(1))
};
export const DEFAULT_COLUMNS = ['highlights', 'agents', 'stars', 'activeDays'];
export const ACTIVITY_COLUMNS = ['stars', 'participants', 'activeDays', 'commits', 'releases'];
export const VIEWS = { overview: 'Overview', matrix: 'Feature matrix', activity: 'Activity' };
export const COMPARE_TABS = { features: 'Features', activity: 'Activity', setup: 'Compatibility' };
export const RANK_ORDERS = { common: 'Most common', uncommon: 'Least common', az: 'Alphabetical' };
export const FILTER_KEYS = [
  'categories',
  'agents',
  'features',
  'os',
  'interfaces',
  'execution',
  'status',
  'maturity',
  'forms',
  'licenses'
];

export function emptyFilters() {
  return Object.fromEntries(FILTER_KEYS.map((key) => [key, []]));
}

export const PAGE_SIZE = 25;
export const MATCH_PAGE_SIZE = 8;

// Filtering and ordering always operate on the full directory. Only the rows
// sent to the browser's layout engine are limited.
export function toolPage(rows, requested, size = PAGE_SIZE) {
  const count = Math.ceil(rows.length / size);
  const page = requested === 'all' ? 'all' : Math.max(1, Math.min(count, requested || 1));
  const start = page === 'all' ? 0 : (page - 1) * size;
  const end = page === 'all' ? rows.length : Math.min(start + size, rows.length);
  return { page, start, end, count, size, rows: rows.slice(start, end) };
}

function readPage(value) {
  if (value === 'all') return value;
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function parseRoute(hash) {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split(/\?(.*)/s);
  const params = new URLSearchParams(query);
  const option = (key, values, fallback = '') =>
    Object.hasOwn(values, params.get(key)) ? params.get(key) : fallback;
  const filters = emptyFilters();
  for (const key of FILTER_KEYS) filters[key] = [...new Set(params.getAll(key))];
  const readScopes = (key) => {
    try {
      return JSON.parse(params.has(key) ? params.get(key) : '{}');
    } catch {
      return null;
    }
  };
  return {
    page: path?.startsWith('tool/')
      ? 'tool'
      : path?.startsWith('feature/')
        ? 'feature'
        : ['choose', 'methodology', 'compare', 'features'].includes(path)
          ? path
          : 'browse',
    featureId: path?.startsWith('feature/') ? path.slice(8) : null,
    view: option('view', VIEWS, 'overview'),
    toolPage: readPage(params.get('page')),
    matchPages: {
      confirmed: readPage(params.get('confirmedPage')),
      possible: readPage(params.get('possiblePage'))
    },
    guide: {
      picks: [...new Set(params.getAll('pick').filter((id) => Object.hasOwn(CAPABILITIES, id)))],
      mode: params.get('combine') === 'any' ? 'any' : 'all',
      query: params.get('find') || '',
      topic: option('topic', TOPICS),
      workflow: option('workflow', WORKFLOWS),
      order: option('order', RANK_ORDERS, 'common'),
      active: params.get('maintained') === '1'
    },
    matrixTopic: option('matrixTopic', TOPICS),
    matrixFeatures: [
      ...new Set(params.getAll('matrixFeature').filter((id) => Object.hasOwn(CAPABILITIES, id)))
    ],
    matrixByMatches: params.get('mostMatches') === '1',
    matrixIndex: Math.max(0, Math.trunc(Number(params.get('start'))) || 0),
    compareView: {
      explain: params.get('explain') === '1',
      tab: option('tab', COMPARE_TABS, 'features'),
      source: params.get('requirements') === 'chooser' ? 'chooser' : 'directory',
      topic: option('section', TOPICS),
      query: params.get('match') || '',
      mode: ['shared', 'different'].includes(params.get('show')) ? params.get('show') : 'all',
      pair: params.getAll('slot').slice(0, 2)
    },
    toolId: path?.startsWith('tool/') ? path.slice(5) : null,
    filters,
    featureMode: params.get('featureMode') === 'any' ? 'any' : 'all',
    featureScopes: cleanScopes(readScopes('featureScopes'), filters.features),
    q: params.get('q') || '',
    sort: Object.hasOwn(METRICS, params.get('sort')) ? params.get('sort') : 'name',
    dir: params.get('dir') === 'desc' ? 'desc' : 'asc',
    columns: params.has('column')
      ? [...new Set(params.getAll('column').filter((key) => Object.hasOwn(COLUMNS, key)))]
      : [...DEFAULT_COLUMNS],
    compare: [...new Set(params.getAll('compare'))].slice(0, 4),
    osi: params.get('osi') === '1',
    step: Math.max(0, Math.min(7, Math.trunc(Number(params.get('step'))) || 0)),
    answers: {
      task: params.get('task') || '',
      agents: params.getAll('chooseAgent'),
      os: params.get('chooseOs') || '',
      interface: params.get('chooseInterface') || '',
      execution: params.get('chooseExecution') || '',
      autonomy: params.get('chooseAutonomy') || '',
      features: params.getAll('mustHave'),
      featureMode: params.get('chooseFeatureMode') === 'any' ? 'any' : 'all',
      featureScopes: cleanScopes(readScopes('chooseFeatureScopes'), params.getAll('mustHave')),
      includeArchived: params.get('includeArchived') === '1'
    }
  };
}

export function routeURL(state, page = state.page) {
  const p = new URLSearchParams();
  for (const key of FILTER_KEYS) for (const value of state.filters[key] || []) p.append(key, value);
  if (state.featureMode === 'any') p.set('featureMode', 'any');
  const scopes = cleanScopes(state.featureScopes, state.filters.features);
  if (Object.keys(scopes).length) p.set('featureScopes', JSON.stringify(scopes));
  if (state.q) p.set('q', state.q);
  if (state.view !== 'overview') p.set('view', state.view);
  if (state.toolPage && state.toolPage !== 1) p.set('page', state.toolPage);
  if (state.step === 7) {
    for (const [group, page] of Object.entries(state.matchPages)) {
      if (page !== 1) p.set(group + 'Page', page);
    }
  }
  for (const id of state.guide.picks || []) p.append('pick', id);
  if (state.guide.mode === 'any') p.set('combine', 'any');
  if (state.guide.query) p.set('find', state.guide.query);
  if (state.guide.topic) p.set('topic', state.guide.topic);
  if (state.guide.workflow) p.set('workflow', state.guide.workflow);
  if (state.guide.order !== 'common') p.set('order', state.guide.order);
  if (state.guide.active) p.set('maintained', '1');
  if (state.matrixTopic) p.set('matrixTopic', state.matrixTopic);
  for (const id of state.matrixFeatures) p.append('matrixFeature', id);
  if (state.matrixByMatches) p.set('mostMatches', '1');
  if (state.matrixIndex) p.set('start', String(state.matrixIndex));
  if (state.compareView.explain) p.set('explain', '1');
  if (state.compareView.tab && state.compareView.tab !== 'features') p.set('tab', state.compareView.tab);
  if (
    page === 'compare' &&
    (state.page === 'choose' || (state.page === 'compare' && state.compareView.source === 'chooser'))
  )
    p.set('requirements', 'chooser');
  if (state.compareView.topic) p.set('section', state.compareView.topic);
  if (state.compareView.query) p.set('match', state.compareView.query);
  if (state.compareView.mode !== 'all') p.set('show', state.compareView.mode);
  for (const id of state.compareView.pair) p.append('slot', id);
  if (state.sort !== 'name') p.set('sort', state.sort);
  if (state.dir !== 'asc') p.set('dir', state.dir);
  if (!state.columns.length) p.append('column', '');
  else if (state.columns.join() !== DEFAULT_COLUMNS.join())
    for (const key of state.columns) p.append('column', key);
  for (const id of state.compare) p.append('compare', id);
  if (state.osi) p.set('osi', '1');
  const a = state.answers;
  if (a.task) p.set('task', a.task);
  for (const id of a.agents) p.append('chooseAgent', id);
  if (a.os) p.set('chooseOs', a.os);
  if (a.interface) p.set('chooseInterface', a.interface);
  if (a.execution) p.set('chooseExecution', a.execution);
  if (a.autonomy) p.set('chooseAutonomy', a.autonomy);
  for (const id of a.features) p.append('mustHave', id);
  if (a.featureMode === 'any') p.set('chooseFeatureMode', 'any');
  const answerScopes = cleanScopes(a.featureScopes, a.features);
  if (Object.keys(answerScopes).length) p.set('chooseFeatureScopes', JSON.stringify(answerScopes));
  if (a.includeArchived) p.set('includeArchived', '1');
  if (page === 'choose' || state.step) p.set('step', String(state.step));
  const path =
    page === 'tool'
      ? `tool/${encodeURIComponent(state.toolId)}`
      : page === 'feature'
        ? `feature/${encodeURIComponent(state.featureId)}`
        : page;
  return `#/${path}${p.size ? '?' + p.toString() : ''}`;
}

// A new search keeps presentation preferences and the comparison tray, but
// starts with no criteria or matrix columns from the previous directory.
export function newDirectory(state) {
  return {
    ...state,
    page: 'browse',
    filters: emptyFilters(),
    featureScopes: {},
    featureMode: 'all',
    q: '',
    osi: false,
    view: 'overview',
    toolPage: 1,
    matrixIndex: 0,
    matrixTopic: '',
    matrixFeatures: [],
    matrixByMatches: false
  };
}

export function guideSelection(state) {
  const { picks, active, mode } = state.guide;
  const selection = newDirectory(state);
  selection.filters.features = [...picks];
  if (active) selection.filters.status = ['active'];
  selection.featureMode = mode;
  return selection;
}

export function chooserSelection(state) {
  const selection = newDirectory(state);
  const { answers } = state;
  selection.filters.agents = [...answers.agents];
  selection.filters.features = [...answers.features];
  selection.featureMode = answers.featureMode;
  selection.featureScopes = structuredClone(answers.featureScopes);
  if (answers.os) selection.filters.os = [answers.os];
  if (answers.interface) selection.filters.interfaces = [answers.interface];
  if (answers.execution) selection.filters.execution = [answers.execution];
  if (!answers.includeArchived) selection.filters.status = ['active'];
  return selection;
}

// Show coverage for every eligible tool, including those with gaps. A strict
// filter on these same features would hide the alternatives a reader needs.
export function guideMatrix(state) {
  const matrix = guideSelection(state);
  matrix.view = 'matrix';
  matrix.matrixFeatures = matrix.filters.features;
  matrix.filters.features = [];
  matrix.featureMode = 'all';
  return matrix;
}

export function matrixCoverage(tools, state) {
  const counts = new Map(
    tools.map((tool) => [
      tool.id,
      state.matrixFeatures.filter(
        (id) => capabilityResult(tool, id, state.featureScopes[id]).status === 'yes'
      ).length
    ])
  );
  // Keep the user's sort for ties. Count all chosen columns, including later pages.
  const ordered = state.matrixByMatches
    ? [...tools].sort((a, b) => counts.get(b.id) - counts.get(a.id))
    : tools;
  return { counts, ordered };
}

export function agentQuery(query) {
  const name = query.trim().toLowerCase();
  return Object.keys(LABELS.agents).find((id) => id === name || LABELS.agents[id].toLowerCase() === name);
}

function matchesTool(tool, query, agent) {
  if (agent) return tool.agents.some((a) => a.id === agent);
  const fields = [
    tool.name,
    tool.summary,
    tool.repository,
    ...tool.aliases,
    ...tool.agents.map((a) => LABELS.agents[a.id])
  ];
  const text = fields.join(' ').toLowerCase();
  if (['pr', 'mr', 'ci', 'os'].includes(query) ? text.split(/\W+/).includes(query) : text.includes(query))
    return true;
  return [...populatedFeatures([tool])].some((id) => matchesFeature(id, query));
}

export function filterTools(tools, state) {
  const f = state.filters;
  const query = state.q.trim().toLowerCase();
  const agent = agentQuery(query);
  return tools.filter((tool) => {
    if (query && !matchesTool(tool, query, agent)) return false;
    if (state.osi && !tool.license.osi) return false;
    for (const key of ['categories', 'os', 'interfaces', 'execution']) {
      if (f[key].length && !f[key].some((value) => tool[key].includes(value))) return false;
    }
    for (const key of ['status', 'maturity']) if (f[key].length && !f[key].includes(tool[key])) return false;
    if (f.forms.length && !f.forms.includes(tool.form)) return false;
    if (f.licenses.length && !f.licenses.includes(tool.license.name)) return false;
    if (!f.agents.every((id) => tool.agents.some((agent) => agent.id === id))) return false;
    if (evaluateFeatures(tool, f.features, state.featureMode, state.featureScopes).status !== 'yes')
      return false;
    return true;
  });
}

export function metricValue(tool, key) {
  if (key === 'name') return tool.name;
  return tool.metrics[key] ?? tool.metrics.activity?.[key] ?? null;
}

export function sortTools(tools, key, direction = 'asc') {
  return [...tools].sort((a, b) => {
    const av = metricValue(a, key),
      bv = metricValue(b, key);
    if (av === null && bv !== null) return 1;
    if (bv === null && av !== null) return -1;
    let result = 0;
    if (av !== null && bv !== null)
      result =
        typeof av === 'number' ? av - bv : av.localeCompare(bv, 'en', { numeric: true, sensitivity: 'base' });
    return (
      result * (direction === 'desc' ? -1 : 1) || a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
    );
  });
}

const TASK_PREFERENCES = {
  sessions: ['worktrees', 'review'],
  delegation: ['delegation', 'communication'],
  delivery: ['delegation', 'review', 'merge', 'scheduling'],
  extend: ['communication']
};

export function evaluateTool(tool, answers) {
  const confirmed = [],
    missing = [],
    unknown = [];
  function check(status, label, detail = '') {
    const entry = { label, detail };
    (status === 'yes' ? confirmed : status === 'no' ? missing : unknown).push(entry);
  }
  for (const id of answers.agents) {
    const agent = tool.agents.find((a) => a.id === id);
    check(
      agent ? 'yes' : 'unknown',
      `${LABELS.agents[id] || id} integration`,
      agent?.integration || 'Integration not verified in this audit.'
    );
  }
  for (const [answerKey, toolKey, labelKey] of [
    ['os', 'os', 'os'],
    ['interface', 'interfaces', 'interfaces'],
    ['execution', 'execution', 'execution'],
    ['autonomy', 'autonomy', 'autonomy']
  ]) {
    const value = answers[answerKey];
    if (!value) continue;
    check(
      tool[toolKey].includes(value)
        ? 'yes'
        : (tool.unsupported?.[toolKey] || []).includes(value)
          ? 'no'
          : 'unknown',
      LABELS[labelKey][value] || value
    );
  }
  const featureResult = evaluateFeatures(tool, answers.features, answers.featureMode, answers.featureScopes);
  if (answers.featureMode === 'any' && featureResult.requirements.length) {
    const matched = featureResult.requirements.filter((r) => r.status === 'yes');
    check(
      featureResult.status,
      `Any of: ${answers.features.map((id) => featureLabel(id, FEATURES)).join(', ')}`,
      (matched.length ? matched : featureResult.requirements)
        .map((r) => `${featureLabel(r.id, FEATURES)}: ${r.detail}`)
        .join(' · ')
    );
  } else
    for (const requirement of featureResult.requirements)
      check(requirement.status, featureLabel(requirement.id, FEATURES), requirement.detail);
  const preferred = (
    Object.hasOwn(TASK_PREFERENCES, answers.task) ? TASK_PREFERENCES[answers.task] : []
  ).filter((id) => tool.features[id]?.status === 'yes');
  return { tool, confirmed, missing, unknown, preferred, isMatch: !missing.length && !unknown.length };
}

export function recommend(tools, answers) {
  const eligible = tools.filter(
    (t) => answers.includeArchived || !['archived', 'unmaintained'].includes(t.status)
  );
  const evaluated = eligible.map((t) => evaluateTool(t, answers));
  const order = (a, b) =>
    a.missing.length - b.missing.length ||
    a.unknown.length - b.unknown.length ||
    b.preferred.length - a.preferred.length ||
    a.tool.name.localeCompare(b.tool.name);
  return {
    confirmed: evaluated.filter((r) => r.isMatch).sort(order),
    possible: evaluated.filter((r) => !r.isMatch).sort(order),
    excluded: tools.length - eligible.length
  };
}

export function sourceURL(tool, evidence) {
  const path = evidence.path.split('/').map(encodeURIComponent).join('/');
  return `https://github.com/${tool.repository}/blob/${tool.audit.commit}/${path}${evidence.line ? '#L' + evidence.line + (evidence.end ? '-L' + evidence.end : '') : ''}`;
}

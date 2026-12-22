import { FEATURE_GROUPS } from './taxonomy.js';

export { FEATURE_GROUPS };
export const CAPABILITIES = Object.fromEntries(
  FEATURE_GROUPS.flatMap((group) =>
    group.children.flatMap((branch) => branch.children.map((leaf) => [leaf.id, leaf]))
  )
);
export const FEATURE_NODES = Object.fromEntries(
  FEATURE_GROUPS.flatMap((group) => [
    [group.id, group],
    ...group.children.map((branch) => [branch.id, branch]),
    ...group.children.flatMap((branch) => branch.children.map((leaf) => [leaf.id, leaf]))
  ])
);
export const IMPLEMENTATIONS = {
  builtin: 'Built in',
  'first-party-addon': 'First-party add-on',
  'third-party-addon': 'Third-party add-on',
  host: 'Provided by host',
  glue: 'Custom integration'
};
export const SCOPE_OPTIONS = {
  agent: {
    label: 'For coding agent',
    values: {
      claude: 'Claude Code',
      codex: 'Codex',
      cursor: 'Cursor Agent',
      opencode: 'OpenCode',
      gemini: 'Gemini CLI',
      aider: 'Aider',
      amp: 'Amp',
      pi: 'Pi',
      copilot: 'Copilot',
      goose: 'Goose',
      antigravity: 'Antigravity CLI',
      kiro: 'Kiro CLI',
      cline: 'Cline',
      qwen: 'Qwen Code',
      grok: 'Grok Build',
      kimi: 'Kimi Code',
      rovo: 'Rovo Dev',
      droid: 'Factory Droid',
      auggie: 'Auggie'
    }
  },
  os: { label: 'Execution host OS', values: { macos: 'macOS', linux: 'Linux', windows: 'Windows' } },
  runtime: {
    label: 'Execution runtime',
    values: {
      host: 'Host process',
      worktree: 'Git worktree',
      container: 'Container',
      remote: 'Remote host',
      cloud: 'Cloud sandbox',
      kubernetes: 'Kubernetes'
    }
  },
  trigger: {
    label: 'Notification trigger',
    values: {
      input: 'Needs input',
      approval: 'Needs approval',
      failure: 'Failure',
      quota: 'Usage limit',
      review: 'Needs review',
      feedback: 'Review feedback',
      ci: 'CI result',
      merge: 'Ready to merge',
      completion: 'Completed'
    }
  },
  action: {
    label: 'Notification action',
    values: { open: 'Open task', reply: 'Reply', approve: 'Approve', snooze: 'Snooze', dismiss: 'Dismiss' }
  },
  implementation: { label: 'Implementation', values: IMPLEMENTATIONS }
};

export function leafIDs(id) {
  if (Object.hasOwn(CAPABILITIES, id)) return [id];
  if (!id.startsWith('any:')) return [];
  return Object.keys(CAPABILITIES).filter((key) => key.startsWith(id.slice(4) + '.'));
}

export function featureLabel(id, legacy = {}) {
  if (Object.hasOwn(legacy, id)) return legacy[id].label;
  const key = id.replace(/^any:/, '');
  const node = Object.hasOwn(FEATURE_NODES, key) ? FEATURE_NODES[key] : null;
  return node ? (CAPABILITIES[id] ? node.label : `Any: ${node.label}`) : id;
}

// Also show explicitly checked exclusions, such as a push channel that
// signals approval requests but deliberately ignores failed tasks.
export function capabilityEvidence(tool, id, where = {}) {
  const result = capabilityResult(tool, id, where);
  if (!Object.hasOwn(CAPABILITIES, id) || Object.keys(where).length || result.status !== 'yes') return result;
  const exclusions = (tool.capabilities[id] || [])
    .filter((f) => f.status === 'no')
    .map((f) => ({ ...f, feature: id }));
  return { ...result, facts: [...result.facts, ...exclusions] };
}

// A broad legacy claim is deliberately not inherited by its proposed descendants.
export function capabilityResult(tool, id, where = {}) {
  const ids = leafIDs(id);
  if (!ids.length) {
    const legacy = Object.hasOwn(tool.features || {}, id) ? tool.features[id] : null;
    return Object.keys(where).length
      ? {
          status: 'unknown',
          facts: [],
          detail: 'The original broad audit does not establish these conditions.'
        }
      : {
          status: legacy?.status || 'unknown',
          facts: [],
          detail: legacy?.summary || 'Unknown feature requirement.',
          evidence: legacy?.evidence || []
        };
  }
  const results = ids.map((leaf) => {
    const facts = tool.capabilities?.[leaf] || [];
    const matches = facts.filter((fact) =>
      Object.entries(where).every(([key, value]) => {
        if (key === 'implementation') return fact.implementation === value;
        const values = fact.scope?.[key] || [];
        return values.includes(value) || values.includes('*');
      })
    );
    const yes = matches.filter((fact) => fact.status === 'yes');
    // Positive facts establish an available variant. A restricted negative fact
    // only establishes absence when the request identifies that restriction.
    const no = matches.filter(
      (fact) =>
        fact.status === 'no' &&
        Object.entries(fact.scope || {}).every(
          ([key, values]) => values.includes('*') || Object.hasOwn(where, key)
        )
    );
    return { status: yes.length ? 'yes' : no.length ? 'no' : 'unknown', facts: yes.length ? yes : no, leaf };
  });
  const yes = results.filter((result) => result.status === 'yes');
  const status = yes.length ? 'yes' : results.every((result) => result.status === 'no') ? 'no' : 'unknown';
  const facts = (yes.length ? yes : results.filter((result) => result.status === 'no')).flatMap((result) =>
    result.facts.map((fact) => ({ ...fact, feature: result.leaf }))
  );
  return {
    status,
    facts,
    detail:
      facts
        .map(
          (fact) =>
            `${CAPABILITIES[fact.feature].label}: ${fact.summary}${fact.conditions.length ? ' Conditions: ' + fact.conditions.join('; ') : ''}`
        )
        .join(' · ') ||
      (Object.keys(where).length
        ? 'No source-verified implementation covers all selected conditions together.'
        : 'Implementation has not been verified in this audit.')
  };
}

export function evaluateFeatures(tool, selected = [], mode = 'all', scopes = {}) {
  const requirements = selected.map((id) => ({ id, ...capabilityResult(tool, id, scopes[id] || {}) }));
  const status = !requirements.length
    ? 'yes'
    : mode === 'any'
      ? requirements.some((r) => r.status === 'yes')
        ? 'yes'
        : requirements.every((r) => r.status === 'no')
          ? 'no'
          : 'unknown'
      : requirements.some((r) => r.status === 'no')
        ? 'no'
        : requirements.every((r) => r.status === 'yes')
          ? 'yes'
          : 'unknown';
  return { status, requirements };
}

// Selecting a child refines its ancestor. Selecting a parent removes narrower clauses.
export function selectFeature(selected, id, checked) {
  if (!checked) return selected.filter((value) => value !== id);
  const plain = (value) => value.replace(/^any:/, '');
  return [
    ...selected.filter(
      (value) =>
        value !== id &&
        !(value.startsWith('any:') && plain(id).startsWith(plain(value) + '.')) &&
        !(id.startsWith('any:') && plain(value).startsWith(plain(id) + '.'))
    ),
    id
  ];
}

export function changeFeatureSelection(selected, scopes, id, checked) {
  const next = selectFeature(selected, id, checked);
  const parent =
    checked &&
    selected.find(
      (value) => value.startsWith('any:') && id.replace(/^any:/, '').startsWith(value.slice(4) + '.')
    );
  const inherited = parent && Object.hasOwn(scopes || {}, parent) ? { [id]: { ...scopes[parent] } } : {};
  return { features: next, scopes: cleanScopes({ ...scopes, ...inherited }, next) };
}

export function populatedFeatures(tools) {
  return new Set(
    Object.keys(CAPABILITIES).filter((id) =>
      tools.some((tool) => (tool.capabilities?.[id] || []).some((fact) => fact.status === 'yes'))
    )
  );
}

export function cleanScopes(value, selected) {
  if (value === undefined) return {};
  const invalid = {
    _invalid: 'Saved conditions could not be understood. Clear conditions to choose them again.'
  };
  if (!value || typeof value !== 'object' || Array.isArray(value))
    return Object.fromEntries(selected.map((id) => [id, { ...invalid }]));
  return Object.fromEntries(
    selected.flatMap((id) => {
      if (!Object.hasOwn(value, id)) return [];
      const where = value[id];
      if (!where || typeof where !== 'object' || Array.isArray(where)) return [[id, { ...invalid }]];
      const valid = ([key, v]) =>
        Object.hasOwn(SCOPE_OPTIONS, key) &&
        typeof v === 'string' &&
        Object.hasOwn(SCOPE_OPTIONS[key].values, v);
      const entries = Object.entries(where);
      const fields = Object.fromEntries(entries.filter(valid));
      if (entries.some((entry) => !valid(entry))) Object.assign(fields, invalid);
      return Object.keys(fields).length ? [[id, fields]] : [];
    })
  );
}

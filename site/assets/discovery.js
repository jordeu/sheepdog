import { CAPABILITIES, FEATURE_GROUPS, populatedFeatures, capabilityResult } from './capabilities.js';

// Topics describe decisions, while feature IDs and facts stay independent of copy.
export const TOPICS = {
  agents: [
    'Agents & models',
    'cpu',
    'Decide which agent runs a task, which model it uses and how it signs in.'
  ],
  sessions: [
    'Session control',
    'terminal',
    'Leave a task running, resume a conversation or try a different path from one message.'
  ],
  tasks: [
    'Tasks & delegation',
    'board',
    'Track work on a board, split a goal into steps and decide who takes the next task.'
  ],
  coordination: [
    'Agent communication',
    'chat',
    'Let workers exchange information and coordinate changes without copying prompts between sessions.'
  ],
  workspaces: [
    'Workspaces & isolation',
    'layers',
    'Give each task its own files. If you also need a separate runtime, look for a container or a remote host.'
  ],
  remote: [
    'Remote access',
    'globe',
    'Connect to a running agent on another machine and check what you can do from a second device.'
  ],
  human: [
    'Input & approvals',
    'hand',
    'Choose when an agent must pause for a decision, from a single command to a final review.'
  ],
  attention: [
    'Notifications & inbox',
    'bell',
    'Choose what needs your attention, where the alert arrives and whether you can respond right there.'
  ],
  git: [
    'Git & branches',
    'branch',
    'See how a tool creates branches, records changes and pushes work for others to review.'
  ],
  review: [
    'Review & testing',
    'inspect',
    'Read a diff yourself, ask a second agent to review it or run checks before accepting changes.'
  ],
  delivery: [
    'Pull requests & merging',
    'merge',
    'Move changes from a task branch into your project locally or through a pull request.'
  ],
  automation: [
    'Schedules & workflows',
    'clock',
    'Run a task at a specific time or let an event start a sequence of steps.'
  ],
  recovery: [
    'Recovery & retries',
    'retry',
    'Find out what gets saved when work stops and what happens if a step runs twice.'
  ],
  environment: [
    'Developer workspace',
    'terminal',
    'Work in the agent’s terminal, inspect project files or preview changes as you go.'
  ],
  context: [
    'Instructions & memory',
    'book',
    'Supply coding conventions, reuse a skill or preserve project decisions across tasks.'
  ],
  operations: [
    'Activity & budgets',
    'pulse',
    'Watch task progress, set spending policies and decide what happens at a limit.'
  ],
  extension: [
    'APIs & integrations',
    'plug',
    'Connect the tool to your scripts, agent clients or existing services.'
  ],
  administration: [
    'Access & credentials',
    'key',
    'Check which steps receive credentials and how tools handle access to local services.'
  ]
};

export const WORKFLOWS = {
  parallel: [
    'Run in parallel',
    'layers',
    'Start with separate working folders, then decide how to set them up and merge the results.',
    [
      'sessions.lifecycle.parallel',
      'workspaces.runtime.worktree',
      'git.branches.create',
      'workspaces.provisioning.auto',
      'workspaces.provisioning.setup',
      'workspaces.provisioning.sparse',
      'environment.preview.ports',
      'workspaces.provisioning.ignored',
      'workspaces.provisioning.cache-cow',
      'workspaces.runtime.container',
      'git.branches.sync',
      'delivery.integration.local',
      'delivery.integration.conflict',
      'workspaces.provisioning.teardown',
      'workspaces.cleanup.cleanup'
    ]
  ],
  team: [
    'Delegate work',
    'branch',
    'Give each worker an assignment, limit concurrent jobs and decide how agents share results.',
    [
      'tasks.planning.delegate',
      'tasks.planning.decompose',
      'tasks.organization.board',
      'tasks.organization.dependencies',
      'tasks.organization.blocking',
      'tasks.planning.capacity',
      'tasks.planning.compare-runs',
      'agents.selection.mixed',
      'agents.selection.live-harness',
      'coordination.messages.direct',
      'coordination.messages.request-reply',
      'coordination.messages.midturn',
      'coordination.messages.mailbox',
      'coordination.coordination.file-collision',
      'coordination.coordination.completion'
    ]
  ],
  alerts: [
    'Catch blockers',
    'bell',
    'Choose a trigger such as a question, a channel such as an inbox, then check whether you can reply without changing screens.',
    [
      'attention.triggers.input',
      'attention.triggers.approval',
      'attention.triggers.failure',
      'attention.channels.inbox',
      'attention.channels.os',
      'attention.channels.push',
      'attention.channels.slack',
      'attention.management.jump',
      'attention.management.reply',
      'attention.management.snooze'
    ]
  ],
  ship: [
    'Review & merge',
    'merge',
    'Inspect a change, decide which checks must pass and choose how to integrate it.',
    [
      'git.branches.checkout-pr',
      'git.changes.diff',
      'git.changes.stage-all',
      'git.changes.stage',
      'git.changes.stage-hunk',
      'review.inspection.turn',
      'review.inspection.unified',
      'review.inspection.side-by-side',
      'review.inspection.annotations',
      'review.verification.ci',
      'review.verification.custom',
      'review.agents.reviewer',
      'review.agents.verdict',
      'human.approval.review',
      'delivery.integration.local',
      'delivery.integration.squash',
      'delivery.requests.create',
      'delivery.integration.remote',
      'delivery.integration.queue',
      'delivery.integration.cleanup'
    ]
  ],
  automate: [
    'Automate tasks',
    'clock',
    'Choose what starts the work and how a workflow handles branching, pauses or repeated attempts.',
    [
      'automation.triggers.once',
      'automation.triggers.interval',
      'automation.triggers.cron',
      'automation.triggers.cron-expression',
      'automation.triggers.webhook',
      'automation.engine.conditional',
      'automation.engine.parallel',
      'automation.engine.loop',
      'automation.engine.wait',
      'recovery.failure.idempotent'
    ]
  ],
  budgets: [
    'Manage costs',
    'pulse',
    'Set a budget for a task or team, watch for warnings and decide whether spending should pause work.',
    [
      'agents.selection.models',
      'tasks.planning.child-cap',
      'operations.usage.cost',
      'operations.usage.limits',
      'operations.budgets.shared',
      'operations.budgets.scope',
      'operations.budgets.warnings',
      'operations.budgets.hard-stop',
      'attention.triggers.limit'
    ]
  ]
};

// A concrete starting point for each workflow. Match the examples against
// the same evidence and conditions as an ordinary directory search.
export const EXAMPLES = {
  parallel: {
    goal: 'Start two agents without repeating setup',
    reason:
      'Give each task its own checkout and run your setup script there. The agents can edit the same file independently.',
    features: ['workspaces.runtime.worktree', 'workspaces.provisioning.setup']
  },
  team: {
    goal: 'Split a change between two workers',
    reason:
      'Let a lead assign the work. Direct messages let the workers agree on an API change without you passing notes between them.',
    features: ['tasks.planning.delegate', 'coordination.messages.direct']
  },
  alerts: {
    goal: 'Step away until an agent needs approval',
    reason:
      'Look for a desktop notification that opens the waiting task. Both checks below require an approval event.',
    features: ['attention.channels.os', 'attention.management.jump'],
    scopes: {
      'attention.channels.os': { trigger: 'approval', action: 'open' },
      'attention.management.jump': { trigger: 'approval', action: 'open' }
    }
  },
  ship: {
    goal: 'Review a large rewrite',
    reason:
      'Read the old and new versions side by side and leave a comment on the exact line the agent should revisit.',
    features: ['review.inspection.side-by-side', 'review.inspection.annotations']
  },
  automate: {
    goal: 'Schedule checks around your team’s day',
    reason:
      'Use an interval to run tests every few hours. Choose a calendar schedule if you want a report at 9 am on weekdays.',
    features: ['automation.triggers.interval', 'automation.triggers.cron']
  },
  budgets: {
    goal: 'Know when a job is approaching its budget',
    reason:
      'Set a warning before the limit and a separate stop rule at the limit. Check how the tool handles work already in progress.',
    features: ['operations.budgets.warnings', 'operations.budgets.hard-stop']
  }
};

// Short labels keep the table scannable. Resolve only audited IDs in highlights.
export const HIGHLIGHTS = {
  '1code': ['workspaces.runtime.worktree', 'sessions.conversation.fork', 'sessions.lifecycle.resume'],
  'agent-deck': ['workspaces.runtime.worktree', 'remote.connectivity.ssh', 'delivery.integration.local'],
  agentapi: ['extension.api.http', 'extension.api.sse', 'remote.actions.reply'],
  agentvan: ['remote.actions.approve', 'attention.channels.push', 'remote.actions.review'],
  'cc-haha': ['sessions.conversation.fork', 'git.changes.stage-hunk', 'tasks.planning.delegate'],
  cezar: ['tasks.planning.delegate', 'automation.engine.parallel', 'attention.channels.os'],
  'claude-squad': ['workspaces.runtime.worktree', 'review.inspection.unified', 'sessions.lifecycle.attach'],
  dmux: ['workspaces.runtime.worktree', 'delivery.integration.local', 'delivery.integration.conflict'],
  emdash: ['workspaces.runtime.worktree', 'remote.connectivity.ssh', 'review.inspection.external-comments'],
  gastown: ['tasks.planning.delegate', 'coordination.messages.mailbox', 'delivery.integration.queue'],
  hcom: ['coordination.messages.direct', 'coordination.messages.broadcast', 'coordination.messages.mailbox'],
  kamacu: ['attention.channels.inbox', 'tasks.organization.board', 'workspaces.runtime.worktree'],
  kandev: ['tasks.organization.board', 'attention.channels.inbox', 'workspaces.runtime.container'],
  kero: ['sessions.lifecycle.background', 'remote.connectivity.ssh', 'attention.channels.os'],
  'oh-my-claudecode': [
    'tasks.planning.delegate',
    'coordination.messages.mailbox',
    'attention.channels.slack'
  ],
  'agent-orchestrator': ['tasks.planning.delegate', 'review.agents.reviewer', 'attention.channels.inbox'],
  orbyte: ['extension.integration.tracker', 'remote.actions.reply', 'agents.selection.live-model'],
  ordewell: ['tasks.planning.decompose', 'workspaces.runtime.worktree', 'git.changes.stage-hunk'],
  pane: ['sessions.conversation.copy', 'coordination.messages.request-reply', 'remote.connectivity.ssh'],
  paperclip: ['tasks.organization.board', 'tasks.organization.dependencies', 'operations.budgets.hard-stop'],
  paseo: ['tasks.planning.delegate', 'attention.channels.push', 'automation.triggers.cron'],
  prowl: ['workspaces.runtime.worktree', 'sessions.lifecycle.resume', 'review.verification.ci'],
  'chen9965-shift': ['tasks.planning.compare-runs', 'review.agents.multi', 'workspaces.runtime.worktree'],
  slayzone: ['tasks.organization.board', 'workspaces.runtime.worktree', 'environment.preview.browser'],
  t3code: ['workspaces.runtime.worktree', 'attention.channels.os', 'automation.triggers.once'],
  wake: ['sessions.conversation.search', 'agents.integration.attach', 'sessions.lifecycle.resume'],
  worktrunk: ['workspaces.runtime.worktree', 'git.branches.rebase', 'delivery.integration.squash']
};

// Prefer concrete workflows over low-level Git operations when there is no
// hand-picked list. Only show a highlight if the tool has positive evidence.
const WORKFLOW_HIGHLIGHTS = [
  'attention.channels.inbox',
  'tasks.planning.delegate',
  'tasks.organization.board',
  'delivery.integration.queue',
  'coordination.messages.direct',
  'automation.triggers.cron',
  'review.agents.reviewer',
  'workspaces.runtime.container',
  'workspaces.runtime.cloud-sandbox',
  'remote.connectivity.ssh',
  'attention.channels.push',
  'attention.channels.telegram',
  'coordination.messages.mailbox',
  'workspaces.runtime.worktree',
  'sessions.conversation.search',
  'sessions.conversation.fork',
  'sessions.conversation.copy',
  'attention.channels.os',
  'delivery.requests.create',
  'delivery.integration.local',
  'sessions.lifecycle.resume',
  'agents.integration.acp',
  'extension.api.mcp-server',
  'sessions.lifecycle.background',
  'environment.editor.terminal',
  'git.changes.diff'
];

const SHORT = {
  'agents.integration.attach': 'Import sessions',
  'agents.integration.acp': 'ACP connections',
  'agents.integration.custom': 'Custom agent CLI',
  'agents.integration.sdk': 'Agent SDK',
  'agents.selection.live-model': 'Switch models',
  'extension.integration.tracker': 'Issue tracker',
  'attention.channels.telegram': 'Telegram alerts',
  'extension.api.mcp-server': 'MCP server',
  'sessions.lifecycle.background': 'Background sessions',
  'sessions.conversation.groups': 'Session groups',
  'sessions.conversation.search': 'Search chats',
  'workspaces.runtime.cloud-sandbox': 'Cloud sandbox',
  'git.branches.create': 'Task branches',
  'git.branches.checkout-pr': 'Check out a PR',
  'workspaces.cleanup.cleanup': 'Workspace cleanup',
  'delivery.integration.cleanup': 'Post-merge cleanup',
  'workspaces.provisioning.setup': 'Setup scripts',
  'workspaces.provisioning.teardown': 'Cleanup scripts',
  'automation.triggers.interval': 'Repeat at intervals',
  'operations.budgets.warnings': 'Budget warnings',
  'git.changes.diff': 'File diffs',
  'review.inspection.turn': 'Review by turn',
  'review.inspection.side-by-side': 'Split diffs',
  'review.inspection.annotations': 'Line comments',
  'environment.editor.terminal': 'Built-in terminal',
  'environment.preview.browser': 'Built-in browser',
  'git.changes.push': 'Push branches',
  'git.changes.commit': 'Commit changes',
  'git.changes.stage-all': 'Stage all changes',
  'git.changes.stage': 'Stage selected changes',
  'git.changes.stage-hunk': 'Stage hunks',
  'delivery.requests.create': 'Open pull requests',
  'review.verification.ci': 'CI status',
  'workspaces.runtime.worktree': 'Git worktrees',
  'agents.integration.cli': 'Agent CLI launch',
  'tasks.planning.delegate': 'Automatic delegation',
  'tasks.planning.decompose': 'Split tasks',
  'tasks.planning.compare-runs': 'Compare attempts',
  'review.agents.multi': 'Review panels',
  'agents.integration.appserver': 'Codex app-server',
  'agents.selection.models': 'Per-agent models',
  'attention.management.jump': 'Open task from alert',
  'sessions.conversation.copy': 'Branch saved chats',
  'sessions.conversation.fork': 'Branch at a message',
  'sessions.lifecycle.resume': 'Resume chats',
  'remote.connectivity.ssh': 'SSH access',
  'remote.connectivity.hosts': 'Multiple hosts',
  'remote.actions.terminal': 'Remote terminals',
  'recovery.failure.reconnect': 'Session reconnection',
  'recovery.failure.restart': 'Restart recovery',
  'delivery.integration.local': 'Local merges',
  'extension.api.http': 'HTTP control',
  'extension.api.sse': 'Live events',
  'remote.actions.reply': 'Remote replies',
  'remote.actions.approve': 'Remote approvals',
  'remote.actions.review': 'Remote review',
  'automation.engine.parallel': 'Parallel workflows',
  'attention.channels.os': 'Desktop alerts',
  'review.inspection.unified': 'Unified diffs',
  'sessions.lifecycle.attach': 'Terminal attach',
  'delivery.integration.conflict': 'Conflict detection',
  'review.inspection.external-comments': 'PR feedback',
  'coordination.messages.mailbox': 'Agent inbox',
  'delivery.integration.queue': 'Merge queue',
  'coordination.messages.direct': 'Direct messages',
  'coordination.messages.request-reply': 'Agent replies',
  'delivery.integration.remote': 'Merge pull requests',
  'coordination.messages.broadcast': 'Broadcasts',
  'tasks.organization.board': 'Kanban board',
  'attention.channels.inbox': 'Attention inbox',
  'workspaces.runtime.container': 'Containers',
  'review.agents.reviewer': 'Agent review',
  'tasks.organization.dependencies': 'Task dependencies',
  'operations.budgets.hard-stop': 'Budget limits',
  'attention.channels.push': 'Mobile push',
  'automation.triggers.cron': 'Calendar schedules',
  'automation.triggers.cron-expression': 'Cron expressions',
  'automation.triggers.once': 'Scheduled runs',
  'git.branches.rebase': 'Rebase',
  'delivery.integration.squash': 'Squash merge'
};

export const shortLabel = (id) => SHORT[id] || CAPABILITIES[id]?.label || id;
export const topicOf = (id) => id.replace(/^any:/, '').split('.')[0];
export const branchOf = (id) => id.split('.').slice(0, 2).join('.');
const branches = Object.fromEntries(FEATURE_GROUPS.flatMap((g) => g.children.map((b) => [b.id, b.label])));
const alphabetic = (a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' });
const searchAliases = {
  'sessions.conversation.copy': 'copy duplicate branch saved session chat',
  'sessions.conversation.fork': 'fork session branch from message turn',
  'tasks.planning.delegate': 'delegate tasks delegation assign worker dispatch subagents',
  'tasks.planning.compare-runs': 'race agents competing attempts choose winner',
  'tasks.organization.board': 'kanban task board project management',
  'attention.channels.inbox': 'inbox notifications notification center bell feed',
  'attention.channels.os': 'desktop browser notifications alerts',
  'review.inspection.side-by-side': 'side by side split diff',
  'workspaces.runtime.worktree': 'parallel git worktrees isolation',
  'workspaces.runtime.container': 'docker sandbox isolation',
  'environment.editor.terminal': 'shell terminal',
  'git.changes.diff': 'review code changes diff',
  'git.changes.stage-all': 'stage all git add all',
  'git.changes.stage': 'selective staging stage selected files git add',
  'git.changes.stage-hunk': 'stage hunk partial staging git add patch',
  'delivery.requests.create': 'create pull request merge request open pr mr',
  'delivery.integration.remote': 'merge pull request pr mr',
  'review.verification.ci': 'ci checks pull requests pr',
  'automation.triggers.cron': 'schedule calendar weekday daily weekly',
  'automation.triggers.once': 'schedule one time later',
  'automation.triggers.interval': 'schedule recurring repeat every',
  'operations.budgets.hard-stop': 'spending cost limits budget cap'
};
const searchText = Object.fromEntries(
  Object.values(CAPABILITIES).map((leaf) => {
    const id = leaf.id,
      group = topicOf(id);
    // Search implementations by their own wording. A desktop alert need not
    // include an inbox just because they share the “Notifications & inbox” topic.
    const fields = [leaf.label, shortLabel(id), leaf.description, searchAliases[id]];
    if (group !== 'attention' && group !== 'delivery' && group !== 'automation')
      fields.push(TOPICS[group][0], branches[branchOf(id)]);
    if (id.startsWith('automation.engine.')) fields.push('automation workflows');
    if (id.startsWith('automation.triggers.')) fields.push('automation triggers');
    if (id.startsWith('delivery.integration.')) fields.push('merging');
    if (group === 'attention') fields.push('alerts notifications');
    if (group === 'operations' && id.startsWith('operations.budgets.')) fields.push('budget cost spending');
    if (id.startsWith('delivery.requests.')) fields.push('pull request pr mr');
    const text = fields.join(' ').toLowerCase().replace(/[-.]/g, ' ');
    return [id, { text, words: new Set(text.split(/\W+/)) }];
  })
);
const exactTerms = new Set(['pr', 'mr', 'ci', 'os', 'amp', 'pi', 'cli', 'api', 'git', 'board']);
export function matchesFeature(id, query) {
  if (!Object.hasOwn(searchText, id)) return false;
  const normalized = query.toLowerCase().trim();
  if (normalized.includes('.') && id.startsWith(normalized)) return true;
  const { text, words } = searchText[id];
  return normalized
    .split(/[.\s-]+/)
    .every((word) => (exactTerms.has(word) ? words.has(word) : text.includes(word)));
}

export function rankFeatures(
  tools,
  { query = '', topic = '', order = 'common', workflow = '', includeUnknown = false } = {}
) {
  const subset = Object.hasOwn(WORKFLOWS, workflow) ? WORKFLOWS[workflow][3] : null;
  const ranked = [];
  for (const leaf of Object.values(CAPABILITIES)) {
    const { id } = leaf;
    if (
      (topic && topic !== topicOf(id)) ||
      (subset && !subset.includes(id)) ||
      (query && !matchesFeature(id, query))
    )
      continue;
    const matches = tools.filter((t) => t.capabilities?.[id]?.some((f) => f.status === 'yes'));
    if (includeUnknown || matches.length) ranked.push({ ...leaf, tools: matches, count: matches.length });
  }
  return ranked.sort((a, b) => {
    const count = order === 'az' ? 0 : order === 'uncommon' ? a.count - b.count : b.count - a.count;
    return count || alphabetic(a.label, b.label);
  });
}

export function toolHighlights(tool, selected = [], scopes = {}) {
  const verified = populatedFeatures([tool]);
  const matched = selected.flatMap((id) =>
    capabilityResult(tool, id, scopes[id])
      .facts.filter((f) => f.status === 'yes')
      .map((f) => f.feature)
  );
  const preferred = HIGHLIGHTS[tool.id] ?? WORKFLOW_HIGHLIGHTS;
  return [...new Set([...matched, ...preferred, ...verified])].filter((id) => verified.has(id));
}

// Shared evidence is easier to explain than a percentage for an incomplete audit.
export function alternatives(tool, tools) {
  const ids = toolHighlights(tool);
  return tools
    .filter((t) => t.id !== tool.id)
    .map((other) => {
      const verified = populatedFeatures([other]);
      const shared = ids.filter((id) => verified.has(id));
      const extra = toolHighlights(other).filter((id) => !ids.includes(id));
      return { tool: other, shared, extra };
    })
    .filter((item) => item.shared.length)
    .sort((a, b) => b.shared.length - a.shared.length || alphabetic(a.tool.name, b.tool.name));
}

export function relatedFeatures(id, ranking) {
  const example = ranking.find((row) => row.id === id);
  const related = Object.values(WORKFLOWS)
    .filter((w) => w[3].includes(id))
    .flatMap((w) => w[3]);
  const scored = ranking
    .filter((row) => row.id !== id)
    .map((row) => {
      const cooccurrence = row.tools.filter((t) => example?.tools.includes(t)).length;
      const score =
        (branchOf(id) === branchOf(row.id) ? 4 : topicOf(id) === topicOf(row.id) ? 2 : 0) +
        (related.includes(row.id) ? 3 : 0) +
        Math.min(cooccurrence, 3);
      return { ...row, score, cooccurrence };
    });
  return scored
    .filter((row) => row.score)
    .sort((a, b) => b.score - a.score || b.count - a.count || alphabetic(a.label, b.label));
}

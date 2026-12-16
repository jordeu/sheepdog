# Sheepdog feature taxonomy proposal

Research proposal only. All 16 current entries were reviewed at their catalog-pinned commits. These 330 capabilities are proposed filters, not 330 verified support claims. Existing broad flags must be re-inspected before migration.

See index.html for the searchable tree, filter-query demo, per-tool findings, matching rules, implementation conditions and source index.

## Agents, models & accounts

Separate actually running a coding harness from calling a model, and keep switching/routing capabilities distinct.

### Harness integration

- **Launch an installed agent CLI** (`agents.integration.cli`): Starts the actual coding-agent executable rather than only calling its model API.
- **Bring your own CLI command** (`agents.integration.custom`): A user can register an arbitrary command without a built-in adapter.
- **Adopt an existing agent session** (`agents.integration.attach`): Discovers or attaches to a conversation/session created outside the tool.
- **ACP integration** (`agents.integration.acp`): Integrates coding agents through Agent Client Protocol; distinguish native ACP from a wrapper in the evidence.
- **Codex app-server integration** (`agents.integration.appserver`): Controls Codex through its thread/turn app-server protocol.
- **Claude Agent SDK integration** (`agents.integration.sdk`): Operates a coding-agent runtime through Claude Agent SDK, not just the Messages API.

### Selection & routing

- **Different harnesses in one team** (`agents.selection.mixed`): Workers in the same coordinated workflow can use different agent products.
- **Choose a model per agent** (`agents.selection.models`): Model selection is exposed separately for each agent/worker.
- **Different agents or models per workflow step** (`agents.selection.stages`): Planning, implementation, review, or other steps can select different runtimes.
- **Change model in an existing conversation** (`agents.selection.live-model`): Model changes preserve a supported ongoing conversation rather than starting an unrelated session.
- **Change harness with a handoff** (`agents.selection.live-harness`): Transfer ongoing work to a different coding agent; record what context survives.
- **Automatic agent/provider fallback** (`agents.selection.fallback`): A failed or unavailable provider can be replaced by a configured alternative without manual relaunch.
- **Separate utility-agent profiles** (`agents.selection.utility`): Naming, summaries, or other one-shot helpers can use a different configured agent/profile.

### Accounts & authentication

- **Reuse an installed CLI login** (`agents.accounts.existing-login`): Uses the agent's existing login rather than requiring a separate orchestration API key.
- **Multiple accounts per provider** (`agents.accounts.multiple`): Configure more than one identity for the same coding-agent product.
- **Choose account per task or agent** (`agents.accounts.per-task`): Bind an account to a task, worker, or launch profile.
- **Switch account and retain conversation** (`agents.accounts.switch`): A supported account-switch path preserves the session's work/conversation context.
- **Inspect provider account quota** (`agents.accounts.quota`): Shows account/provider usage-limit information, distinct from measured task cost.

References: [Orchestrator.inc — docs/STATUS.md](https://github.com/OrchestratorInc/agent-orchestrator/blob/defedf5d65fff0c2306f7410835d36a4f0b5cb94/docs/STATUS.md), [Agent Deck — README.md](https://github.com/asheshgoplani/agent-deck/blob/f7017710f879f2a232c1616ff43dded8247573e1/README.md), [T3 Code — docs/user/providers-codex.md](https://github.com/pingdotgg/t3code/blob/8cbc95923a7168b3ee85c9dbeb224f57ca48f820/docs/user/providers-codex.md), [dmux — src/utils/agentLaunch.ts](https://github.com/standardagents/dmux/blob/8cb3d926631a9349ab67f7ece41d218427ac7e24/src/utils/agentLaunch.ts)

## Sessions & conversations

A persistent terminal, a restored conversation, and a resumable task are different promises.

### Session control

- **Run several sessions concurrently** (`sessions.lifecycle.parallel`): Run several sessions concurrently.
- **Run sessions in the background** (`sessions.lifecycle.background`): Session execution continues while it is not the active view; this does not imply survival when the execution host sleeps.
- **Attach/detach an interactive terminal** (`sessions.lifecycle.attach`): Join or leave a running agent terminal without necessarily stopping it.
- **Interrupt the current turn** (`sessions.lifecycle.interrupt`): Stop current generation/tool activity while retaining the conversation where supported.
- **Stop an agent process** (`sessions.lifecycle.stop`): Explicitly terminate the runtime, distinct from pausing a task queue.
- **Restart an agent process** (`sessions.lifecycle.restart`): Relaunch a worker; evidence must state whether conversation and working directory survive.
- **Resume a saved agent conversation** (`sessions.lifecycle.resume`): Reopen a specific agent conversation with its supported native identity.
- **Archive and restore sessions** (`sessions.lifecycle.archive`): Hide historical sessions without deleting their stored history.

### Conversation interaction

- **Queue a prompt for the next turn** (`sessions.conversation.queue`): Deliver a queued user prompt after current agent activity completes.
- **Send input during an active turn** (`sessions.conversation.steer`): Steer or insert input mid-turn through a supported provider path.
- **Fork a conversation from a message** (`sessions.conversation.fork`): Create a separate continuation from a chosen point in conversation history.
- **Roll conversation back to a prior turn** (`sessions.conversation.rollback`): Restore conversation state; file/Git rollback is a separate capability.
- **Search historical conversations** (`sessions.conversation.search`): Search message contents across stored sessions, not just session names.
- **Export a conversation** (`sessions.conversation.export`): Export human/agent messages to a portable artifact.
- **Rename a session** (`sessions.conversation.rename`): Set an operator-controlled session title.
- **Organize sessions into groups** (`sessions.conversation.groups`): Group sessions by project or policy without assuming task parentage.
- **Generate session titles from agent work** (`sessions.conversation.auto-title`): Automatically derive session/pane names from work context, separately from manual renaming.

References: [Agent Deck — README.md](https://github.com/asheshgoplani/agent-deck/blob/f7017710f879f2a232c1616ff43dded8247573e1/README.md), [hcom — README.md](https://github.com/aannoo/hcom/blob/de33e31a0cdbba4c5863f7cc050d8b79aa50bcdf/README.md), [1Code — README.md](https://github.com/21st-dev/1code/blob/9f1bc76fa4372c18c565b5a4f8daf38ae3595f0e/README.md), [Claude Squad — session/instance.go](https://github.com/smtg-ai/claude-squad/blob/ce1ffb4392b01f38e2c4599c7c84d2a93973b138/session/instance.go)

## Task organization, planning & dispatch

Break task boards, planning, and actual automated assignment into separately testable capabilities.

### Task organization

- **Central task queue** (`tasks.organization.queue`): Pending work is represented independently of open terminal panes.
- **Kanban task board** (`tasks.organization.board`): Tasks are organized into visible workflow columns.
- **Configurable workflow columns or stages** (`tasks.organization.columns`): Configurable workflow columns or stages.
- **Reusable task labels or tags** (`tasks.organization.labels`): Apply reusable labels that are searchable/filterable.
- **Explicit task priority** (`tasks.organization.priorities`): Represent task priority independently of visual ordering.
- **Parent/child tasks** (`tasks.organization.subtasks`): Tasks can be decomposed into linked child records.
- **Explicit task dependencies** (`tasks.organization.dependencies`): B can declare that it depends on A; visual nesting alone does not count.
- **Enforce dependency blocking** (`tasks.organization.blocking`): Automated execution refuses to start blocked work.
- **One task spanning multiple repositories** (`tasks.organization.multirepo`): A single task tracks more than one repository rather than merely listing multiple projects.
- **Multiple branches or PRs for one task** (`tasks.organization.multibranch`): Multiple branches or PRs for one task.
- **Task documents and attachments** (`tasks.organization.artifacts`): Store plans, specs, artifacts, files, or results against the task.

### Planning & assignment

- **Requirements clarification before execution** (`tasks.planning.clarify`): Requirements clarification before execution.
- **Structured editable execution plan** (`tasks.planning.plan`): An inspectable plan exists before implementation; a chat message alone is insufficient unless it is the actual plan artifact.
- **Agent-generated task decomposition** (`tasks.planning.decompose`): A lead splits a goal into explicit pieces of work.
- **Automatic worker dispatch** (`tasks.planning.delegate`): A lead or workflow assigns a concrete task to another running/new worker.
- **Named specialist roles** (`tasks.planning.roles`): Workers can have distinct configured responsibilities or instructions.
- **Worker task claiming or assignment** (`tasks.planning.claim`): Work is claimed/assigned through a managed queue rather than manual prompt copying.
- **Global or per-team concurrency limits** (`tasks.planning.capacity`): Global or per-team concurrency limits.
- **Parent-specific child-worker limits** (`tasks.planning.child-cap`): Parent-specific child-worker limits.
- **Run competing attempts and choose an outcome** (`tasks.planning.compare-runs`): Fan the same task out to multiple agents, then compare their results.
- **Agent-assisted prompt improvement** (`tasks.planning.refine`): Use a configured helper to rewrite or improve a task brief before dispatch.

References: [Kandev — docs/features.md](https://github.com/kdlbs/kandev/blob/a268e5c409049579576192814b347ffc61b2a4c9/docs/features.md), [Cezar — docs/reference.md](https://github.com/open-mercato/cezar/blob/9cbdd8882b6be38936cb37e205d6fd26db2211fc/docs/reference.md), [Paperclip — README.md](https://github.com/paperclipai/paperclip/blob/9574065a28a707c2d9108ef717f598f2d418385e/README.md), [Orchestrator.inc — backend/internal/service/session/delegation.go](https://github.com/OrchestratorInc/agent-orchestrator/blob/defedf5d65fff0c2306f7410835d36a4f0b5cb94/backend/internal/service/session/delegation.go)

## Agent communication & collaboration

Separate messaging semantics from shared memory and from session launch.

### Agent-to-agent messaging

- **Direct message to a named agent** (`coordination.messages.direct`): Direct message to a named agent.
- **Broadcast to several agents** (`coordination.messages.broadcast`): Deliver a message to multiple addressed workers or a team.
- **Durable agent mailbox** (`coordination.messages.mailbox`): Messages survive independently of a currently running process.
- **Deliver messages during active work** (`coordination.messages.midturn`): Agent-visible delivery can happen between tool calls or through provider-supported steering.
- **Wake an idle agent with a message** (`coordination.messages.wake`): Wake an idle agent with a message.
- **Request/reply or result-return messaging** (`coordination.messages.request-reply`): Request/reply or result-return messaging.
- **Message agents using different harnesses** (`coordination.messages.cross-provider`): Message agents using different harnesses.
- **Message agents on different execution hosts** (`coordination.messages.cross-machine`): Message agents on different execution hosts.

### Shared work coordination

- **Structured work handoff** (`coordination.coordination.handoff`): Transfers a briefing, summary, evidence, or continuation context to another agent.
- **Worker reports back to a parent** (`coordination.coordination.completion`): Completion has an implemented return path, not merely a finished terminal.
- **Detect conflicting file activity** (`coordination.coordination.file-collision`): Detects overlapping edits or declared file ownership across agents.
- **Claim or reserve work/resources** (`coordination.coordination.locks`): A task/resource lease or claim prevents competing agents from doing the same work.
- **Subscribe to another agent's events** (`coordination.coordination.subscribe`): React to status, file, tool, or lifecycle events through an explicit subscription.
- **Inspect another agent's transcript or activity** (`coordination.coordination.inspect`): Inspect another agent's transcript or activity.

References: [hcom — README.md](https://github.com/aannoo/hcom/blob/de33e31a0cdbba4c5863f7cc050d8b79aa50bcdf/README.md), [Gas Town — README.md](https://github.com/gastownhall/gastown/blob/4b24a16e5195faa01ffc052db611a01530484854/README.md), [oh-my-claudecode — src/team/conflict-mailbox.ts](https://github.com/Yeachan-Heo/oh-my-claudecode/blob/a18ef4e947ab7c676b0fd06be324389ed5bf0f26/src/team/conflict-mailbox.ts), [Kandev — docs/features.md](https://github.com/kdlbs/kandev/blob/a268e5c409049579576192814b347ffc61b2a4c9/docs/features.md)

## Execution, isolation & workspace provisioning

A Git worktree is branch isolation, not a container, VM, or credential boundary.

### Runtime boundary

- **Local host-process execution** (`workspaces.runtime.host`): Local host-process execution.
- **Separate Git worktree per task** (`workspaces.runtime.worktree`): Separate Git worktree per task.
- **Container-backed agent execution** (`workspaces.runtime.container`): Actual agent work executes inside a configured container; merely shipping the UI in Docker does not count.
- **Agent execution on a user-managed remote host** (`workspaces.runtime.remote-host`): Agent execution on a user-managed remote host.
- **Agent execution in a remote cloud sandbox** (`workspaces.runtime.cloud-sandbox`): Record the specific executor and whether the implementation is available in source.
- **Kubernetes task execution** (`workspaces.runtime.kubernetes`): Agent task sessions can be provisioned into managed/configured pods.

### Workspace setup & efficiency

- **Automatically provision task workspaces** (`workspaces.provisioning.auto`): Automatically provision task workspaces.
- **Reuse an existing worktree or checkout** (`workspaces.provisioning.existing`): Reuse an existing worktree or checkout.
- **Choose the initial base branch or ref** (`workspaces.provisioning.custom-base`): Choose the initial base branch or ref.
- **Configure worktree paths and naming** (`workspaces.provisioning.path-template`): Configure worktree paths and naming.
- **Sparse checkout for selected repository paths** (`workspaces.provisioning.sparse`): Sparse checkout for selected repository paths.
- **Selectively copy ignored/untracked setup files** (`workspaces.provisioning.ignored`): Selectively copy ignored/untracked setup files.
- **Reuse dependency/build caches** (`workspaces.provisioning.cache-copy`): Copy or share ignored caches when creating a workspace.
- **Copy-on-write cache reuse** (`workspaces.provisioning.cache-cow`): Use filesystem-supported reflinks/clones to avoid fully copying each cache; record supported filesystems.
- **Run workspace setup commands or hooks** (`workspaces.provisioning.setup`): Run workspace setup commands or hooks.
- **Run workspace cleanup commands or hooks** (`workspaces.provisioning.teardown`): Run workspace cleanup commands or hooks.
- **Saved executor profiles** (`workspaces.provisioning.profiles`): Save runtime, environment, setup, and credential settings for reuse.
- **Per-workspace environment configuration** (`workspaces.provisioning.env`): Per-workspace environment configuration.

### Workspace lifecycle

- **Detect orphaned workspaces** (`workspaces.cleanup.orphan`): Detect orphaned workspaces.
- **Clean up workspace after completion** (`workspaces.cleanup.cleanup`): Clean up workspace after completion.
- **Preserve failed work for inspection** (`workspaces.cleanup.preserve`): Preserve failed work for inspection.
- **Support bare-repository worktree layouts** (`workspaces.cleanup.bare`): Support bare-repository worktree layouts.

References: [Worktrunk — README.md](https://github.com/max-sixty/worktrunk/blob/8c43d4ecb54e591cc4e9368e745f878ba8764230/README.md), [Agent Deck — README.md](https://github.com/asheshgoplani/agent-deck/blob/f7017710f879f2a232c1616ff43dded8247573e1/README.md), [Kandev — README.md](https://github.com/kdlbs/kandev/blob/a268e5c409049579576192814b347ffc61b2a4c9/README.md), [Cezar — docs/reference.md](https://github.com/open-mercato/cezar/blob/9cbdd8882b6be38936cb37e205d6fd26db2211fc/docs/reference.md)

## Remote operation & multiple devices

Remote viewing, executing remotely, controlling from a phone, and surviving laptop sleep must not share a single flag.

### Connectivity

- **Connect through SSH** (`remote.connectivity.ssh`): Connect through SSH.
- **SSH agent or certificate authentication** (`remote.connectivity.ssh-agent`): SSH agent or certificate authentication.
- **Browse or transfer remote files with SFTP** (`remote.connectivity.sftp`): Browse or transfer remote files with SFTP.
- **Reattach through mosh** (`remote.connectivity.mosh`): A supported mosh path, not merely generic SSH instructions.
- **Connect to an existing remote daemon** (`remote.connectivity.daemon`): Connect to an existing remote daemon.
- **Pair clients over LAN or private networking** (`remote.connectivity.lan`): Pair clients over LAN or private networking.
- **Relay-based remote connectivity** (`remote.connectivity.relay`): Record the relay protocol and any external-service requirement.
- **Supported secure-tunnel or VPN setup** (`remote.connectivity.tunnel`): Documentation/configuration supports the path; it is not a built-in VPN claim.
- **Manage multiple execution hosts in one interface** (`remote.connectivity.hosts`): Manage multiple execution hosts in one interface.
- **Route new work across execution hosts** (`remote.connectivity.host-routing`): Route new work across execution hosts.

### Cross-device actions

- **Start a task from another device** (`remote.actions.start`): Start a task from another device.
- **Reply to a waiting agent from another device** (`remote.actions.reply`): Reply to a waiting agent from another device.
- **Approve a permission request remotely** (`remote.actions.approve`): Approve a permission request remotely.
- **Inspect code or review output remotely** (`remote.actions.review`): Inspect code or review output remotely.
- **Open or attach to an agent terminal remotely** (`remote.actions.terminal`): Open or attach to an agent terminal remotely.
- **Continue the same task across devices** (`remote.actions.handoff`): Continue the same task across devices.
- **Work continues when the operator's laptop sleeps** (`remote.actions.sleep`): The actual execution host remains available; no claim that a sleeping execution host runs tasks.

References: [Emdash — README.md](https://github.com/generalaction/emdash/blob/ccc6cce4a41627deb6888db6763f3de5ff0e4e08/README.md), [T3 Code — docs/user/remote-access.md](https://github.com/pingdotgg/t3code/blob/8cbc95923a7168b3ee85c9dbeb224f57ca48f820/docs/user/remote-access.md), [Paseo — README.md](https://github.com/getpaseo/paseo/blob/88b46c6781f5236dbc0fe4379c7f8d1b57bcd2c9/README.md), [Agent Deck — docs/REMOTE-COMMANDS.md](https://github.com/asheshgoplani/agent-deck/blob/f7017710f879f2a232c1616ff43dded8247573e1/docs/REMOTE-COMMANDS.md)

## Human input, approvals & control

Permission prompts, plan approval, and review gates are different intervention points.

### Questions & interactive input

- **Structured agent questions** (`human.input.questions`): User input has typed/selectable fields or an explicit question request.
- **Answer a waiting agent inside the tool** (`human.input.reply`): Answer a waiting agent inside the tool.
- **Selectable agent questions** (`human.input.choices`): Questions expose explicit selectable answers.
- **Free-text answers to structured questions** (`human.input.freeform`): A structured request accepts a typed user answer rather than only predefined choices.
- **Submit or recover a late answer** (`human.input.late`): A supported outcome exists when a question's originating turn has moved on.

### Approval policies

- **Approve individual tool/command actions** (`human.approval.tool`): Approve individual tool/command actions.
- **Approve a plan before implementation** (`human.approval.plan`): Approve a plan before implementation.
- **Require human review before task completion** (`human.approval.review`): Require human review before task completion.
- **Require approval before integration or merge** (`human.approval.merge`): Require approval before integration or merge.
- **Save scoped permission rules** (`human.approval.scoped`): Remember a narrowly scoped decision rather than allowing every future action.
- **Approve repository lifecycle scripts** (`human.approval.hooks`): Approve repository lifecycle scripts.
- **Explicit unattended or auto-accept mode** (`human.approval.bypass`): Skipping prompts is a permission mode, not proof of task planning or reliable autonomy.
- **Revoke previously granted authority** (`human.approval.revoke`): Revoke previously granted authority.

References: [T3 Code — docs/user/permission-modes.md](https://github.com/pingdotgg/t3code/blob/8cbc95923a7168b3ee85c9dbeb224f57ca48f820/docs/user/permission-modes.md), [Kandev — docs/features.md](https://github.com/kdlbs/kandev/blob/a268e5c409049579576192814b347ffc61b2a4c9/docs/features.md), [Cezar — docs/reference.md](https://github.com/open-mercato/cezar/blob/9cbdd8882b6be38936cb37e205d6fd26db2211fc/docs/reference.md), [Worktrunk — docs/src/content/docs/hook.md](https://github.com/max-sixty/worktrunk/blob/8c43d4ecb54e591cc4e9368e745f878ba8764230/docs/src/content/docs/hook.md)

## Attention notifications & inbox

Treat channels, triggering events, and inbox behavior as independent facets with scoped compatibility.

### Notification channels

- **Actionable in-app attention inbox** (`attention.channels.inbox`): Actionable in-app attention inbox.
- **In-app toast or banner alerts** (`attention.channels.inapp`): In-app toast or banner alerts.
- **OS/browser desktop notifications** (`attention.channels.os`): OS/browser desktop notifications.
- **Mobile push notifications** (`attention.channels.push`): Mobile push notifications.
- **Audible attention alerts** (`attention.channels.sound`): Audible attention alerts.
- **Terminal attention bar or badge** (`attention.channels.terminal`): Keep this separate from actively delivered external notifications.
- **Telegram alerts** (`attention.channels.telegram`): Telegram alerts.
- **Slack alerts** (`attention.channels.slack`): Slack alerts.
- **Discord alerts** (`attention.channels.discord`): Discord alerts.
- **Mattermost alerts** (`attention.channels.mattermost`): Mattermost alerts.
- **Custom notification callbacks/webhooks** (`attention.channels.webhook`): Custom notification callbacks/webhooks.

### What needs attention

- **Agent asks a question or waits for input** (`attention.triggers.input`): Agent asks a question or waits for input.
- **Permission or approval request** (`attention.triggers.approval`): Permission or approval request.
- **Agent/run failure needing intervention** (`attention.triggers.failure`): Agent/run failure needing intervention.
- **Provider usage limit or quota block** (`attention.triggers.limit`): Provider usage limit or quota block.
- **Work ready for human review** (`attention.triggers.review`): Work ready for human review.
- **New review feedback or requested changes** (`attention.triggers.feedback`): New review feedback or requested changes.
- **Failing checks needing intervention** (`attention.triggers.ci`): Failing checks needing intervention.
- **Work ready to merge** (`attention.triggers.merge`): Work ready to merge.
- **Completion-only notifications** (`attention.triggers.completion`): Useful, but does not satisfy the broad needs-attention requirement on its own.

### Inbox behavior

- **Persistent read/unread history** (`attention.management.unread`): Persistent read/unread history.
- **One inbox across projects or hosts** (`attention.management.aggregate`): One inbox across projects or hosts.
- **Notification opens the exact task or request** (`attention.management.jump`): Notification opens the exact task or request.
- **Reply or approve directly from the inbox** (`attention.management.reply`): Reply or approve directly from the inbox.
- **Snooze an attention item** (`attention.management.snooze`): Snooze an attention item.
- **Dismiss or acknowledge an item** (`attention.management.dismiss`): Dismiss or acknowledge an item.
- **Suppress duplicate or replayed notifications** (`attention.management.dedup`): Suppress duplicate or replayed notifications.
- **Suppress alerts while viewing the affected task** (`attention.management.focus`): Suppress alerts while viewing the affected task.
- **Route alerts by severity, recipient or channel** (`attention.management.routing`): Route alerts by severity, recipient or channel.

References: [Cezar — packages/web/src/lib/notifications.ts](https://github.com/open-mercato/cezar/blob/9cbdd8882b6be38936cb37e205d6fd26db2211fc/packages/web/src/lib/notifications.ts), [T3 Code — apps/web/src/components/ThreadNotificationCoordinator.tsx](https://github.com/pingdotgg/t3code/blob/8cbc95923a7168b3ee85c9dbeb224f57ca48f820/apps/web/src/components/ThreadNotificationCoordinator.tsx), [Orchestrator.inc — frontend/src/renderer/components/NotificationCenter.tsx](https://github.com/OrchestratorInc/agent-orchestrator/blob/defedf5d65fff0c2306f7410835d36a4f0b5cb94/frontend/src/renderer/components/NotificationCenter.tsx), [Kandev — apps/web/components/needs-you-inbox/needs-you-inbox-row.tsx](https://github.com/kdlbs/kandev/blob/a268e5c409049579576192814b347ffc61b2a4c9/apps/web/components/needs-you-inbox/needs-you-inbox-row.tsx), [Agent Deck — README.md](https://github.com/asheshgoplani/agent-deck/blob/f7017710f879f2a232c1616ff43dded8247573e1/README.md)

## Git, branches & change management

Keep authoring changes distinct from reviewing and shipping them.

### Branches & work context

- **Create and name a task branch** (`git.branches.create`): Create and name a task branch.
- **Choose or change a comparison/base branch** (`git.branches.base`): Choose or change a comparison/base branch.
- **Check out a pull/merge request** (`git.branches.checkout-pr`): Check out a pull/merge request.
- **Synchronize the task branch with its base** (`git.branches.sync`): Synchronize the task branch with its base.
- **Rebase a task branch** (`git.branches.rebase`): Rebase a task branch.
- **Track Git changes separately across task repositories** (`git.branches.multirepo`): Track Git changes separately across task repositories.
- **Track multiple task branches from one repository** (`git.branches.multibranch`): Track multiple task branches from one repository.

### Working-copy changes

- **Show changed files and repository status** (`git.changes.status`): Show changed files and repository status.
- **View a file or branch diff** (`git.changes.diff`): View a file or branch diff.
- **Stage selected files or changes** (`git.changes.stage`): Stage selected files or changes.
- **Create commits from the interface** (`git.changes.commit`): Create commits from the interface.
- **Push task branches** (`git.changes.push`): Push task branches.
- **Generate commit messages from changes** (`git.changes.message`): Generate commit messages from changes.
- **Create recoverable code checkpoints** (`git.changes.checkpoint`): Create recoverable code checkpoints.
- **Restore files or Git state to a checkpoint** (`git.changes.rollback`): Distinct from conversation rollback, reverting a commit, or deleting a worktree.

References: [1Code — README.md](https://github.com/21st-dev/1code/blob/9f1bc76fa4372c18c565b5a4f8daf38ae3595f0e/README.md), [Worktrunk — README.md](https://github.com/max-sixty/worktrunk/blob/8c43d4ecb54e591cc4e9368e745f878ba8764230/README.md), [dmux — README.md](https://github.com/standardagents/dmux/blob/8cb3d926631a9349ab67f7ece41d218427ac7e24/README.md), [T3 Code — docs/user/source-control.md](https://github.com/pingdotgg/t3code/blob/8cbc95923a7168b3ee85c9dbeb224f57ca48f820/docs/user/source-control.md)

## Review, testing & verification

A diff viewer, an AI reviewer, and a repair loop should be separate checkboxes.

### Human change inspection

- **Review changes by agent turn or checkpoint** (`review.inspection.turn`): Review changes by agent turn or checkpoint.
- **Side-by-side diff view** (`review.inspection.side-by-side`): Show old and new code in separate aligned panes.
- **Unified diff view** (`review.inspection.unified`): Show additions and removals within one code pane.
- **Inline review comments or annotations** (`review.inspection.annotations`): Inline review comments or annotations.
- **Mark files as reviewed/viewed** (`review.inspection.viewed`): Mark files as reviewed/viewed.
- **Show external PR review feedback** (`review.inspection.external-comments`): Show external PR review feedback.

### Agent review

- **Launch a separate reviewer agent** (`review.agents.reviewer`): Launch a separate reviewer agent.
- **Reviewer isolated from implementer** (`review.agents.independent`): Evidence must establish distinct reviewer context/workspace, not just a reviewer role label.
- **Multiple reviewers or review council** (`review.agents.multi`): Multiple reviewers or review council.
- **Structured review verdicts** (`review.agents.verdict`): Structured review verdicts.
- **Re-review after changes** (`review.agents.iterate`): Re-review after changes.

### Checks & repair

- **Run configured test commands** (`review.verification.tests`): Run configured test commands.
- **Build verification gate** (`review.verification.build`): Build verification gate.
- **Lint verification gate** (`review.verification.lint`): A configured linter result can decide workflow progress.
- **Typecheck verification gate** (`review.verification.typecheck`): A configured typecheck result can decide workflow progress.
- **User-defined shell check gates** (`review.verification.custom`): User-defined shell check gates.
- **Inspect remote CI/check status** (`review.verification.ci`): Inspect remote CI/check status.
- **Feed check failures back to an agent** (`review.verification.retry`): Feed check failures back to an agent.
- **Bounded verify/fix loop** (`review.verification.loop`): Bounded verify/fix loop.
- **Explicit acceptance/completion criteria** (`review.verification.acceptance`): Explicit acceptance/completion criteria.
- **Save verification evidence with a task** (`review.verification.evidence`): Save verification evidence with a task.

References: [Orchestrator.inc — backend/internal/service/review/review.go](https://github.com/OrchestratorInc/agent-orchestrator/blob/defedf5d65fff0c2306f7410835d36a4f0b5cb94/backend/internal/service/review/review.go), [T3 Code — docs/user/source-control.md](https://github.com/pingdotgg/t3code/blob/8cbc95923a7168b3ee85c9dbeb224f57ca48f820/docs/user/source-control.md), [Cezar — docs/reference.md](https://github.com/open-mercato/cezar/blob/9cbdd8882b6be38936cb37e205d6fd26db2211fc/docs/reference.md), [oh-my-claudecode — README.md](https://github.com/Yeachan-Heo/oh-my-claudecode/blob/a18ef4e947ab7c676b0fd06be324389ed5bf0f26/README.md)

## Pull requests, merging & delivery

Local integration, remote PR actions, and automated readiness policies are distinct capabilities.

### Pull/merge request lifecycle

- **Create a pull/merge request** (`delivery.requests.create`): Create a pull/merge request.
- **Generate PR titles and descriptions** (`delivery.requests.metadata`): Generate PR titles and descriptions.
- **Associate a task with its PRs** (`delivery.requests.link`): Associate a task with its PRs.
- **Update an existing PR from ongoing work** (`delivery.requests.update`): Update an existing PR from ongoing work.
- **Route PR feedback back to the responsible agent** (`delivery.requests.feedback`): Route PR feedback back to the responsible agent.
- **Work with stacked pull requests** (`delivery.requests.stack`): Work with stacked pull requests.

### Integration workflow

- **Merge a task branch locally** (`delivery.integration.local`): Merge a task branch locally.
- **Merge a remote pull/merge request** (`delivery.integration.remote`): Merge a remote pull/merge request.
- **Squash integration workflow** (`delivery.integration.squash`): Squash integration workflow.
- **Serialized or batched merge queue** (`delivery.integration.queue`): Serialized or batched merge queue.
- **Detect and surface merge conflicts** (`delivery.integration.conflict`): Detect and surface merge conflicts.
- **Agent-assisted conflict repair** (`delivery.integration.repair`): Agent-assisted conflict repair.
- **Enforce checks/review readiness before merging** (`delivery.integration.readiness`): Enforce checks/review readiness before merging.
- **Remove task branches/worktrees after merge** (`delivery.integration.cleanup`): Remove task branches/worktrees after merge.

References: [dmux — src/utils/mergeExecution.ts](https://github.com/standardagents/dmux/blob/8cb3d926631a9349ab67f7ece41d218427ac7e24/src/utils/mergeExecution.ts), [Worktrunk — docs/src/content/docs/merge.md](https://github.com/max-sixty/worktrunk/blob/8c43d4ecb54e591cc4e9368e745f878ba8764230/docs/src/content/docs/merge.md), [Orchestrator.inc — docs/STATUS.md](https://github.com/OrchestratorInc/agent-orchestrator/blob/defedf5d65fff0c2306f7410835d36a4f0b5cb94/docs/STATUS.md), [Gas Town — README.md](https://github.com/gastownhall/gastown/blob/4b24a16e5195faa01ffc052db611a01530484854/README.md), [T3 Code — docs/user/source-control.md](https://github.com/pingdotgg/t3code/blob/8cbc95923a7168b3ee85c9dbeb224f57ca48f820/docs/user/source-control.md)

## Triggers, schedules & workflow engines

A scheduler that limits worker count is not the same as a timer that launches work.

### Start conditions

- **Run at a specified future time** (`automation.triggers.once`): Run at a specified future time.
- **Recurring interval schedule** (`automation.triggers.interval`): Launch work on a configured repeated interval.
- **Cron/calendar schedule** (`automation.triggers.cron`): Launch work using a calendar or cron expression.
- **Inbound webhook-triggered work** (`automation.triggers.webhook`): Inbound webhook-triggered work.
- **Start work from an issue/tracker event** (`automation.triggers.issue`): Start work from an issue/tracker event.
- **Start work from a PR/review/check event** (`automation.triggers.pr`): Start work from a PR/review/check event.
- **Start work from a chat command or mention** (`automation.triggers.chat`): Start work from a chat command or mention.
- **Periodic agent heartbeat or patrol** (`automation.triggers.heartbeat`): Periodic agent heartbeat or patrol.
- **Start work when another agent changes state** (`automation.triggers.agent-event`): Start work when another agent changes state.

### Workflow execution

- **Ordered multi-step workflows** (`automation.engine.sequential`): Ordered multi-step workflows.
- **Conditional branches or verdict routing** (`automation.engine.conditional`): Conditional branches or verdict routing.
- **Parallel branches with an explicit join** (`automation.engine.parallel`): Parallel branches with an explicit join.
- **Reusable nested workflow execution** (`automation.engine.nested`): Reusable nested workflow execution.
- **Bounded loops or retries with limits** (`automation.engine.loop`): Bounded loops or retries with limits.
- **Park a workflow at a question, approval or CI wait** (`automation.engine.wait`): Park a workflow at a question, approval or CI wait.
- **Workflows as YAML/TOML/code configuration** (`automation.engine.config`): Workflows as YAML/TOML/code configuration.
- **Visual workflow editor** (`automation.engine.visual`): Visual workflow editor.
- **Import/export reusable workflows** (`automation.engine.import-export`): Import/export reusable workflows.
- **Preview trigger matches or upcoming runs** (`automation.engine.preview`): Preview trigger matches or upcoming runs.
- **Pause or disable an automation** (`automation.engine.pause`): Pause or disable an automation.

References: [Cezar — docs/reference.md](https://github.com/open-mercato/cezar/blob/9cbdd8882b6be38936cb37e205d6fd26db2211fc/docs/reference.md), [Kandev — docs/workflow-tips.md](https://github.com/kdlbs/kandev/blob/a268e5c409049579576192814b347ffc61b2a4c9/docs/workflow-tips.md), [Paperclip — README.md](https://github.com/paperclipai/paperclip/blob/9574065a28a707c2d9108ef717f598f2d418385e/README.md), [Orchestrator.inc — backend/internal/service/automation/scheduler.go](https://github.com/OrchestratorInc/agent-orchestrator/blob/defedf5d65fff0c2306f7410835d36a4f0b5cb94/backend/internal/service/automation/scheduler.go)

## Durability, recovery & operational reliability

Audit each failure boundary separately; avoid blanket claims of durable execution.

### Durable state

- **Persist conversation/session identities** (`recovery.durability.sessions`): Persist conversation/session identities.
- **Persist pending tasks and assignments** (`recovery.durability.queue`): Persist pending tasks and assignments.
- **Persist inter-agent messages** (`recovery.durability.messages`): Persist inter-agent messages.
- **Persist workflow progress/checkpoints** (`recovery.durability.workflow`): Persist workflow progress/checkpoints.
- **Record durable completion or verification results** (`recovery.durability.outcomes`): Record durable completion or verification results.

### Failure handling

- **Reconnect the UI without losing running work** (`recovery.failure.reconnect`): Reconnect the UI without losing running work.
- **Recover work after daemon/service restart** (`recovery.failure.restart`): Recover work after daemon/service restart.
- **Detect an exited/dead worker** (`recovery.failure.dead-worker`): Detect that an expected agent process no longer exists.
- **Detect stalled or inactive work** (`recovery.failure.stalled-worker`): Detect lack of progress even when a process still exists.
- **Retry recoverable worker failures** (`recovery.failure.retry`): Retry recoverable worker failures.
- **Configurable retry limit** (`recovery.failure.bounded`): Stop retrying after an explicit attempt/time policy.
- **Retry backoff** (`recovery.failure.backoff`): Delay repeated retry attempts through an implemented backoff policy.
- **Deduplicate repeated dispatch or event delivery** (`recovery.failure.idempotent`): Deduplicate repeated dispatch or event delivery.
- **Expiring task claims or ownership fencing** (`recovery.failure.leases`): Expiring task claims or ownership fencing.
- **Escalate failures that need human intervention** (`recovery.failure.escalate`): Escalate failures that need human intervention.
- **Retain partial output or failed workspaces** (`recovery.failure.preserve`): Retain partial output or failed workspaces.

References: [Orchestrator.inc — docs/architecture.md](https://github.com/OrchestratorInc/agent-orchestrator/blob/defedf5d65fff0c2306f7410835d36a4f0b5cb94/docs/architecture.md), [Gas Town — README.md](https://github.com/gastownhall/gastown/blob/4b24a16e5195faa01ffc052db611a01530484854/README.md), [Cezar — docs/reference.md](https://github.com/open-mercato/cezar/blob/9cbdd8882b6be38936cb37e205d6fd26db2211fc/docs/reference.md), [Paperclip — README.md](https://github.com/paperclipai/paperclip/blob/9574065a28a707c2d9108ef717f598f2d418385e/README.md)

## Coding workspace & developer environment

Separate UI conveniences from capabilities that alter execution.

### Files, terminals & editor

- **Integrated file browser and file search** (`environment.editor.files`): Integrated file browser and file search.
- **Syntax-highlighted code viewing** (`environment.editor.code-viewer`): Display source code with syntax highlighting.
- **Image viewing** (`environment.editor.image-viewer`): Inspect image attachments or files in the workspace UI.
- **Edit files inside the tool** (`environment.editor.editor`): Edit files inside the tool.
- **Language-server assistance** (`environment.editor.lsp`): Language-server assistance.
- **Embedded editor/IDE integration** (`environment.editor.ide`): Embedded editor/IDE integration.
- **Integrated general-purpose terminal** (`environment.editor.terminal`): Integrated general-purpose terminal.
- **Switch to the agent's native terminal UI** (`environment.editor.native-tui`): Switch to the agent's native terminal UI.

### Run & preview

- **Start a development server per task** (`environment.preview.server`): Start a development server per task.
- **Assign/discover ports per worktree** (`environment.preview.ports`): Assign/discover ports per worktree.
- **Embedded browser or live task preview** (`environment.preview.browser`): Embedded browser or live task preview.
- **Preview a remotely running development environment** (`environment.preview.remote-browser`): Preview a remotely running development environment.
- **Capture or attach screenshots for review/context** (`environment.preview.screenshots`): Capture or attach screenshots for review/context.
- **Voice dictation for task input** (`environment.preview.voice`): Voice dictation for task input.
- **Spoken/voice conversation with the agent** (`environment.preview.conversation`): Spoken/voice conversation with the agent.

References: [1Code — README.md](https://github.com/21st-dev/1code/blob/9f1bc76fa4372c18c565b5a4f8daf38ae3595f0e/README.md), [Kandev — README.md](https://github.com/kdlbs/kandev/blob/a268e5c409049579576192814b347ffc61b2a4c9/README.md), [Paseo — README.md](https://github.com/getpaseo/paseo/blob/88b46c6781f5236dbc0fe4379c7f8d1b57bcd2c9/README.md), [dmux — README.md](https://github.com/standardagents/dmux/blob/8cb3d926631a9349ab67f7ece41d218427ac7e24/README.md), [Worktrunk — README.md](https://github.com/max-sixty/worktrunk/blob/8c43d4ecb54e591cc4e9368e745f878ba8764230/README.md)

## Instructions, memory, skills & reusable context

A repository instruction file is different from learned memory or cross-agent context transfer.

### Instructions & skills

- **Load repository instruction files** (`context.instructions.repository`): Load repository instruction files.
- **Project-specific instruction overrides** (`context.instructions.project`): Project-specific instruction overrides.
- **Role/agent-specific instruction profiles** (`context.instructions.role`): Role/agent-specific instruction profiles.
- **Reusable user-defined prompts or slash commands** (`context.instructions.prompts`): Reusable user-defined prompts or slash commands.
- **Install or attach reusable skills** (`context.instructions.skills`): Install or attach reusable skills.
- **Separate personal and project skill scopes** (`context.instructions.skill-scope`): Separate personal and project skill scopes.
- **Extract reusable skills from prior work** (`context.instructions.learn`): Extract reusable skills from prior work.
- **Inject task/role context at runtime** (`context.instructions.injection`): Inject task/role context at runtime.
- **File/folder mentions in a prompt** (`context.instructions.file-mentions`): Resolve an explicit file or folder reference into agent context.
- **Attach files or images as task context** (`context.instructions.attachments`): Supply user-selected attachments to the agent conversation; task artifact storage alone is insufficient.

### Context continuity

- **Persistent task/agent notes** (`context.memory.notes`): Persistent task/agent notes.
- **Shared project/team knowledge or memory** (`context.memory.knowledge`): Shared project/team knowledge or memory.
- **Structured handoff summaries** (`context.memory.handoff`): Structured handoff summaries.
- **Retrieve context from earlier sessions** (`context.memory.retrieve`): Retrieve context from earlier sessions.
- **Inspect what context/instructions an agent receives** (`context.memory.inspect`): Inspect what context/instructions an agent receives.
- **Manage context compaction or summary resets** (`context.memory.compact`): Manage context compaction or summary resets.
- **Preserve parent/child task or goal lineage** (`context.memory.lineage`): Preserve parent/child task or goal lineage.

References: [oh-my-claudecode — README.md](https://github.com/Yeachan-Heo/oh-my-claudecode/blob/a18ef4e947ab7c676b0fd06be324389ed5bf0f26/README.md), [Agent Deck — README.md](https://github.com/asheshgoplani/agent-deck/blob/f7017710f879f2a232c1616ff43dded8247573e1/README.md), [Kandev — docs/features.md](https://github.com/kdlbs/kandev/blob/a268e5c409049579576192814b347ffc61b2a4c9/docs/features.md), [Paperclip — README.md](https://github.com/paperclipai/paperclip/blob/9574065a28a707c2d9108ef717f598f2d418385e/README.md), [Paseo — docs/plugins.md](https://github.com/getpaseo/paseo/blob/88b46c6781f5236dbc0fe4379c7f8d1b57bcd2c9/docs/plugins.md)

## Observability, usage & budgets

Measured cost, quota warnings, and enforced spending limits must not be conflated.

### Activity & diagnostics

- **Live running/waiting/error status** (`operations.visibility.status`): Live running/waiting/error status.
- **Stream agent messages and tool activity** (`operations.visibility.activity`): Stream agent messages and tool activity.
- **Inspect raw or normalized transcripts** (`operations.visibility.transcript`): Inspect raw or normalized transcripts.
- **Task/run history and event timeline** (`operations.visibility.timeline`): Task/run history and event timeline.
- **Inspect worker trees and task lineage** (`operations.visibility.lineage`): Inspect worker trees and task lineage.
- **Host CPU, memory or resource metrics** (`operations.visibility.host`): Host CPU, memory or resource metrics.
- **Connection and execution-host health** (`operations.visibility.health`): Connection and execution-host health.
- **Export structured execution traces/OTLP** (`operations.visibility.traces`): Export structured execution traces/OTLP.

### Usage accounting

- **Report token usage** (`operations.usage.tokens`): Report token usage.
- **Report monetary usage/cost** (`operations.usage.cost`): Report monetary usage/cost.
- **Attribute usage to an agent or model** (`operations.usage.per-agent`): Attribute usage to an agent or model.
- **Attribute usage to a task or run** (`operations.usage.per-task`): Attribute usage to a task or run.
- **Aggregate usage by project or organization** (`operations.usage.per-project`): Aggregate usage by project or organization.
- **Context-window utilization** (`operations.usage.context`): Context-window utilization.
- **Provider usage-limit/quota visibility** (`operations.usage.limits`): Provider usage-limit/quota visibility.

### Budget control

- **Budget threshold warnings** (`operations.budgets.warnings`): Budget threshold warnings.
- **Stop or pause work on budget exhaustion** (`operations.budgets.hard-stop`): Evidence must specify recorded versus in-flight spend and enforcement delay.
- **Agent/task/project budget scopes** (`operations.budgets.scope`): Agent/task/project budget scopes.
- **Parent/child shared budget accounting** (`operations.budgets.shared`): Parent/child shared budget accounting.

References: [Agent Deck — README.md](https://github.com/asheshgoplani/agent-deck/blob/f7017710f879f2a232c1616ff43dded8247573e1/README.md), [Paperclip — README.md](https://github.com/paperclipai/paperclip/blob/9574065a28a707c2d9108ef717f598f2d418385e/README.md), [Paperclip — doc/agent-observability.md](https://github.com/paperclipai/paperclip/blob/9574065a28a707c2d9108ef717f598f2d418385e/doc/agent-observability.md), [Cezar — README.md](https://github.com/open-mercato/cezar/blob/9cbdd8882b6be38936cb37e205d6fd26db2211fc/README.md), [Kandev — docs/features.md](https://github.com/kdlbs/kandev/blob/a268e5c409049579576192814b347ffc61b2a4c9/docs/features.md)

## APIs, integrations & extensibility

Use adapter-specific integration values under these leaves; do not multiply every action by every vendor name.

### Control surfaces

- **HTTP API for task/session control** (`extension.api.http`): HTTP API for task/session control.
- **Streaming events through SSE** (`extension.api.sse`): Streaming events through SSE.
- **WebSocket agent/terminal control** (`extension.api.websocket`): WebSocket agent/terminal control.
- **Programmatic SDK/client library** (`extension.api.sdk`): Programmatic SDK/client library.
- **Machine-readable CLI or JSON output** (`extension.api.cli`): Machine-readable CLI or JSON output.
- **Attach external MCP tools to an agent** (`extension.api.mcp-client`): Attach external MCP tools to an agent.
- **Expose orchestration actions as MCP tools** (`extension.api.mcp-server`): Expose orchestration actions as MCP tools.
- **Scope MCP tool packages or capabilities** (`extension.api.mcp-scope`): Scope MCP tool packages or capabilities.

### Connected systems

- **Import and act on external tracker issues** (`extension.integration.tracker`): Import and act on external tracker issues.
- **Git hosting/PR provider integration** (`extension.integration.forge`): Git hosting/PR provider integration.
- **Chat platform command/control bridge** (`extension.integration.chat`): Chat platform command/control bridge.
- **External agents can control the tool** (`extension.integration.external-agent`): External agents can control the tool.

### Customization

- **Install or manage extension plugins** (`extension.plugins.plugins`): Install or manage extension plugins.
- **Add a new agent/provider adapter** (`extension.plugins.provider`): Add a new agent/provider adapter.
- **Extend panels, navigation, composer or task UI** (`extension.plugins.ui`): Extend panels, navigation, composer or task UI.
- **Lifecycle hooks or scripts** (`extension.plugins.hooks`): Lifecycle hooks or scripts.
- **Custom notification callbacks** (`extension.plugins.notification`): Custom notification callbacks.
- **Export/import reusable configuration profiles** (`extension.plugins.profiles`): Export/import reusable configuration profiles.

References: [AgentAPI — openapi.json](https://github.com/coder/agentapi/blob/7c468d5b25ec9d3d76c41313cf4e08904ff5968d/openapi.json), [Kandev — docs/public/builtin-mcp-packages.md](https://github.com/kdlbs/kandev/blob/a268e5c409049579576192814b347ffc61b2a4c9/docs/public/builtin-mcp-packages.md), [Paseo — docs/plugins.md](https://github.com/getpaseo/paseo/blob/88b46c6781f5236dbc0fe4379c7f8d1b57bcd2c9/docs/plugins.md), [T3 Code — docs/user/outside-agents.md](https://github.com/pingdotgg/t3code/blob/8cbc95923a7168b3ee85c9dbeb224f57ca48f820/docs/user/outside-agents.md), [hcom — README.md](https://github.com/aannoo/hcom/blob/de33e31a0cdbba4c5863f7cc050d8b79aa50bcdf/README.md)

## Team access, credentials & data administration

These capabilities need source inspection at their actual enforcement boundary, not a security label.

### Access & collaboration

- **Multiple human users** (`administration.access.users`): A deployment represents more than one human principal.
- **Invite human collaborators** (`administration.access.invitations`): Invite another person through a managed access flow.
- **Role-based access control** (`administration.access.roles`): Assign human/team permissions through role definitions.
- **Granular capability-based access control** (`administration.access.capabilities`): Authorize individual semantic operations independently of a broad role label.
- **Separate agent/service credentials** (`administration.access.agent-auth`): Separate agent/service credentials.
- **Pair and revoke external devices** (`administration.access.pairing`): Pair and revoke external devices.
- **Organization/workspace access boundaries** (`administration.access.orgs`): Organization/workspace access boundaries.
- **Attribute actions to a human or agent** (`administration.access.attribution`): Attribute actions to a human or agent.

### Credentials & execution policy

- **Named reusable secrets** (`administration.credentials.secrets`): Named reusable secrets.
- **OS keychain-backed credential storage** (`administration.credentials.keychain`): OS keychain-backed credential storage.
- **Encrypted credential storage at rest** (`administration.credentials.encrypted`): Encrypted credential storage at rest.
- **Restrict which runs/steps receive a secret** (`administration.credentials.scoped-injection`): Restrict which runs/steps receive a secret.
- **Redact secrets from logs or shared output** (`administration.credentials.redact`): Redact secrets from logs or shared output.
- **Allowed-host restrictions** (`administration.credentials.hosts`): Validate incoming HTTP host names against a configured allowlist.
- **Allowed-origin/CORS restrictions** (`administration.credentials.origins`): Restrict browser origins separately from HTTP host validation.
- **Approve exact versions of repository scripts** (`administration.credentials.script-trust`): Approve exact versions of repository scripts.
- **Enforce command/tool execution policies** (`administration.credentials.execution`): Enforce command/tool execution policies.

### Data management & portability

- **Durable audit/activity history** (`administration.data.audit`): Durable audit/activity history.
- **Share task conversation snapshots** (`administration.data.snapshots`): Publish a task/conversation snapshot with an inspectable disclosure boundary.
- **Revoke published snapshots** (`administration.data.revoke-share`): Withdraw access to an existing published share.
- **Preview/redact a shared snapshot** (`administration.data.redacted-share`): Preview or sanitize the exact content being shared.
- **Export/import project or organization data** (`administration.data.export`): Export/import project or organization data.
- **Configurable artifact/storage backend** (`administration.data.storage`): Configurable artifact/storage backend.
- **Telemetry opt-out controls** (`administration.data.telemetry`): Telemetry opt-out controls.

References: [Paperclip — README.md](https://github.com/paperclipai/paperclip/blob/9574065a28a707c2d9108ef717f598f2d418385e/README.md), [Paperclip — doc/agent-interaction-permissions.md](https://github.com/paperclipai/paperclip/blob/9574065a28a707c2d9108ef717f598f2d418385e/doc/agent-interaction-permissions.md), [Paseo — docs/permissions.md](https://github.com/getpaseo/paseo/blob/88b46c6781f5236dbc0fe4379c7f8d1b57bcd2c9/docs/permissions.md), [Emdash — README.md](https://github.com/generalaction/emdash/blob/ccc6cce4a41627deb6888db6763f3de5ff0e4e08/README.md), [AgentAPI — README.md](https://github.com/coder/agentapi/blob/7c468d5b25ec9d3d76c41313cf4e08904ff5968d/README.md), [Cezar — docs/reference.md](https://github.com/open-mercato/cezar/blob/9cbdd8882b6be38936cb37e205d6fd26db2211fc/docs/reference.md)

// Stable capability vocabulary. Support is recorded separately in catalog capability facts.
export const FEATURE_GROUPS = [
  {
    "id": "agents",
    "label": "Agents, models & accounts",
    "rationale": "Decide which agent runs a task, which model it uses and how it signs in.",
    "children": [
      {
        "id": "agents.integration",
        "label": "Harness integration",
        "children": [
          {
            "id": "agents.integration.cli",
            "label": "Launch an installed agent CLI",
            "description": "Run a coding agent you already use from the same workspace as your other tasks. The agent’s command-line program must be installed."
          },
          {
            "id": "agents.integration.custom",
            "label": "Bring your own CLI command",
            "description": "Register your own launch command. This is useful for a custom agent, a wrapper script or an unusual installation path."
          },
          {
            "id": "agents.integration.attach",
            "label": "Adopt an existing agent session",
            "description": "Discovers or attaches to a conversation/session created outside the tool."
          },
          {
            "id": "agents.integration.acp",
            "label": "ACP integration",
            "description": "Use Agent Client Protocol (ACP) to connect compatible coding agents to one interface. Check whether each agent needs a separate adapter."
          },
          {
            "id": "agents.integration.appserver",
            "label": "Codex app-server integration",
            "description": "Control Codex conversations through its app-server protocol so a workspace can manage individual threads and turns."
          },
          {
            "id": "agents.integration.sdk",
            "label": "Claude Agent SDK integration",
            "description": "Start and control a Claude Code session through the Claude Agent SDK. This lets a tool pass in project context and runtime settings."
          }
        ]
      },
      {
        "id": "agents.selection",
        "label": "Selection & routing",
        "children": [
          {
            "id": "agents.selection.mixed",
            "label": "Different harnesses in one team",
            "description": "Put different coding agents on the same job. For example, have one agent implement a change and another check it."
          },
          {
            "id": "agents.selection.models",
            "label": "Choose a model per agent",
            "description": "Choose a different model for each worker. You might use a faster model for routine edits and a stronger one for review."
          },
          {
            "id": "agents.selection.stages",
            "label": "Different agents or models per workflow step",
            "description": "Assign a model or agent to a specific step so planning, coding and testing can use different strengths."
          },
          {
            "id": "agents.selection.live-model",
            "label": "Change model in an existing conversation",
            "description": "Model changes preserve a supported ongoing conversation rather than starting an unrelated session."
          },
          {
            "id": "agents.selection.live-harness",
            "label": "Change harness with a handoff",
            "description": "Transfer ongoing work to a different coding agent; record what context survives."
          },
          {
            "id": "agents.selection.fallback",
            "label": "Automatic agent/provider fallback",
            "description": "A failed or unavailable provider can be replaced by a configured alternative without manual relaunch."
          },
          {
            "id": "agents.selection.utility",
            "label": "Separate utility-agent profiles",
            "description": "Naming, summaries, or other one-shot helpers can use a different configured agent/profile."
          }
        ]
      },
      {
        "id": "agents.accounts",
        "label": "Accounts & authentication",
        "children": [
          {
            "id": "agents.accounts.existing-login",
            "label": "Reuse an installed CLI login",
            "description": "Start with the account already signed in to your local agent CLI, avoiding a second sign-in for supported sessions."
          },
          {
            "id": "agents.accounts.multiple",
            "label": "Multiple accounts per provider",
            "description": "Configure more than one identity for the same coding-agent product."
          },
          {
            "id": "agents.accounts.per-task",
            "label": "Choose account per task or agent",
            "description": "Choose which account runs a job so personal work and team work can use separate subscriptions."
          },
          {
            "id": "agents.accounts.switch",
            "label": "Switch account and retain conversation",
            "description": "A supported account-switch path preserves the session's work/conversation context."
          },
          {
            "id": "agents.accounts.quota",
            "label": "Inspect provider account quota",
            "description": "Shows account/provider usage-limit information, distinct from measured task cost."
          }
        ]
      }
    ]
  },
  {
    "id": "sessions",
    "label": "Sessions & conversations",
    "rationale": "Leave a task running, resume a conversation or try a different path from one message.",
    "children": [
      {
        "id": "sessions.lifecycle",
        "label": "Session control",
        "children": [
          {
            "id": "sessions.lifecycle.parallel",
            "label": "Run several sessions concurrently",
            "description": "Run several sessions concurrently."
          },
          {
            "id": "sessions.lifecycle.background",
            "label": "Run sessions in the background",
            "description": "Session execution continues while it is not the active view; this does not imply survival when the execution host sleeps."
          },
          {
            "id": "sessions.lifecycle.attach",
            "label": "Attach/detach an interactive terminal",
            "description": "Join a running terminal to inspect progress, then leave while the agent continues working."
          },
          {
            "id": "sessions.lifecycle.interrupt",
            "label": "Interrupt the current turn",
            "description": "Stop the current response when the agent goes off track. You can redirect the conversation without starting over."
          },
          {
            "id": "sessions.lifecycle.stop",
            "label": "Stop an agent process",
            "description": "End the underlying agent process to free resources. Check what happens to the working files before you stop it."
          },
          {
            "id": "sessions.lifecycle.restart",
            "label": "Restart an agent process",
            "description": "Relaunch a stopped worker. Check whether the project files, conversation or both survive the restart."
          },
          {
            "id": "sessions.lifecycle.resume",
            "label": "Resume a saved agent conversation",
            "description": "Reopen an earlier agent conversation and continue with its saved history after closing the workspace."
          },
          {
            "id": "sessions.lifecycle.archive",
            "label": "Archive and restore sessions",
            "description": "Hide historical sessions without deleting their stored history."
          }
        ]
      },
      {
        "id": "sessions.conversation",
        "label": "Conversation interaction",
        "children": [
          {
            "id": "sessions.conversation.queue",
            "label": "Queue a prompt for the next turn",
            "description": "Deliver a queued user prompt after current agent activity completes."
          },
          {
            "id": "sessions.conversation.steer",
            "label": "Send input during an active turn",
            "description": "Steer or insert input mid-turn through a supported provider path."
          },
          {
            "id": "sessions.conversation.copy",
            "label": "Branch a saved conversation",
            "description": "Start a separate conversation with the history of a saved session. The original conversation stays available."
          },
          {
            "id": "sessions.conversation.fork",
            "label": "Fork a conversation from a message",
            "description": "Try a second approach from an earlier message while keeping the original conversation available."
          },
          {
            "id": "sessions.conversation.rollback",
            "label": "Roll conversation back to a prior turn",
            "description": "Return to a point before a misleading prompt. Check the files separately because the conversation and the Git history can change independently."
          },
          {
            "id": "sessions.conversation.search",
            "label": "Search historical conversations",
            "description": "Search message contents across stored sessions, not just session names."
          },
          {
            "id": "sessions.conversation.export",
            "label": "Export a conversation",
            "description": "Export human/agent messages to a portable artifact."
          },
          {
            "id": "sessions.conversation.rename",
            "label": "Rename a session",
            "description": "Set an operator-controlled session title."
          },
          {
            "id": "sessions.conversation.groups",
            "label": "Organize sessions into groups",
            "description": "Keep related sessions together so you can find the agents working on a particular project."
          },
          {
            "id": "sessions.conversation.auto-title",
            "label": "Generate session titles from agent work",
            "description": "Automatically derive session/pane names from work context, separately from manual renaming."
          }
        ]
      }
    ]
  },
  {
    "id": "tasks",
    "label": "Task organization, planning & dispatch",
    "rationale": "Track work on a board, split a goal into steps and decide who takes the next task.",
    "children": [
      {
        "id": "tasks.organization",
        "label": "Task organization",
        "children": [
          {
            "id": "tasks.organization.queue",
            "label": "Central task queue",
            "description": "Pending work is represented independently of open terminal panes."
          },
          {
            "id": "tasks.organization.board",
            "label": "Kanban task board",
            "description": "See tasks in columns such as In progress and Ready for review. A board helps you spot stalled work across many agents."
          },
          {
            "id": "tasks.organization.columns",
            "label": "Configurable workflow columns or stages",
            "description": "Configurable workflow columns or stages."
          },
          {
            "id": "tasks.organization.labels",
            "label": "Reusable task labels or tags",
            "description": "Apply reusable labels that are searchable/filterable."
          },
          {
            "id": "tasks.organization.priorities",
            "label": "Explicit task priority",
            "description": "Represent task priority independently of visual ordering."
          },
          {
            "id": "tasks.organization.subtasks",
            "label": "Parent/child tasks",
            "description": "Break a large goal into smaller linked tasks so you can trace each piece back to the original request."
          },
          {
            "id": "tasks.organization.dependencies",
            "label": "Explicit task dependencies",
            "description": "Record which task needs to finish first. For example, mark the UI as dependent on the API change."
          },
          {
            "id": "tasks.organization.blocking",
            "label": "Enforce dependency blocking",
            "description": "Keep a worker from starting a task until its prerequisites finish, such as waiting for a database migration before testing."
          },
          {
            "id": "tasks.organization.multirepo",
            "label": "One task spanning multiple repositories",
            "description": "A single task tracks more than one repository rather than merely listing multiple projects."
          },
          {
            "id": "tasks.organization.multibranch",
            "label": "Multiple branches or PRs for one task",
            "description": "Multiple branches or PRs for one task."
          },
          {
            "id": "tasks.organization.artifacts",
            "label": "Task documents and attachments",
            "description": "Store plans, specs, artifacts, files, or results against the task."
          }
        ]
      },
      {
        "id": "tasks.planning",
        "label": "Planning & assignment",
        "children": [
          {
            "id": "tasks.planning.clarify",
            "label": "Requirements clarification before execution",
            "description": "Requirements clarification before execution."
          },
          {
            "id": "tasks.planning.plan",
            "label": "Structured editable execution plan",
            "description": "An inspectable plan exists before implementation; a chat message alone is insufficient unless it is the actual plan artifact."
          },
          {
            "id": "tasks.planning.decompose",
            "label": "Agent-generated task decomposition",
            "description": "A lead splits a goal into explicit pieces of work."
          },
          {
            "id": "tasks.planning.delegate",
            "label": "Automatic worker dispatch",
            "description": "Give a lead agent a goal and let it assign concrete tasks to other workers. This saves you from opening sessions and relaying prompts by hand."
          },
          {
            "id": "tasks.planning.roles",
            "label": "Named specialist roles",
            "description": "Workers can have distinct configured responsibilities or instructions."
          },
          {
            "id": "tasks.planning.claim",
            "label": "Worker task claiming or assignment",
            "description": "Give one worker ownership of a queued task so the team can see who is responsible for it."
          },
          {
            "id": "tasks.planning.capacity",
            "label": "Global or per-team concurrency limits",
            "description": "Limit simultaneous jobs across a team or workspace to avoid overwhelming your machine or your agent quota."
          },
          {
            "id": "tasks.planning.child-cap",
            "label": "Parent-specific child-worker limits",
            "description": "Limit how many workers a single parent task can start, leaving room for other work."
          },
          {
            "id": "tasks.planning.compare-runs",
            "label": "Run competing attempts and choose an outcome",
            "description": "Fan the same task out to multiple agents, then compare their results."
          },
          {
            "id": "tasks.planning.refine",
            "label": "Agent-assisted prompt improvement",
            "description": "Use a configured helper to rewrite or improve a task brief before dispatch."
          }
        ]
      }
    ]
  },
  {
    "id": "coordination",
    "label": "Agent communication & collaboration",
    "rationale": "Let workers exchange information and coordinate changes without copying prompts between sessions.",
    "children": [
      {
        "id": "coordination.messages",
        "label": "Agent-to-agent messaging",
        "children": [
          {
            "id": "coordination.messages.direct",
            "label": "Direct message to a named agent",
            "description": "Send a question or update to a specific agent. A frontend worker could ask the API worker for the new response format."
          },
          {
            "id": "coordination.messages.broadcast",
            "label": "Broadcast to several agents",
            "description": "Tell several workers about the same change at once, such as a renamed interface or a new test command."
          },
          {
            "id": "coordination.messages.mailbox",
            "label": "Durable agent mailbox",
            "description": "Leave messages for a worker even when it is offline. This inbox is for agents to exchange work with each other."
          },
          {
            "id": "coordination.messages.midturn",
            "label": "Deliver messages during active work",
            "description": "Agent-visible delivery can happen between tool calls or through provider-supported steering."
          },
          {
            "id": "coordination.messages.wake",
            "label": "Wake an idle agent with a message",
            "description": "Wake an idle agent with a message."
          },
          {
            "id": "coordination.messages.request-reply",
            "label": "Request/reply or result-return messaging",
            "description": "Connect an agent’s reply to the request that prompted it so several conversations can run at once."
          },
          {
            "id": "coordination.messages.cross-provider",
            "label": "Message agents using different harnesses",
            "description": "Message agents using different harnesses."
          },
          {
            "id": "coordination.messages.cross-machine",
            "label": "Message agents on different execution hosts",
            "description": "Let agents on different machines exchange messages, such as a local coding session and a remote test worker."
          }
        ]
      },
      {
        "id": "coordination.coordination",
        "label": "Shared work coordination",
        "children": [
          {
            "id": "coordination.coordination.handoff",
            "label": "Structured work handoff",
            "description": "Transfers a briefing, summary, evidence, or continuation context to another agent."
          },
          {
            "id": "coordination.coordination.completion",
            "label": "Worker reports back to a parent",
            "description": "Return a result to the agent that assigned the task so it can decide what to do next."
          },
          {
            "id": "coordination.coordination.file-collision",
            "label": "Detect conflicting file activity",
            "description": "Detects overlapping edits or declared file ownership across agents."
          },
          {
            "id": "coordination.coordination.locks",
            "label": "Claim or reserve work/resources",
            "description": "Reserve a task or shared resource for one worker to reduce duplicate work and conflicting edits."
          },
          {
            "id": "coordination.coordination.subscribe",
            "label": "Subscribe to another agent's events",
            "description": "Watch events from another worker, such as a status change, so the next step can react without repeated polling."
          },
          {
            "id": "coordination.coordination.inspect",
            "label": "Inspect another agent's transcript or activity",
            "description": "Inspect another agent's transcript or activity."
          }
        ]
      }
    ]
  },
  {
    "id": "workspaces",
    "label": "Execution, isolation & workspace provisioning",
    "rationale": "Give each task its own files. If you also need a separate runtime, look for a container or a remote host.",
    "children": [
      {
        "id": "workspaces.runtime",
        "label": "Runtime boundary",
        "children": [
          {
            "id": "workspaces.runtime.host",
            "label": "Local host-process execution",
            "description": "Local host-process execution."
          },
          {
            "id": "workspaces.runtime.worktree",
            "label": "Separate Git worktree per task",
            "description": "Give each task a separate checkout of the same Git repository. Two agents can edit files in parallel without overwriting each other’s working copy."
          },
          {
            "id": "workspaces.runtime.container",
            "label": "Container-backed agent execution",
            "description": "Run a worker and its dependencies in a container. This helps when two tasks need incompatible versions of the same software."
          },
          {
            "id": "workspaces.runtime.remote-host",
            "label": "Agent execution on a user-managed remote host",
            "description": "Run the agent on a machine you manage, such as a development server with more memory or a prebuilt environment."
          },
          {
            "id": "workspaces.runtime.cloud-sandbox",
            "label": "Agent execution in a remote cloud sandbox",
            "description": "Provision a remote environment for agent work without setting up a development server yourself. Check the provider and account requirements."
          },
          {
            "id": "workspaces.runtime.kubernetes",
            "label": "Kubernetes task execution",
            "description": "Start task sessions in Kubernetes pods so a team can use an existing cluster for worker capacity."
          }
        ]
      },
      {
        "id": "workspaces.provisioning",
        "label": "Workspace setup & efficiency",
        "children": [
          {
            "id": "workspaces.provisioning.auto",
            "label": "Automatically provision task workspaces",
            "description": "Create a branch and working folder as part of launching a task. This removes repetitive setup when you start several jobs."
          },
          {
            "id": "workspaces.provisioning.existing",
            "label": "Reuse an existing worktree or checkout",
            "description": "Reuse an existing worktree or checkout."
          },
          {
            "id": "workspaces.provisioning.custom-base",
            "label": "Choose the initial base branch or ref",
            "description": "Choose the initial base branch or ref."
          },
          {
            "id": "workspaces.provisioning.path-template",
            "label": "Configure worktree paths and naming",
            "description": "Set a naming rule for new working folders so you can find the right task in a terminal or editor."
          },
          {
            "id": "workspaces.provisioning.sparse",
            "label": "Sparse checkout for selected repository paths",
            "description": "Check out only the directories a task needs. This can reduce the time and space needed for a large repository."
          },
          {
            "id": "workspaces.provisioning.ignored",
            "label": "Selectively copy ignored/untracked setup files",
            "description": "Bring selected local files into a new workspace even when Git ignores them. Choose carefully if those files include credentials."
          },
          {
            "id": "workspaces.provisioning.cache-copy",
            "label": "Reuse dependency/build caches",
            "description": "Copy or share ignored caches when creating a workspace."
          },
          {
            "id": "workspaces.provisioning.cache-cow",
            "label": "Copy-on-write cache reuse",
            "description": "Reuse large caches in a new checkout with copy-on-write. Compatible filesystems share unchanged data until a worker modifies it."
          },
          {
            "id": "workspaces.provisioning.setup",
            "label": "Run workspace setup commands or hooks",
            "description": "Run setup steps such as installing dependencies each time a task workspace is created."
          },
          {
            "id": "workspaces.provisioning.teardown",
            "label": "Run workspace cleanup commands or hooks",
            "description": "Run cleanup scripts when a workspace is removed, for example to stop its development server."
          },
          {
            "id": "workspaces.provisioning.profiles",
            "label": "Saved executor profiles",
            "description": "Save runtime, environment, setup, and credential settings for reuse."
          },
          {
            "id": "workspaces.provisioning.env",
            "label": "Per-workspace environment configuration",
            "description": "Per-workspace environment configuration."
          }
        ]
      },
      {
        "id": "workspaces.cleanup",
        "label": "Workspace lifecycle",
        "children": [
          {
            "id": "workspaces.cleanup.orphan",
            "label": "Detect orphaned workspaces",
            "description": "Detect orphaned workspaces."
          },
          {
            "id": "workspaces.cleanup.cleanup",
            "label": "Clean up workspace after completion",
            "description": "Remove a finished task’s working folder so old checkouts do not accumulate. Some tools let you keep its branch for later."
          },
          {
            "id": "workspaces.cleanup.preserve",
            "label": "Preserve failed work for inspection",
            "description": "Preserve failed work for inspection."
          },
          {
            "id": "workspaces.cleanup.bare",
            "label": "Support bare-repository worktree layouts",
            "description": "Keep the central Git repository without a working copy and create separate working folders for each task."
          }
        ]
      }
    ]
  },
  {
    "id": "remote",
    "label": "Remote operation & multiple devices",
    "rationale": "Connect to a running agent on another machine and check what you can do from a second device.",
    "children": [
      {
        "id": "remote.connectivity",
        "label": "Connectivity",
        "children": [
          {
            "id": "remote.connectivity.ssh",
            "label": "Connect through SSH",
            "description": "Connect to a development machine over SSH to manage work from your laptop. Check which commands the tool supports remotely."
          },
          {
            "id": "remote.connectivity.ssh-agent",
            "label": "SSH agent or certificate authentication",
            "description": "SSH agent or certificate authentication."
          },
          {
            "id": "remote.connectivity.sftp",
            "label": "Browse or transfer remote files with SFTP",
            "description": "Browse or transfer remote files with SFTP."
          },
          {
            "id": "remote.connectivity.mosh",
            "label": "Reattach through mosh",
            "description": "A supported mosh path, not merely generic SSH instructions."
          },
          {
            "id": "remote.connectivity.daemon",
            "label": "Connect to an existing remote daemon",
            "description": "Connect a client to an agent service already running on another machine so you can check progress from elsewhere."
          },
          {
            "id": "remote.connectivity.lan",
            "label": "Pair clients over LAN or private networking",
            "description": "Pair clients over LAN or private networking."
          },
          {
            "id": "remote.connectivity.relay",
            "label": "Relay-based remote connectivity",
            "description": "Send updates between devices through a relay service when a direct connection would be inconvenient."
          },
          {
            "id": "remote.connectivity.tunnel",
            "label": "Supported secure-tunnel or VPN setup",
            "description": "Documentation/configuration supports the path; it is not a built-in VPN claim."
          },
          {
            "id": "remote.connectivity.hosts",
            "label": "Manage multiple execution hosts in one interface",
            "description": "See sessions from several machines in one place and identify which machine runs each agent."
          },
          {
            "id": "remote.connectivity.host-routing",
            "label": "Route new work across execution hosts",
            "description": "Route new work across execution hosts."
          }
        ]
      },
      {
        "id": "remote.actions",
        "label": "Cross-device actions",
        "children": [
          {
            "id": "remote.actions.start",
            "label": "Start a task from another device",
            "description": "Start a task from another device."
          },
          {
            "id": "remote.actions.reply",
            "label": "Reply to a waiting agent from another device",
            "description": "Answer a waiting agent from a second device so a job can continue while you are away from the original terminal."
          },
          {
            "id": "remote.actions.approve",
            "label": "Approve a permission request remotely",
            "description": "Approve a permission request remotely."
          },
          {
            "id": "remote.actions.review",
            "label": "Inspect code or review output remotely",
            "description": "Inspect code or review output remotely."
          },
          {
            "id": "remote.actions.terminal",
            "label": "Open or attach to an agent terminal remotely",
            "description": "Connect to an agent’s terminal from another machine to read its output and send input."
          },
          {
            "id": "remote.actions.handoff",
            "label": "Continue the same task across devices",
            "description": "Continue the same task across devices."
          },
          {
            "id": "remote.actions.sleep",
            "label": "Work continues when the operator's laptop sleeps",
            "description": "The actual execution host remains available; no claim that a sleeping execution host runs tasks."
          }
        ]
      }
    ]
  },
  {
    "id": "human",
    "label": "Human input, approvals & control",
    "rationale": "Choose when an agent must pause for a decision, from a single command to a final review.",
    "children": [
      {
        "id": "human.input",
        "label": "Questions & interactive input",
        "children": [
          {
            "id": "human.input.questions",
            "label": "Structured agent questions",
            "description": "Have the agent pause with a specific question and capture your answer as a workflow input."
          },
          {
            "id": "human.input.reply",
            "label": "Answer a waiting agent inside the tool",
            "description": "Reply to a waiting agent from the coordination interface without locating its terminal."
          },
          {
            "id": "human.input.choices",
            "label": "Selectable agent questions",
            "description": "Choose from the options an agent offers, such as two implementation paths, without typing a full response."
          },
          {
            "id": "human.input.freeform",
            "label": "Free-text answers to structured questions",
            "description": "A structured request accepts a typed user answer rather than only predefined choices."
          },
          {
            "id": "human.input.late",
            "label": "Submit or recover a late answer",
            "description": "A supported outcome exists when a question's originating turn has moved on."
          }
        ]
      },
      {
        "id": "human.approval",
        "label": "Approval policies",
        "children": [
          {
            "id": "human.approval.tool",
            "label": "Approve individual tool/command actions",
            "description": "Decide whether an agent can take a particular action, such as running a command, while a task is in progress."
          },
          {
            "id": "human.approval.plan",
            "label": "Approve a plan before implementation",
            "description": "Approve a plan before implementation."
          },
          {
            "id": "human.approval.review",
            "label": "Require human review before task completion",
            "description": "Keep a task open until a person reviews its changes. Useful for work that needs a final sign-off."
          },
          {
            "id": "human.approval.merge",
            "label": "Require approval before integration or merge",
            "description": "Require approval before integration or merge."
          },
          {
            "id": "human.approval.scoped",
            "label": "Save scoped permission rules",
            "description": "Remember a narrowly scoped decision rather than allowing every future action."
          },
          {
            "id": "human.approval.hooks",
            "label": "Approve repository lifecycle scripts",
            "description": "Check a repository’s setup or cleanup script before allowing the workspace manager to run it."
          },
          {
            "id": "human.approval.bypass",
            "label": "Explicit unattended or auto-accept mode",
            "description": "Let selected actions run without stopping for confirmation. Review which permissions this grants before enabling it."
          },
          {
            "id": "human.approval.revoke",
            "label": "Revoke previously granted authority",
            "description": "Revoke previously granted authority."
          }
        ]
      }
    ]
  },
  {
    "id": "attention",
    "label": "Attention notifications & inbox",
    "rationale": "Choose what needs your attention, where the alert arrives and whether you can respond right there.",
    "children": [
      {
        "id": "attention.channels",
        "label": "Notification channels",
        "children": [
          {
            "id": "attention.channels.inbox",
            "label": "Actionable in-app attention inbox",
            "description": "Collect requests that need you in one place. After a meeting, you can work through waiting agents without reopening every session."
          },
          {
            "id": "attention.channels.inapp",
            "label": "In-app toast or banner alerts",
            "description": "See a banner or toast inside the app when another task needs your attention."
          },
          {
            "id": "attention.channels.os",
            "label": "OS/browser desktop notifications",
            "description": "Get an alert on your desktop when an agent needs help, even when you are working in another window."
          },
          {
            "id": "attention.channels.push",
            "label": "Mobile push notifications",
            "description": "Receive a phone notification when a task needs your attention. Check which events can trigger a push before relying on it."
          },
          {
            "id": "attention.channels.sound",
            "label": "Audible attention alerts",
            "description": "Hear an alert when a task needs input so you can keep your eyes on another window."
          },
          {
            "id": "attention.channels.terminal",
            "label": "Terminal attention bar or badge",
            "description": "Keep this separate from actively delivered external notifications."
          },
          {
            "id": "attention.channels.telegram",
            "label": "Telegram alerts",
            "description": "Receive agent updates through a Telegram bot in a chat you already check."
          },
          {
            "id": "attention.channels.slack",
            "label": "Slack alerts",
            "description": "Send selected updates to a Slack channel so teammates can notice an agent waiting for help."
          },
          {
            "id": "attention.channels.discord",
            "label": "Discord alerts",
            "description": "Send task notifications into a Discord channel where collaborators can see them."
          },
          {
            "id": "attention.channels.mattermost",
            "label": "Mattermost alerts",
            "description": "Mattermost alerts."
          },
          {
            "id": "attention.channels.webhook",
            "label": "Custom notification callbacks/webhooks",
            "description": "Deliver alert events to a URL you control so your team can connect its own notification service."
          }
        ]
      },
      {
        "id": "attention.triggers",
        "label": "What needs attention",
        "children": [
          {
            "id": "attention.triggers.input",
            "label": "Agent asks a question or waits for input",
            "description": "Find out when an agent pauses for a question so a task does not sit idle waiting for an answer."
          },
          {
            "id": "attention.triggers.approval",
            "label": "Permission or approval request",
            "description": "Get alerted when a worker needs permission for its next action. Check the channel to see how to respond."
          },
          {
            "id": "attention.triggers.failure",
            "label": "Agent/run failure needing intervention",
            "description": "Learn that a run failed and may need intervention while other jobs are still in progress."
          },
          {
            "id": "attention.triggers.limit",
            "label": "Provider usage limit or quota block",
            "description": "Recognize a provider quota problem so you can change plans or wait for the limit to reset."
          },
          {
            "id": "attention.triggers.review",
            "label": "Work ready for human review",
            "description": "Get an alert when a change is ready for your review so you can leave a long task running in the background."
          },
          {
            "id": "attention.triggers.feedback",
            "label": "New review feedback or requested changes",
            "description": "New review feedback or requested changes."
          },
          {
            "id": "attention.triggers.ci",
            "label": "Failing checks needing intervention",
            "description": "Failing checks needing intervention."
          },
          {
            "id": "attention.triggers.merge",
            "label": "Work ready to merge",
            "description": "Work ready to merge."
          },
          {
            "id": "attention.triggers.completion",
            "label": "Completion-only notifications",
            "description": "Useful, but does not satisfy the broad needs-attention requirement on its own."
          }
        ]
      },
      {
        "id": "attention.management",
        "label": "Inbox behavior",
        "children": [
          {
            "id": "attention.management.unread",
            "label": "Persistent read/unread history",
            "description": "Keep a record of past alerts and see which ones you have yet to open after time away."
          },
          {
            "id": "attention.management.aggregate",
            "label": "One inbox across projects or hosts",
            "description": "Gather waiting tasks from several projects or hosts in a single queue so you can triage them together."
          },
          {
            "id": "attention.management.jump",
            "label": "Notification opens the exact task or request",
            "description": "Open the exact task from an alert, even when several agents are waiting for your input."
          },
          {
            "id": "attention.management.reply",
            "label": "Reply or approve directly from the inbox",
            "description": "Handle a question or approval directly in your inbox without opening each task separately."
          },
          {
            "id": "attention.management.snooze",
            "label": "Snooze an attention item",
            "description": "Put a request aside until later so it comes back when you have time to respond."
          },
          {
            "id": "attention.management.dismiss",
            "label": "Dismiss or acknowledge an item",
            "description": "Clear an item you have already handled to keep the queue focused on outstanding decisions."
          },
          {
            "id": "attention.management.dedup",
            "label": "Suppress duplicate or replayed notifications",
            "description": "Avoid repeated alerts for the same request when clients reconnect or events arrive twice."
          },
          {
            "id": "attention.management.focus",
            "label": "Suppress alerts while viewing the affected task",
            "description": "Keep the tool quiet about the task you are already viewing while other tasks can still reach you."
          },
          {
            "id": "attention.management.routing",
            "label": "Route alerts by severity, recipient or channel",
            "description": "Choose where alerts should go based on rules such as which device is active or which event needs attention."
          }
        ]
      }
    ]
  },
  {
    "id": "git",
    "label": "Git, branches & change management",
    "rationale": "See how a tool creates branches, records changes and pushes work for others to review.",
    "children": [
      {
        "id": "git.branches",
        "label": "Branches & work context",
        "children": [
          {
            "id": "git.branches.create",
            "label": "Create and name a task branch",
            "description": "Start a task on its own named Git branch so you can track its changes separately."
          },
          {
            "id": "git.branches.base",
            "label": "Choose or change a comparison/base branch",
            "description": "Choose or change a comparison/base branch."
          },
          {
            "id": "git.branches.checkout-pr",
            "label": "Check out a pull/merge request",
            "description": "Open a proposed change in a local checkout by its request number so you can run tests or ask an agent to review it."
          },
          {
            "id": "git.branches.sync",
            "label": "Synchronize the task branch with its base",
            "description": "Bring recent changes from the base branch into the task before testing or merging it."
          },
          {
            "id": "git.branches.rebase",
            "label": "Rebase a task branch",
            "description": "Replay task commits on the latest base branch so you can review a linear sequence of changes."
          },
          {
            "id": "git.branches.multirepo",
            "label": "Track Git changes separately across task repositories",
            "description": "Track Git changes separately across task repositories."
          },
          {
            "id": "git.branches.multibranch",
            "label": "Track multiple task branches from one repository",
            "description": "Track multiple task branches from one repository."
          }
        ]
      },
      {
        "id": "git.changes",
        "label": "Working-copy changes",
        "children": [
          {
            "id": "git.changes.status",
            "label": "Show changed files and repository status",
            "description": "Scan which files an agent added, changed or deleted and see what is ready to commit."
          },
          {
            "id": "git.changes.diff",
            "label": "View a file or branch diff",
            "description": "Inspect which lines changed before committing an agent’s work or accepting a branch."
          },
          {
            "id": "git.changes.stage-all",
            "label": "Stage all workspace changes",
            "description": "Include the whole working tree in the next commit. Some tools do this automatically as part of committing an agent’s work."
          },
          {
            "id": "git.changes.stage",
            "label": "Stage selected files or changes",
            "description": "Choose which files or edits go into the next commit. This helps keep an unrelated agent change out of a focused fix."
          },
          {
            "id": "git.changes.stage-hunk",
            "label": "Stage individual diff hunks",
            "description": "Pick one block of changes within a file for the next commit while leaving other edits in that file unstaged."
          },
          {
            "id": "git.changes.commit",
            "label": "Create commits from the interface",
            "description": "Save the agent’s edits as a Git commit through the workspace or a workflow step."
          },
          {
            "id": "git.changes.push",
            "label": "Push task branches",
            "description": "Publish a task branch to a remote repository so teammates and automated checks can use it."
          },
          {
            "id": "git.changes.message",
            "label": "Generate commit messages from changes",
            "description": "Generate commit messages from changes."
          },
          {
            "id": "git.changes.checkpoint",
            "label": "Create recoverable code checkpoints",
            "description": "Create recoverable code checkpoints."
          },
          {
            "id": "git.changes.rollback",
            "label": "Restore files or Git state to a checkpoint",
            "description": "Distinct from conversation rollback, reverting a commit, or deleting a worktree."
          }
        ]
      }
    ]
  },
  {
    "id": "review",
    "label": "Review, testing & verification",
    "rationale": "Read a diff yourself, ask a second agent to review it or run checks before accepting changes.",
    "children": [
      {
        "id": "review.inspection",
        "label": "Human change inspection",
        "children": [
          {
            "id": "review.inspection.turn",
            "label": "Review changes by agent turn or checkpoint",
            "description": "Compare files with a snapshot taken before an agent started work so you can review its latest edits separately from earlier changes."
          },
          {
            "id": "review.inspection.side-by-side",
            "label": "Side-by-side diff view",
            "description": "Compare the old and new versions in adjacent panes. This makes a rewritten function easier to follow than a long list of removed and added lines."
          },
          {
            "id": "review.inspection.unified",
            "label": "Unified diff view",
            "description": "Read additions and deletions together in one pane when you want to scan a patch line by line."
          },
          {
            "id": "review.inspection.annotations",
            "label": "Inline review comments or annotations",
            "description": "Leave feedback beside the exact line that needs attention so the next revision is easier to explain and check."
          },
          {
            "id": "review.inspection.viewed",
            "label": "Mark files as reviewed/viewed",
            "description": "Mark files as reviewed/viewed."
          },
          {
            "id": "review.inspection.external-comments",
            "label": "Show external PR review feedback",
            "description": "See feedback from a pull request beside the task so you can address review comments in context."
          }
        ]
      },
      {
        "id": "review.agents",
        "label": "Agent review",
        "children": [
          {
            "id": "review.agents.reviewer",
            "label": "Launch a separate reviewer agent",
            "description": "Ask a separate agent to inspect a change so you have another assessment before reviewing it yourself."
          },
          {
            "id": "review.agents.independent",
            "label": "Reviewer isolated from implementer",
            "description": "Evidence must establish distinct reviewer context/workspace, not just a reviewer role label."
          },
          {
            "id": "review.agents.multi",
            "label": "Multiple reviewers or review council",
            "description": "Multiple reviewers or review council."
          },
          {
            "id": "review.agents.verdict",
            "label": "Structured review verdicts",
            "description": "Record the reviewer’s decision in a structured form that another step can use to accept the change or request edits."
          },
          {
            "id": "review.agents.iterate",
            "label": "Re-review after changes",
            "description": "Re-review after changes."
          }
        ]
      },
      {
        "id": "review.verification",
        "label": "Checks & repair",
        "children": [
          {
            "id": "review.verification.tests",
            "label": "Run configured test commands",
            "description": "Run configured test commands."
          },
          {
            "id": "review.verification.build",
            "label": "Build verification gate",
            "description": "Build verification gate."
          },
          {
            "id": "review.verification.lint",
            "label": "Lint verification gate",
            "description": "A configured linter result can decide workflow progress."
          },
          {
            "id": "review.verification.typecheck",
            "label": "Typecheck verification gate",
            "description": "A configured typecheck result can decide workflow progress."
          },
          {
            "id": "review.verification.custom",
            "label": "User-defined shell check gates",
            "description": "Run your project’s own test or lint commands as a check before moving forward."
          },
          {
            "id": "review.verification.ci",
            "label": "Inspect remote CI/check status",
            "description": "See whether the tests and automated checks on a pull request passed before deciding to merge."
          },
          {
            "id": "review.verification.retry",
            "label": "Feed check failures back to an agent",
            "description": "Feed check failures back to an agent."
          },
          {
            "id": "review.verification.loop",
            "label": "Bounded verify/fix loop",
            "description": "Bounded verify/fix loop."
          },
          {
            "id": "review.verification.acceptance",
            "label": "Explicit acceptance/completion criteria",
            "description": "Explicit acceptance/completion criteria."
          },
          {
            "id": "review.verification.evidence",
            "label": "Save verification evidence with a task",
            "description": "Save verification evidence with a task."
          }
        ]
      }
    ]
  },
  {
    "id": "delivery",
    "label": "Pull requests, merging & delivery",
    "rationale": "Move changes from a task branch into your project locally or through a pull request.",
    "children": [
      {
        "id": "delivery.requests",
        "label": "Pull/merge request lifecycle",
        "children": [
          {
            "id": "delivery.requests.create",
            "label": "Create a pull/merge request",
            "description": "Turn a task branch into a pull or merge request that teammates can review on the repository host."
          },
          {
            "id": "delivery.requests.metadata",
            "label": "Generate PR titles and descriptions",
            "description": "Generate PR titles and descriptions."
          },
          {
            "id": "delivery.requests.link",
            "label": "Associate a task with its PRs",
            "description": "Associate a task with its PRs."
          },
          {
            "id": "delivery.requests.update",
            "label": "Update an existing PR from ongoing work",
            "description": "Update an existing PR from ongoing work."
          },
          {
            "id": "delivery.requests.feedback",
            "label": "Route PR feedback back to the responsible agent",
            "description": "Route PR feedback back to the responsible agent."
          },
          {
            "id": "delivery.requests.stack",
            "label": "Work with stacked pull requests",
            "description": "Work with stacked pull requests."
          }
        ]
      },
      {
        "id": "delivery.integration",
        "label": "Integration workflow",
        "children": [
          {
            "id": "delivery.integration.local",
            "label": "Merge a task branch locally",
            "description": "Bring a finished task branch back into a local target branch without leaving the tool."
          },
          {
            "id": "delivery.integration.remote",
            "label": "Merge a remote pull/merge request",
            "description": "Merge a pull request through the repository host once the change is ready."
          },
          {
            "id": "delivery.integration.squash",
            "label": "Squash integration workflow",
            "description": "Combine a worker’s intermediate commits into one change to keep the target branch history concise."
          },
          {
            "id": "delivery.integration.queue",
            "label": "Serialized or batched merge queue",
            "description": "Line up completed tasks for integration so multiple workers do not all try to merge at once."
          },
          {
            "id": "delivery.integration.conflict",
            "label": "Detect and surface merge conflicts",
            "description": "Find out which changes conflict with another branch so you can resolve them before proceeding."
          },
          {
            "id": "delivery.integration.repair",
            "label": "Agent-assisted conflict repair",
            "description": "Agent-assisted conflict repair."
          },
          {
            "id": "delivery.integration.readiness",
            "label": "Enforce checks/review readiness before merging",
            "description": "Require selected checks or reviews to finish before changes enter the target branch."
          },
          {
            "id": "delivery.integration.cleanup",
            "label": "Remove task branches/worktrees after merge",
            "description": "Clean up a merged branch and its checkout as part of finishing the merge. Check whether the tool asks first or does this automatically."
          }
        ]
      }
    ]
  },
  {
    "id": "automation",
    "label": "Triggers, schedules & workflow engines",
    "rationale": "Run a task at a specific time or let an event start a sequence of steps.",
    "children": [
      {
        "id": "automation.triggers",
        "label": "Start conditions",
        "children": [
          {
            "id": "automation.triggers.once",
            "label": "Run at a specified future time",
            "description": "Queue work for a specified future time, for example to start a long test run after hours."
          },
          {
            "id": "automation.triggers.interval",
            "label": "Recurring interval schedule",
            "description": "Repeat a task at a regular interval, such as checking for new work every few hours."
          },
          {
            "id": "automation.triggers.cron",
            "label": "Schedule tasks by day and time",
            "description": "Run a task at a particular time on selected days, such as every weekday morning. Check which time zone the scheduler uses."
          },
          {
            "id": "automation.triggers.cron-expression",
            "label": "Accept cron expressions",
            "description": "Enter a schedule like 0 9 * * 1,2,3,4,5 to start a task at 9 am on weekdays. Tools can support different subsets of cron syntax."
          },
          {
            "id": "automation.triggers.webhook",
            "label": "Inbound webhook-triggered work",
            "description": "Start work when another service sends an event, such as a new issue or a completed build."
          },
          {
            "id": "automation.triggers.issue",
            "label": "Start work from an issue/tracker event",
            "description": "Start work from an issue/tracker event."
          },
          {
            "id": "automation.triggers.pr",
            "label": "Start work from a PR/review/check event",
            "description": "Start work from a PR/review/check event."
          },
          {
            "id": "automation.triggers.chat",
            "label": "Start work from a chat command or mention",
            "description": "Start work from a chat command or mention."
          },
          {
            "id": "automation.triggers.heartbeat",
            "label": "Periodic agent heartbeat or patrol",
            "description": "Periodic agent heartbeat or patrol."
          },
          {
            "id": "automation.triggers.agent-event",
            "label": "Start work when another agent changes state",
            "description": "Start work when another agent changes state."
          }
        ]
      },
      {
        "id": "automation.engine",
        "label": "Workflow execution",
        "children": [
          {
            "id": "automation.engine.sequential",
            "label": "Ordered multi-step workflows",
            "description": "Ordered multi-step workflows."
          },
          {
            "id": "automation.engine.conditional",
            "label": "Conditional branches or verdict routing",
            "description": "Choose the next step based on a result. A failed check could send the task back for a correction."
          },
          {
            "id": "automation.engine.parallel",
            "label": "Parallel branches with an explicit join",
            "description": "Run independent steps at the same time and wait for their results before continuing."
          },
          {
            "id": "automation.engine.nested",
            "label": "Reusable nested workflow execution",
            "description": "Call a saved workflow from another workflow so common steps can be maintained in one place."
          },
          {
            "id": "automation.engine.loop",
            "label": "Bounded loops or retries with limits",
            "description": "Repeat a step only up to a set limit so a failing task cannot retry indefinitely."
          },
          {
            "id": "automation.engine.wait",
            "label": "Park a workflow at a question, approval or CI wait",
            "description": "Pause a workflow until someone answers a question or a required check completes."
          },
          {
            "id": "automation.engine.config",
            "label": "Workflows as YAML/TOML/code configuration",
            "description": "Workflows as YAML/TOML/code configuration."
          },
          {
            "id": "automation.engine.visual",
            "label": "Visual workflow editor",
            "description": "Visual workflow editor."
          },
          {
            "id": "automation.engine.import-export",
            "label": "Import/export reusable workflows",
            "description": "Import/export reusable workflows."
          },
          {
            "id": "automation.engine.preview",
            "label": "Preview trigger matches or upcoming runs",
            "description": "Preview trigger matches or upcoming runs."
          },
          {
            "id": "automation.engine.pause",
            "label": "Pause or disable an automation",
            "description": "Temporarily stop new automated work while keeping the schedule or dispatch settings for later."
          }
        ]
      }
    ]
  },
  {
    "id": "recovery",
    "label": "Durability, recovery & operational reliability",
    "rationale": "Find out what gets saved when work stops and what happens if a step runs twice.",
    "children": [
      {
        "id": "recovery.durability",
        "label": "Durable state",
        "children": [
          {
            "id": "recovery.durability.sessions",
            "label": "Persist conversation/session identities",
            "description": "Persist conversation/session identities."
          },
          {
            "id": "recovery.durability.queue",
            "label": "Persist pending tasks and assignments",
            "description": "Keep a record of pending jobs so work waiting to start can survive a service restart."
          },
          {
            "id": "recovery.durability.messages",
            "label": "Persist inter-agent messages",
            "description": "Save messages between agents so a worker can find earlier instructions after reconnecting."
          },
          {
            "id": "recovery.durability.workflow",
            "label": "Persist workflow progress/checkpoints",
            "description": "Persist workflow progress/checkpoints."
          },
          {
            "id": "recovery.durability.outcomes",
            "label": "Record durable completion or verification results",
            "description": "Save records of workflow outcomes so a later run can check what already happened."
          }
        ]
      },
      {
        "id": "recovery.failure",
        "label": "Failure handling",
        "children": [
          {
            "id": "recovery.failure.reconnect",
            "label": "Reconnect the UI without losing running work",
            "description": "Return to a running session after a network interruption. The machine running the agent must stay available."
          },
          {
            "id": "recovery.failure.restart",
            "label": "Recover work after daemon/service restart",
            "description": "Restore sessions after the service that runs them restarts. Check whether it recovers the conversation, terminal output or both."
          },
          {
            "id": "recovery.failure.dead-worker",
            "label": "Detect an exited/dead worker",
            "description": "Detect that an expected agent process no longer exists."
          },
          {
            "id": "recovery.failure.stalled-worker",
            "label": "Detect stalled or inactive work",
            "description": "Detect lack of progress even when a process still exists."
          },
          {
            "id": "recovery.failure.retry",
            "label": "Retry recoverable worker failures",
            "description": "Retry recoverable worker failures."
          },
          {
            "id": "recovery.failure.bounded",
            "label": "Bounded retries after an error",
            "description": "Limit retries for temporary errors. Check whether the limit is fixed in the tool or adjustable for each job."
          },
          {
            "id": "recovery.failure.backoff",
            "label": "Retry backoff",
            "description": "Delay repeated retry attempts through an implemented backoff policy."
          },
          {
            "id": "recovery.failure.idempotent",
            "label": "Deduplicate repeated dispatch or event delivery",
            "description": "Recognize an event that was already processed so a replayed delivery does not start the same work twice."
          },
          {
            "id": "recovery.failure.leases",
            "label": "Expiring task claims or ownership fencing",
            "description": "Give a worker a time-limited claim on a task so an abandoned job can become available again."
          },
          {
            "id": "recovery.failure.escalate",
            "label": "Escalate failures that need human intervention",
            "description": "Escalate failures that need human intervention."
          },
          {
            "id": "recovery.failure.preserve",
            "label": "Retain partial output or failed workspaces",
            "description": "Keep a working folder or partial result when a run stops so you can inspect changes before trying again."
          }
        ]
      }
    ]
  },
  {
    "id": "environment",
    "label": "Coding workspace & developer environment",
    "rationale": "Work in the agent’s terminal, inspect project files or preview changes as you go.",
    "children": [
      {
        "id": "environment.editor",
        "label": "Files, terminals & editor",
        "children": [
          {
            "id": "environment.editor.files",
            "label": "Integrated file browser and file search",
            "description": "Integrated file browser and file search."
          },
          {
            "id": "environment.editor.code-viewer",
            "label": "Syntax-highlighted code viewing",
            "description": "Display source code with syntax highlighting."
          },
          {
            "id": "environment.editor.image-viewer",
            "label": "Image viewing",
            "description": "Inspect image attachments or files in the workspace UI."
          },
          {
            "id": "environment.editor.editor",
            "label": "Edit files inside the tool",
            "description": "Edit files inside the tool."
          },
          {
            "id": "environment.editor.lsp",
            "label": "Language-server assistance",
            "description": "Language-server assistance."
          },
          {
            "id": "environment.editor.ide",
            "label": "Embedded editor/IDE integration",
            "description": "Embedded editor/IDE integration."
          },
          {
            "id": "environment.editor.terminal",
            "label": "Integrated general-purpose terminal",
            "description": "Open a shell in the task’s workspace to run a test, inspect a log or try a command while the agent works."
          },
          {
            "id": "environment.editor.native-tui",
            "label": "Switch to the agent's native terminal UI",
            "description": "Open the agent’s own terminal interface to use controls that the coordinating tool may not expose."
          }
        ]
      },
      {
        "id": "environment.preview",
        "label": "Run & preview",
        "children": [
          {
            "id": "environment.preview.server",
            "label": "Start a development server per task",
            "description": "Start a development server per task."
          },
          {
            "id": "environment.preview.ports",
            "label": "Assign/discover ports per worktree",
            "description": "Assign/discover ports per worktree."
          },
          {
            "id": "environment.preview.browser",
            "label": "Embedded browser or live task preview",
            "description": "Open a running app or web page inside the task so you can check the result alongside the agent’s work."
          },
          {
            "id": "environment.preview.remote-browser",
            "label": "Preview a remotely running development environment",
            "description": "Preview a remotely running development environment."
          },
          {
            "id": "environment.preview.screenshots",
            "label": "Capture or attach screenshots for review/context",
            "description": "Capture or attach screenshots for review/context."
          },
          {
            "id": "environment.preview.voice",
            "label": "Voice dictation for task input",
            "description": "Voice dictation for task input."
          },
          {
            "id": "environment.preview.conversation",
            "label": "Spoken/voice conversation with the agent",
            "description": "Spoken/voice conversation with the agent."
          }
        ]
      }
    ]
  },
  {
    "id": "context",
    "label": "Instructions, memory, skills & reusable context",
    "rationale": "Supply coding conventions, reuse a skill or preserve project decisions across tasks.",
    "children": [
      {
        "id": "context.instructions",
        "label": "Instructions & skills",
        "children": [
          {
            "id": "context.instructions.repository",
            "label": "Load repository instruction files",
            "description": "Supply the coding rules checked into your repository so new tasks start with the same project conventions."
          },
          {
            "id": "context.instructions.project",
            "label": "Project-specific instruction overrides",
            "description": "Project-specific instruction overrides."
          },
          {
            "id": "context.instructions.role",
            "label": "Role/agent-specific instruction profiles",
            "description": "Role/agent-specific instruction profiles."
          },
          {
            "id": "context.instructions.prompts",
            "label": "Reusable user-defined prompts or slash commands",
            "description": "Reusable user-defined prompts or slash commands."
          },
          {
            "id": "context.instructions.skills",
            "label": "Install or attach reusable skills",
            "description": "Reuse written procedures for recurring jobs, such as running a project-specific review."
          },
          {
            "id": "context.instructions.skill-scope",
            "label": "Separate personal and project skill scopes",
            "description": "Separate personal and project skill scopes."
          },
          {
            "id": "context.instructions.learn",
            "label": "Extract reusable skills from prior work",
            "description": "Extract reusable skills from prior work."
          },
          {
            "id": "context.instructions.injection",
            "label": "Inject task/role context at runtime",
            "description": "Add instructions when a task starts so a worker knows its role and the relevant project rules."
          },
          {
            "id": "context.instructions.file-mentions",
            "label": "File/folder mentions in a prompt",
            "description": "Resolve an explicit file or folder reference into agent context."
          },
          {
            "id": "context.instructions.attachments",
            "label": "Attach files or images as task context",
            "description": "Give the agent a file or image, such as a screenshot of a layout problem, alongside the prompt."
          }
        ]
      },
      {
        "id": "context.memory",
        "label": "Context continuity",
        "children": [
          {
            "id": "context.memory.notes",
            "label": "Persistent task/agent notes",
            "description": "Keep notes for future sessions so you can pick up a task without restating earlier decisions."
          },
          {
            "id": "context.memory.knowledge",
            "label": "Shared project/team knowledge or memory",
            "description": "Save shared project knowledge so different workers can reuse facts and decisions from earlier tasks."
          },
          {
            "id": "context.memory.handoff",
            "label": "Structured handoff summaries",
            "description": "Structured handoff summaries."
          },
          {
            "id": "context.memory.retrieve",
            "label": "Retrieve context from earlier sessions",
            "description": "Retrieve context from earlier sessions."
          },
          {
            "id": "context.memory.inspect",
            "label": "Inspect what context/instructions an agent receives",
            "description": "Review the instructions or notes available to the agent when you need to understand an unexpected result."
          },
          {
            "id": "context.memory.compact",
            "label": "Manage context compaction or summary resets",
            "description": "Manage context compaction or summary resets."
          },
          {
            "id": "context.memory.lineage",
            "label": "Preserve parent/child task or goal lineage",
            "description": "Preserve parent/child task or goal lineage."
          }
        ]
      }
    ]
  },
  {
    "id": "operations",
    "label": "Observability, usage & budgets",
    "rationale": "Watch task progress, set spending policies and decide what happens at a limit.",
    "children": [
      {
        "id": "operations.visibility",
        "label": "Activity & diagnostics",
        "children": [
          {
            "id": "operations.visibility.status",
            "label": "Live running/waiting/error status",
            "description": "See whether a worker is running, waiting or in trouble without reading its whole conversation."
          },
          {
            "id": "operations.visibility.activity",
            "label": "Stream agent messages and tool activity",
            "description": "Stream agent messages and tool activity."
          },
          {
            "id": "operations.visibility.transcript",
            "label": "Inspect raw or normalized transcripts",
            "description": "Read previous messages and actions to see how a worker reached a result or where it got stuck."
          },
          {
            "id": "operations.visibility.timeline",
            "label": "Task/run history and event timeline",
            "description": "Task/run history and event timeline."
          },
          {
            "id": "operations.visibility.lineage",
            "label": "Inspect worker trees and task lineage",
            "description": "Inspect worker trees and task lineage."
          },
          {
            "id": "operations.visibility.host",
            "label": "Host CPU, memory or resource metrics",
            "description": "Host CPU, memory or resource metrics."
          },
          {
            "id": "operations.visibility.health",
            "label": "Connection and execution-host health",
            "description": "Connection and execution-host health."
          },
          {
            "id": "operations.visibility.traces",
            "label": "Export structured execution traces/OTLP",
            "description": "Export structured execution traces/OTLP."
          }
        ]
      },
      {
        "id": "operations.usage",
        "label": "Usage accounting",
        "children": [
          {
            "id": "operations.usage.tokens",
            "label": "Report token usage",
            "description": "Report token usage."
          },
          {
            "id": "operations.usage.cost",
            "label": "Report monetary usage/cost",
            "description": "Report monetary usage/cost."
          },
          {
            "id": "operations.usage.per-agent",
            "label": "Attribute usage to an agent or model",
            "description": "Attribute usage to an agent or model."
          },
          {
            "id": "operations.usage.per-task",
            "label": "Attribute usage to a task or run",
            "description": "Attribute usage to a task or run."
          },
          {
            "id": "operations.usage.per-project",
            "label": "Aggregate usage by project or organization",
            "description": "Aggregate usage by project or organization."
          },
          {
            "id": "operations.usage.context",
            "label": "Context-window utilization",
            "description": "Context-window utilization."
          },
          {
            "id": "operations.usage.limits",
            "label": "Provider usage-limit/quota visibility",
            "description": "Provider usage-limit/quota visibility."
          }
        ]
      },
      {
        "id": "operations.budgets",
        "label": "Budget control",
        "children": [
          {
            "id": "operations.budgets.warnings",
            "label": "Budget threshold warnings",
            "description": "Receive a warning as recorded spending approaches a limit so you can decide whether to continue."
          },
          {
            "id": "operations.budgets.hard-stop",
            "label": "Stop or pause work on budget exhaustion",
            "description": "Pause or block work when recorded spending reaches a budget. In-flight usage can take time to appear."
          },
          {
            "id": "operations.budgets.scope",
            "label": "Agent/task/project budget scopes",
            "description": "Give a project, task or agent its own spending policy so one job cannot consume the whole allocation unnoticed."
          },
          {
            "id": "operations.budgets.shared",
            "label": "Parent/child shared budget accounting",
            "description": "Count delegated work against the original job’s budget so splitting a task does not give each worker a fresh allowance."
          }
        ]
      }
    ]
  },
  {
    "id": "extension",
    "label": "APIs, integrations & extensibility",
    "rationale": "Connect the tool to your scripts, agent clients or existing services.",
    "children": [
      {
        "id": "extension.api",
        "label": "Control surfaces",
        "children": [
          {
            "id": "extension.api.http",
            "label": "HTTP API for task/session control",
            "description": "Use HTTP requests to control a task or session from your own dashboard or script."
          },
          {
            "id": "extension.api.sse",
            "label": "Streaming events through SSE",
            "description": "Subscribe to a live stream of server-sent events (SSE) to keep an external dashboard updated."
          },
          {
            "id": "extension.api.websocket",
            "label": "WebSocket agent/terminal control",
            "description": "WebSocket agent/terminal control."
          },
          {
            "id": "extension.api.sdk",
            "label": "Programmatic SDK/client library",
            "description": "Programmatic SDK/client library."
          },
          {
            "id": "extension.api.cli",
            "label": "Machine-readable CLI or JSON output",
            "description": "Read structured output from a terminal command so your own scripts can process results automatically."
          },
          {
            "id": "extension.api.mcp-client",
            "label": "Attach external MCP tools to an agent",
            "description": "Connect external tools through Model Context Protocol (MCP) so an agent can use them during a session."
          },
          {
            "id": "extension.api.mcp-server",
            "label": "Expose orchestration actions as MCP tools",
            "description": "Offer orchestration actions through Model Context Protocol (MCP) so another agent can call them."
          },
          {
            "id": "extension.api.mcp-scope",
            "label": "Scope MCP tool packages or capabilities",
            "description": "Scope MCP tool packages or capabilities."
          }
        ]
      },
      {
        "id": "extension.integration",
        "label": "Connected systems",
        "children": [
          {
            "id": "extension.integration.tracker",
            "label": "Import and act on external tracker issues",
            "description": "Import and act on external tracker issues."
          },
          {
            "id": "extension.integration.forge",
            "label": "Git hosting/PR provider integration",
            "description": "Git hosting/PR provider integration."
          },
          {
            "id": "extension.integration.chat",
            "label": "Chat platform command/control bridge",
            "description": "Chat platform command/control bridge."
          },
          {
            "id": "extension.integration.external-agent",
            "label": "External agents can control the tool",
            "description": "Let an outside agent call supported actions such as starting another worker."
          }
        ]
      },
      {
        "id": "extension.plugins",
        "label": "Customization",
        "children": [
          {
            "id": "extension.plugins.plugins",
            "label": "Install or manage extension plugins",
            "description": "Install or manage extension plugins."
          },
          {
            "id": "extension.plugins.provider",
            "label": "Add a new agent/provider adapter",
            "description": "Add a new agent/provider adapter."
          },
          {
            "id": "extension.plugins.ui",
            "label": "Extend panels, navigation, composer or task UI",
            "description": "Extend panels, navigation, composer or task UI."
          },
          {
            "id": "extension.plugins.hooks",
            "label": "Lifecycle hooks or scripts",
            "description": "Run your own script when a task reaches a particular stage, such as creating or removing its workspace."
          },
          {
            "id": "extension.plugins.notification",
            "label": "Custom notification callbacks",
            "description": "Custom notification callbacks."
          },
          {
            "id": "extension.plugins.profiles",
            "label": "Export/import reusable configuration profiles",
            "description": "Export/import reusable configuration profiles."
          }
        ]
      }
    ]
  },
  {
    "id": "administration",
    "label": "Team access, credentials & data administration",
    "rationale": "Check which steps receive credentials and how tools handle access to local services.",
    "children": [
      {
        "id": "administration.access",
        "label": "Access & collaboration",
        "children": [
          {
            "id": "administration.access.users",
            "label": "Multiple human users",
            "description": "A deployment represents more than one human principal."
          },
          {
            "id": "administration.access.invitations",
            "label": "Invite human collaborators",
            "description": "Invite another person through a managed access flow."
          },
          {
            "id": "administration.access.roles",
            "label": "Role-based access control",
            "description": "Assign human/team permissions through role definitions."
          },
          {
            "id": "administration.access.capabilities",
            "label": "Granular capability-based access control",
            "description": "Authorize individual semantic operations independently of a broad role label."
          },
          {
            "id": "administration.access.agent-auth",
            "label": "Separate agent/service credentials",
            "description": "Separate agent/service credentials."
          },
          {
            "id": "administration.access.pairing",
            "label": "Pair and revoke external devices",
            "description": "Pair and revoke external devices."
          },
          {
            "id": "administration.access.orgs",
            "label": "Organization/workspace access boundaries",
            "description": "Organization/workspace access boundaries."
          },
          {
            "id": "administration.access.attribution",
            "label": "Attribute actions to a human or agent",
            "description": "Attribute actions to a human or agent."
          }
        ]
      },
      {
        "id": "administration.credentials",
        "label": "Credentials & execution policy",
        "children": [
          {
            "id": "administration.credentials.secrets",
            "label": "Named reusable secrets",
            "description": "Store a credential under a reusable name so you can configure jobs without putting its value in each prompt."
          },
          {
            "id": "administration.credentials.keychain",
            "label": "OS keychain-backed credential storage",
            "description": "OS keychain-backed credential storage."
          },
          {
            "id": "administration.credentials.encrypted",
            "label": "Encrypted credential storage at rest",
            "description": "Keep stored credentials encrypted. Check how the project manages the keys before choosing where to host it."
          },
          {
            "id": "administration.credentials.scoped-injection",
            "label": "Restrict which runs/steps receive a secret",
            "description": "Give credentials only to the workflow steps that need them, such as the step that publishes a release."
          },
          {
            "id": "administration.credentials.redact",
            "label": "Redact secrets from logs or shared output",
            "description": "Redact secrets from logs or shared output."
          },
          {
            "id": "administration.credentials.hosts",
            "label": "Allowed-host restrictions",
            "description": "Limit which HTTP host names the service accepts when you connect a local tool through a custom address."
          },
          {
            "id": "administration.credentials.origins",
            "label": "Allowed-origin/CORS restrictions",
            "description": "Choose which browser origins may access a service when you connect a web interface to your agent server."
          },
          {
            "id": "administration.credentials.script-trust",
            "label": "Approve exact versions of repository scripts",
            "description": "Review the exact version of a repository script before letting it run automatically during setup."
          },
          {
            "id": "administration.credentials.execution",
            "label": "Enforce command/tool execution policies",
            "description": "Enforce command/tool execution policies."
          }
        ]
      },
      {
        "id": "administration.data",
        "label": "Data management & portability",
        "children": [
          {
            "id": "administration.data.audit",
            "label": "Durable audit/activity history",
            "description": "Durable audit/activity history."
          },
          {
            "id": "administration.data.snapshots",
            "label": "Share task conversation snapshots",
            "description": "Publish a task/conversation snapshot with an inspectable disclosure boundary."
          },
          {
            "id": "administration.data.revoke-share",
            "label": "Revoke published snapshots",
            "description": "Withdraw access to an existing published share."
          },
          {
            "id": "administration.data.redacted-share",
            "label": "Preview/redact a shared snapshot",
            "description": "Preview or sanitize the exact content being shared."
          },
          {
            "id": "administration.data.export",
            "label": "Export/import project or organization data",
            "description": "Export/import project or organization data."
          },
          {
            "id": "administration.data.storage",
            "label": "Configurable artifact/storage backend",
            "description": "Configurable artifact/storage backend."
          },
          {
            "id": "administration.data.telemetry",
            "label": "Telemetry opt-out controls",
            "description": "Telemetry opt-out controls."
          }
        ]
      }
    ]
  }
];

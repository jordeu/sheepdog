# Catalog refresh on 22 December 2026

We added 70 projects to the [previously published catalog](https://github.com/jordeu/sheepdog/tree/5db907ddbe6ac58b5105ea2ad72f531448cbc9fd/data) and rechecked all 170 existing reviews, including Kero and SlayZone. The directory now lists 233 tools. The [maintainer catalog](../data/catalog.json) retains seven more reviews for projects whose latest default-branch commit was over 30 days old.

Four listed repositories were archived but still had a recent commit. Selecting **Maintained tools only** in the feature guide excludes Container Use, Dispatch, Git Worktree Runner and Thrum, leaving 229 projects.

| What the directory covers | [16 December](catalog-expansion.md) | Before this refresh | After this refresh |
| --- | ---: | ---: | ---: |
| Listed tools | 163 | 163 | 233 |
| Agent integrations | 428 | 445 | 1,053 |
| Individual feature findings | 1,391 | 1,475 | 5,169 |
| Distinct features with a confirmed implementation | 157 | 165 | 247 |
| Pinned source, setup and license files for listed tools | 1,360 | 1,412 | 4,261 |

A tool can have more than one finding for the same feature. For example, [Herdr’s client](https://github.com/herdrdev/herdr/blob/fc0f99a5c54e40e60270c4f91c20ebaef03bb924/src/client/startup.rs#L8-L24) supports direct terminal attachment on macOS and Linux and explicitly rejects it on Windows. The feature guide counts Herdr once. The matrix applies the requested operating system when one is selected.

## Discovery and selection

We started with web searches and public directories, including [Agent Clients](https://github.com/1shiharat/awesome-agent-clients) and [Agent Orchestrators](https://github.com/andyrewlee/awesome-agent-orchestrators). We combined links from 12 directories with individual leads and 32 GitHub repository searches. Queries covered worktrees, parallel coding sessions, terminal managers, task boards, orchestration, mobile access, notifications, review, scheduling and issue-driven work.

Each repository search sampled up to 100 public results ordered by stars, using pushes since 22 November as a discovery hint. We also searched by creation date to find newer projects. After resolving repository renames and duplicates, 4,294 distinct public repositories had a default branch. At the initial screen, 3,433 had a recent commit. This pool included general frameworks, directories and unrelated projects. We selected a sample across workflows, platforms and popularity for implementation review.

The [admission rules](../README.md#which-tools-qualify) still require publicly downloadable implementation code and a default-branch commit no more than 30 days old at the check. For instance, the [KlipRun repository we inspected](https://github.com/klipbn/kliprun/tree/66a0e15b62ec2ec5e66e6b2286c239820e69c40b) offered a binary download, but we could not verify the application source. For Intent we inspected [the public daemon](https://github.com/intent-hq/intentd) and limited the entry to that component.

<details>
<summary>See all 70 additions and an implementation example for each</summary>

Each link opens code at the commit reviewed on 22 December. The [catalog](../data/catalog.json) gives the full evidence and any agent, platform or setup requirements for each finding.

| New tool | Example from the implementation |
| --- | --- |
| 5dive | [Attach to a tmux session with multiple agent windows](https://github.com/5dive-ai/5dive/blob/8706aa455e8a985e259666d3574d3c9aee383fea/src/cmd_wall.sh#L375-L387) |
| acpx | [Change the model in an active ACP session](https://github.com/openclaw/acpx/blob/ccf38a308817b5b9bbf40841110ba5eb861b0c01/src/acp/client.ts#L1668-L1696) |
| Agent Factory (DwDestiny) | [Prepare a checkout for a job branch](https://github.com/DwDestiny/agent-factory/blob/60b6b3786d310b74f6de6aedfea0f35a4d32a892/scripts/pump.py#L1203-L1220) |
| Agent orchestrator (Blinov) | [Expose worker delegation through MCP](https://github.com/aa-blinov/agent-orchestrator/blob/592210510a517ba468bf211e22d7d2e9c7349c31/src/agent_orchestrator.py#L447-L452) |
| AgentVan | [Allow or deny a permission request from a phone](https://github.com/barantutal/AgentVan/blob/2d32d299ba49341b76e14405722eaf57a8c2381f/apps/daemon/src/mobile/server.ts#L150-L156) |
| AIWF | [Ask another agent to review a proposed solution](https://github.com/thanhbui27/ai-coding-orchestrator/blob/954c3ca651d47974cef9656115eb551f7625cfbf/aiwf.mjs#L10-L15) |
| Atlas (tryatlas) | [Check out a GitHub pull request by number](https://github.com/tryatlas/atlas/blob/b176d1b19ca764c153c2a6f07b2f185d2cdfa016/src-tauri/src/commands/pull_requests/checkout.rs#L405-L421) |
| Board (CheSema) | [Show pull request status on board cards](https://github.com/CheSema/kanban-board/blob/c1bbb6d9a9ab21967c4491cc9eea713042d6dabc/web/board.js#L190-L237) |
| Branchloom | [Assign a model to a workflow column](https://github.com/mschr703/branchloom/blob/26aaefd28d71266b4b9a013c7637de9093073500/src/main/cli.ts#L116-L137) |
| cc-haha | [Check out only selected workspace paths](https://github.com/NanmiCoder/cc-haha/blob/69986084e48879b8ed15671b7286427403b22177/src/utils/worktree.ts#L489-L503) |
| CC-Panes | [Parse five-field cron schedules](https://github.com/wuxiran/cc-pane/blob/93620e2cf8a3c350177843ba51671d215dfc5005/cc-panes-core/src/services/automation_service.rs#L105-L127) |
| ccswarm | [Validate conditional workflow transitions](https://github.com/nwiizo/ccswarm/blob/61cdb0f234d31221b538712e25305e6f8a6d13d5/crates/ccswarm/src/workflow/flow.rs#L632-L651) |
| Claude Orchestrator (Egor Polyakov) | [Create a worktree and branch for a delegated run](https://github.com/egorpol/claude-orchestrator/blob/6329509e0bf2c0cf6d646030484c7f80b5a5c285/skills/delegate/scripts/runs.py#L811-L825) |
| claude-tmux-dispatch | [Answer a multiple-choice question in a tmux session](https://github.com/hyeok-jong/claude-tmux-dispatch/blob/4fae75d4bd4cb5baf080ea900aa9ed1385eef51a/skills/tmux-dispatch/scripts/worker.py#L876-L901) |
| Claudexor | [Export conversation messages](https://github.com/razzant/claudexor/blob/2aecfedd83ecc422d68056636032de374f8f73f1/packages/cli/src/thread-export-command.ts#L207-L226) |
| Codealong | [Edit task board columns](https://github.com/codealong/codealong/blob/b91218f4b4f21d875bf9ade71b216e8f75b805f3/src/boards/useBoardEdits.ts#L140-L154) |
| Crewplane | [Run multiple agent tasks concurrently](https://github.com/crewplaneai/crewplane/blob/2f2ebcaa84eeb2dc68d0272832312a17e71976f6/src/crewplane/runtime/execution/invocation_tasks.py#L10-L29) |
| Crit | [Comment on a line range on either side of a diff](https://github.com/tomasz-tomczyk/crit/blob/48b0915d4ffacfe3fcaa760fc2c511701c40a693/internal/session/session.go#L1483-L1520) |
| Cyrus | [Create an agent session on a Linear issue](https://github.com/cyrusagents/cyrus/blob/3ad60819fd3764801cbc5dacea2c9a0bea9a5855/packages/edge-worker/src/sinks/LinearActivitySink.ts#L108-L134) |
| Daintree | [Track files viewed during review](https://github.com/daintreehq/daintree/blob/19172d3deb5b3fcdffdf9dafda0dee8b752ad83e/src/components/Worktree/ReviewHub/ReviewHubContent.tsx#L432-L451) |
| Friday | [Report conflicts during a local merge](https://github.com/splashxmoon/friday-code/blob/87179066b6bdb79652ece7ae77ddd441c48b711a/src/runner/git-flow.ts#L273-L295) |
| Gas City | [Deliver a message through a mail provider](https://github.com/gastownhall/gascity/blob/477e496bc039dd58d3c8af04e36edfcc8f18b1da/internal/api/huma_handlers_mail.go#L399-L427) |
| git-cage | [Run a custom verification command with a timeout](https://github.com/xiaopaLLL/git-cage/blob/d7f6ad18174337dcaf4d5939838ebdb06cf13959/src/cli/verify.rs#L68-L99) |
| GitHub Agentic Workflows | [Compile scheduled runs into GitHub Actions cron triggers](https://github.com/github/gh-aw/blob/b35ece1c8c88115a4147a4b874485ba3ad6fddfd/pkg/workflow/split_caller.go#L237-L259) |
| Harness (majiayu000) | [Launch OpenCode in ACP mode](https://github.com/majiayu000/harness/blob/232379c56119614ebf8460d022ff2dcaad98919d/crates/harness-agents/src/opencode_adapter.rs#L28-L42) |
| Hermes Coding Inbox | [Collect sessions from multiple coding agents](https://github.com/tejasghalsasi/hermes-coding-inbox/blob/625b9949a3ca62345ea788fb8a7d7660fd20f425/hermes_coding_inbox/readers/__init__.py#L34-L68) |
| iCode Workbench | [Send terminal commands over a WebSocket](https://github.com/icodehq/icode-workbench/blob/44dabe31147c99c858e07ad2a3e87a4347499c8f/shared/terminal/terminal-controller.ts#L472-L486) |
| Intent (intentd) | [Remember an approval offered by an ACP agent](https://github.com/intent-hq/intentd/blob/a3a439d38b359fb61b6be99b56b438878817d198/crates/intent-acp/src/permission.rs#L347-L366) |
| intentic | [Check when a cron job is due](https://github.com/intentic/intentic/blob/6fdb68a73e17e13749541d0f9babaed79d373319/_sandbox/sandbox/src/automations/scheduler.ts#L110-L135) |
| Jackalope | [Branch a Claude Code conversation from a specific point](https://github.com/Jackalope-Dev/jackalope/blob/93f0f082224acd13ecca6f1fd3ce1dd2a969347e/apps/desktop/src-tauri/src/commands/tasks/runtime.rs#L1149-L1167) |
| Kanban Code | [Show token use and cost per card](https://github.com/langwatch/kanban-code/blob/894a0f05943e3c6f413d54d42327d24a45911272/cli/src/format.ts#L78-L92) |
| Kanzo | [Claim a task when it moves into progress](https://github.com/emanuele-em/kanzo/blob/c218e89f3042f4c6f1c860addbc9dbb0e1afe11d/src/mcp.rs#L581-L615) |
| LoopTroop | [Switch the web interface to a kanban board](https://github.com/looptroop-ai/LoopTroop/blob/10996cd8024d69d79b26f5a26c13c877a2a0b4db/src/App.tsx#L681-L695) |
| manyhands | [Read per-task repository paths from a YAML file](https://github.com/xxd-ryh/manyhands/blob/385c9ed5331f52dd4512ad90ef91435346cdf4f7/internal/task.go#L14-L40) |
| MCP Agent Mail (Rust) | [Detect conflicts with active file reservations](https://github.com/Dicklesworthstone/mcp_agent_mail_rust/blob/7d4df477f5545ea733ab07bbcdc55c32ff076aeb/crates/mcp-agent-mail-guard/src/lib.rs#L2722-L2757) |
| Muxflow | [Fork a Claude Code conversation from a message](https://github.com/gal064/muxflow/blob/fcc092048c4c547e34903f1d3bec91b4c736e8bc/apps/host/src/service/chat/claude.rs#L309-L344) |
| NTM | [Reserve file paths through Agent Mail](https://github.com/Dicklesworthstone/ntm/blob/ef010f54e43548289e4c426818ca190d96352d1e/internal/assign/reservation.go#L574-L611) |
| Oh My Codex | [Send a message to another worker’s mailbox](https://github.com/Yeachan-Heo/oh-my-codex/blob/ed3a84db08d7b753072b20c99f705b274cf7d972/src/team/state/mailbox.ts#L208-L232) |
| oh-my-symphony | [Restart a dead ACP worker before a new turn](https://github.com/cskwork/oh-my-symphony/blob/10b4ecc9d2da6517766f908571de665797616c42/src/symphony/backends/acp.py#L470-L503) |
| omg.dev | [Generate a short session title](https://github.com/BennyKok/omg.dev/blob/e632f3eb472737bb5515cbd333f821db3e1e7a65/src/session-auto-title.ts#L202-L222) |
| Open Walnut | [Open a terminal in a remote working directory](https://github.com/EvanZhang008/open-walnut/blob/eaa4ef927f3728a670c869d1d56251e0af434e49/src/web/terminal/spawn.ts#L442-L456) |
| OpenChamber | [Draft a commit message for selected files](https://github.com/openchamber/openchamber/blob/721db23c3985bcfc5f1f06296c2bc1fdf51bba8d/packages/ui/src/components/views/git/useCommitBox.ts#L169-L185) |
| ORBIT | [Notify a Telegram user when a reply is ready](https://github.com/kpizzy812/orbit-agent-orchestrator/blob/34f28df8e0e7a20d16c45cb7162345019a712e9b/src/bot/notify-hook.mjs#L69-L83) |
| Orbyte | [Send desktop alerts when an agent needs input](https://github.com/yashsrivastavv/orbyte/blob/d904d0398883665b11ee56838152e8f711b93af4/internal/daemon/alerts.go#L45-L70) |
| Ordewell | [Stage an individual diff hunk](https://github.com/ordewell/ordewell/blob/a621f40d6ede91c2c6ab3178e7140021811d8860/packages/desktop/src/renderer/views/checkout/CheckoutDiff.tsx#L174-L190) |
| Oria | [Identify scheduled jobs that are due](https://github.com/Audrey-cn/Oria/blob/e05c71e1bc339459700404c507afae3b6aa36803/runtime/oria-engine/cron/jobs.py#L3356-L3406) |
| Pane | [Copy a saved Claude Code or Codex conversation](https://github.com/greenfield-inc/Pane/blob/8d2d70b8a77ca2b180631e5c2262ca18445fd68d/packages/runpane/src/nativeSession.ts#L421-L441) |
| Partwise | [Hold new tasks at the daily budget limit](https://github.com/nimbarkparam/partwise/blob/09ee785e40665e1b29290fdafe619c54d12c154e/tools/lib/budget.mjs#L371-L404) |
| Pi Herdsman | [Delegate a task and files to a Pi worker](https://github.com/boadij/pi-herdsman/blob/b88369d66ce1a807278dce6f0a4de1610b7a049c/extension/index.ts#L2595-L2615) |
| Pi Subagents | [Launch a scheduled subagent](https://github.com/tintinweb/pi-subagents/blob/3516ad06d28baf89ebf087a56aeb33a43b7e9976/src/schedule.ts#L238-L264) |
| Propr | [Start an agent job in Docker](https://github.com/integry/propr/blob/55d7f60f4d27a89714940e365545aa006a0adc0e/packages/cli/src/runner/dockerBackend.ts#L300-L316) |
| Prowl | [Answer a pending agent question](https://github.com/onevcat/Prowl/blob/955f254c9d0b0cc9f9b222c0a212147a68178923/App/Sources/CLIService/MessageCommandHandler.swift#L196-L215) |
| Ralph for Claude Code | [Check a Claude Code loop for completion](https://github.com/frankbria/ralph-claude-code/blob/89d7c81c2e316ef3f53edf211f10a0c1db85a141/ralph_loop.sh#L1079-L1107) |
| Ralph Orchestrator | [Limit concurrent jobs](https://github.com/mikeyobrien/ralph-orchestrator/blob/a253cd1bd6fc80d02df51ff1fcfc86fc875967fb/backend/ralph-web-server/src/queue/Dispatcher.ts#L330-L349) |
| Ramulus | [Squash changes during a local merge](https://github.com/ramulus-ai/ramulus/blob/861ba8f7e41617301ef033a50a44e6c472dc0557/apps/host/src/workspace/worktree.ts#L876-L900) |
| Raya | [Open a pull request against a chosen base](https://github.com/matfigueiredo/raya/blob/71ab4e4316bc3f79a2c1b88fb3d1027d97618bf0/crates/raya-core/src/git.rs#L494-L508) |
| RepDesk | [Pair lines for a side-by-side diff](https://github.com/okeyeat/repdesk/blob/b978ee841bfb951d4abe505f415ec3d2b3d4dbdb/Sources/RepCore/Changes.swift#L100-L114) |
| Rex Orchestrator | [Display the latest provider quota](https://github.com/rudoi/rex-orchestrator/blob/63737bf8bbe740c4ff2e812d93eb7ed3b02b6d6b/scripts/board.py#L214-L244) |
| Roamgate | [Run commands through an SSH connection](https://github.com/powerfooI/roamgate/blob/a7a55086555f164e36ed7217a4d920db36de04ed/crates/roamgate-archive/src/session.rs#L492-L522) |
| Rove | [Organize subtasks by parent task](https://github.com/Sma1lboy/rove/blob/dfa89bd1d594cfec40a732d6b987c1e0568ff6da/packages/rove-daemon/src/task-tree.ts#L9-L34) |
| Shift | [Ask a judge to compare three candidate solutions](https://github.com/chen9965/shift/blob/775136b4298cf15411d96376f4d31441648fff1f/src/server/team-plan.ts#L462-L479) |
| Sno Station | [Check an ACP reply for the expected response](https://github.com/sno-ai/sno-station/blob/103a35a9778367df9e207db8cdfd6709e2ec84ec/apps/reach/lib/reach-call-acp.sh#L48-L68) |
| stagewise | [Restore files to a checkpoint](https://github.com/stagewise-io/stagewise/blob/b2f8b0023baa67e2b6ed65458d9c255177e10da8/apps/browser/src/ui/screens/main/agent-chat/chat/_components/message-assistant.tsx#L330-L349) |
| tlbx | [Send voice input to a transcription service](https://github.com/tlbx-ai/tlbx/blob/74787b65a9594ad3d9cba5732f0a889634179fdb/src/Ai.Tlbx.Ade.Server/Services/Voice/VoiceEndpoints.cs#L34-L62) |
| Vicoa | [Send an agent’s question to a phone](https://github.com/vicoa-ai/vicoa/blob/ca7b53b9b0d9a27ae1ac077be9c3a51d54237682/backend/src/servers/shared/notification_utils.py#L85-L119) |
| Wake | [Search indexed conversation messages](https://github.com/iAmCorey/Wake/blob/308c74261f2a45b42cbde4859c391d6f12374f3a/crates/wake-core/src/db.rs#L3101-L3124) |
| Wisp Agents | [Open a GitHub pull request from a worktree](https://github.com/WispAgents/wisp/blob/19bf539bd6c4d0c867ba4d698313e426f918b703/plugins/ship/host/src/ops.rs#L132-L149) |
| Xum | [Reuse SSH connections for remote workspaces](https://github.com/coder/xum/blob/dc5af53f99db80ebc26851088d4f14e5718e8fea/src/node/runtime/transports/OpenSSHTransport.ts#L77-L117) |
| YYLO | [Validate a pending ACP permission decision](https://github.com/yylo-dev/yylo/blob/6fe20ae37d23f2b9ab5fdee25f09487c2b545852/src/cli/commands/web-acp-session.ts#L185-L204) |
| Zuse | [Read GitHub CI status](https://github.com/opcodehq/zuse/blob/630003a624cb794fd83fc8556f0a56cf72bde7b5/crates/engine/src/source_control.rs#L1218-L1234) |

</details>

## Changes to the feature matrix

The 82 additional features with at least one match reflect a mix of upstream changes, newly listed tools and deeper checks of existing implementations. All 165 previously populated features still have a confirmed match. A finding added this week can cover code that has existed for much longer.

| What you can do | Listed tools with evidence |
| --- | ---: |
| Branch a saved conversation | 33 |
| Branch at a specific message | 28 |
| Stage all workspace changes, including automatic staging | 52 |
| Choose files or changes to stage | 39 |
| Stage individual hunks within a file | 18 |

These counts overlap. A single tool can offer several of these operations.

- **Agent support.** [OpenCove’s release notes](https://github.com/DeadWaveWave/opencove/blob/efcd911ee7ec1dc8ca945eb1d34ba5dac75c9cda/README.md#L24) report the removal of Gemini CLI. The matrix now records its experimental [Antigravity launcher](https://github.com/DeadWaveWave/opencove/blob/efcd911ee7ec1dc8ca945eb1d34ba5dac75c9cda/src/contexts/agent/infrastructure/providers/antigravity/AntigravityAgentProviderContribution.ts#L96-L141). Agent filters also cover Auggie, Cline, Factory Droid, Grok Build, Kimi Code, Kiro CLI, Qwen Code and Rovo Dev.
- **Alerts.** Paseo’s [previous policy](https://github.com/getpaseo/paseo/blob/88b46c6781f5236dbc0fe4379c7f8d1b57bcd2c9/packages/server/src/server/agent-attention-policy.ts#L78-L80) excluded error pushes. Its [current policy](https://github.com/getpaseo/paseo/blob/f05fa9d8354ad97726d174f6bc07f7b792dea5d1/packages/server/src/server/agent-attention-policy.ts#L44-L86) allows them subject to device activity and notification preferences. Kandev combines an attention inbox with [Web Push alerts that open the task](https://github.com/kdlbs/kandev/blob/ad857d5b6cbdd8bc684a262ef34b11b34aa9a88a/apps/web/sw/service-worker.ts#L115-L143) on subscribed browsers.
- **Conversation history.** We split branching a saved conversation from branching at a selected message. [Pane](https://github.com/greenfield-inc/Pane/blob/8d2d70b8a77ca2b180631e5c2262ca18445fd68d/packages/runpane/src/nativeSession.ts#L421-L441) shows the former. [SlayZone’s Claude Code adapter](https://github.com/debuglebowski/slayzone/blob/3ccf1010075ab82a9af243e231366d483f839237/packages/domains/terminal/src/server/agents/claude-code-adapter.ts#L65-L82) shows the latter. The existing `sessions.conversation.fork` filter keeps its message-specific meaning.
- **Staging.** The original `git.changes.stage` filter requires a choice of files or edits. We withdrew claims supported only by automatic staging or an internal index operation. New columns distinguish [staging an entire checkout for a snapshot](https://github.com/barantutal/AgentVan/blob/2d32d299ba49341b76e14405722eaf57a8c2381f/apps/daemon/src/orchestration/workspace.ts#L45-L62) and [staging an individual hunk in Ordewell](https://github.com/ordewell/ordewell/blob/a621f40d6ede91c2c6ab3178e7140021811d8860/packages/desktop/src/renderer/views/checkout/CheckoutDiff.tsx#L174-L190).
- **Parallel work.** A concurrency limit, running multiple sessions and comparing attempts are separate requirements. [Shift’s Arena plan](https://github.com/chen9965/shift/blob/775136b4298cf15411d96376f4d31441648fff1f/src/server/team-plan.ts#L436-L479) assigns independent reviews and asks a judge to select a result from three candidates.

## Evidence and limits

We checked the previous manifest’s 1,470 files against their recorded checksums. Of the 170 earlier reviews, 134 moved to a new commit. We compared cited ranges, relocated unchanged code and reviewed changed implementations. For the other 36, the original inspection date stays in place and rechecked findings carry their own dates. Across the earlier tools, 2,295 additional tool and feature combinations gained affirmative evidence and 36 lost their previous match. Missing evidence remains unknown.

| Previous match | Withdrawn | What the cited code showed |
| --- | ---: | --- |
| Select files or changes to stage | 15 | Automatic staging or internal Git operations. Ten of these tools have evidence for staging the whole checkout, including [Codeg’s commit step](https://github.com/spacering-net/codeg/blob/0a8f779f7c113af9b672a4890b844ee91c1df6e5/src-tauri/crates/codeg-work/src/work_task/git.rs#L147-L163). |
| List changed files | 12 | A flag or count indicating uncommitted changes, without a list of files. |
| Branch at a specific message | 7 | All seven can branch a saved conversation. The code only identified the session. |
| Inspect line changes | 2 | File names, change types or line counts without the patch. |

The [updated manifest](../data/audit-manifest.json) covers 4,353 files across 240 reviews, including inactive projects. We verified the file hashes and line counts and inspected code without running third-party projects. Coverage varies by project, agent, platform and configuration.

We checked source versions against default-branch heads at 11:01 UTC. The published data also incorporates the 13:10 UTC activity refresh for the 170 earlier reviews. In 46 repositories the branch advanced between checks. Their evidence links still point to the inspected commits.

Activity covers 24 November through 21 December, the 28 complete UTC days before the snapshot. We verified 19 additional npm package mappings. The published data includes npm download counts for 55 projects and stable-release asset counts for 157. These measures can overlap and include repeat downloads.

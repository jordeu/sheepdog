# Catalog expansion on 16 December 2026

The directory grew from 16 to 163 active listings. We added 152 reviewed projects, including [Kamacu](https://github.com/jordeu/kamacu), and retained 11 previous entries. Five older projects had no default-branch commit in the preceding 30 days. Their reviews remain in the maintainer data so a later check can restore them.

## Discovery

We started with the original orchestration landscape and seven public directories.

- [Agent Orchestrators by andyrewlee](https://github.com/andyrewlee/awesome-agent-orchestrators)
- [Agent Clients by 1shiharat](https://github.com/1shiharat/awesome-agent-clients)
- [Agent Clients by arach](https://github.com/arach/awesome-agent-clients)
- [CLI Coding Agents](https://github.com/bradAGI/awesome-cli-coding-agents)
- [Software Factories](https://github.com/varun1505/awesome-software-factories)
- [AI Agent Orchestrators](https://github.com/jellydn/awesome-ai-agent-orchestrators)
- [Agent Orchestration](https://github.com/anhermon/awesome-agent-orchestration)

We also ran 23 GitHub repository searches for combinations of coding agents, Claude Code, Codex, worktrees, parallel sessions, dispatch, orchestration, terminal managers, dashboards, boards, remote access and notifications. Searches sampled up to 100 public repositories per query, ordered by stars, with recent pushes as a discovery hint. We combined these results with directory links, followed repository renames and removed duplicates.

We screened metadata for 3,001 public repositories with a default branch. At the initial screening, 2,319 showed a recent default-branch commit. This pool included directories, unrelated projects and general frameworks. We chose candidates for source review across different workflows, platforms and levels of popularity. The published list is a curated sample. A repository with zero stars can qualify.

## Admission and evidence

1. Anyone must be able to download and inspect the implementation. Documentation or a landing page alone cannot establish what the software does. The license is recorded separately. For client integrations the evidence describes what the client requests, with host requirements noted.
2. The latest default-branch commit must be no more than 30 × 24 hours old at the catalog check. The committer timestamp is used. Merges and automated commits count. Stars, release dates, issue traffic and pushes to other branches do not decide eligibility.

For each new listing we inspected implementation files at a full commit SHA. We used upstream setup instructions, installers, package manifests or build definitions to check compatibility. The [source manifest](../data/audit-manifest.json) records paths, line counts and SHA-256 digests. We checked 1,399 pinned files across 168 reviews, including 1,360 files for the 163 active entries. No third-party project was executed during the audit.

The active catalog contains 1,391 individual findings across 157 positively verified features. Review depth varies. A missing finding is unknown. A low count can reflect the scope of the inspection. Follow the evidence links before relying on a particular deployment or combination of features.

## Activity and distribution

The activity charts cover 18 November through 15 December 2026, the 28 complete UTC days before the snapshot. The refresh reads each history at a fixed default-branch head, independently of the commit used for feature evidence. Participant counts depend on the author accounts linked by GitHub. Missing author associations and automated accounts can affect these totals.

We verified 29 additional npm package names against the projects’ installation instructions and the repositories in the registry metadata. The snapshot reports npm counts for 35 active projects and downloads of recognized stable release assets for 109. Some projects have both. The measures overlap and neither represents unique users.

The [maintenance guide](../README.md#catalog-maintenance) explains how to propose a project, verify a finding and refresh the published list.

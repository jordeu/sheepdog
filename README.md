# Sheepdog

[Browse the live directory](https://jordeu.github.io/sheepdog/) · [Compare tools](https://jordeu.github.io/sheepdog/#/browse?view=matrix) · [Find a tool](https://jordeu.github.io/sheepdog/#/choose)

Sheepdog helps developers choose tools for coordinating coding agents. It pairs a searchable, alphabetically ordered directory with a ranked feature guide, project activity and side-by-side comparisons. The catalog covers open-source and source-available projects. Each entry links to its license, inspected source and setup requirements.

We list tools with **publicly downloadable implementation code** and **a default-branch commit within the last 30 days** at the recorded check. Any license qualifies. There is no minimum number of stars, downloads or human contributors. [Suggest a tool on GitHub](https://github.com/jordeu/sheepdog/issues/new?template=add-tool.yml) with the source repository URL.

## Try it locally

Use Node.js 24 or later. Production uses static HTML, CSS and JavaScript. No server API, external fonts or browser credentials are required.

```sh
npm ci
npm run validate
npm test
npm run build
npm run dev
```

Open [the directory](http://127.0.0.1:8766/). Run `npm run build` again after edits. The preview serves `dist/`.

| You want to… | Try this local view |
| --- | --- |
| Inspect Kamacu’s board, attention inbox and Git worktrees | [Kamacu](http://127.0.0.1:8766/#/tool/kamacu) |
| Discover common capabilities or explore less familiar ones | [Ranked feature guide](http://127.0.0.1:8766/#/features) |
| Know when an agent needs approval | [Catch blockers](http://127.0.0.1:8766/#/features?workflow=alerts) |
| Find an attention inbox and isolated Git worktrees together | [Select multiple features](http://127.0.0.1:8766/#/features?pick=workspaces.runtime.worktree&pick=attention.channels.inbox) |
| See which tools support inboxes, mobile push or both | [Feature matrix by confirmed matches](http://127.0.0.1:8766/#/browse?view=matrix&matrixFeature=attention.channels.inbox&matrixFeature=attention.channels.push&mostMatches=1) |
| See how two implementations differ | [Kandev and Orchestrator.inc with explanations](http://127.0.0.1:8766/#/compare?compare=kandev&compare=agent-orchestrator&explain=1) |
| Compare community participation and release frequency | [Activity by GitHub participants](http://127.0.0.1:8766/#/browse?view=activity&sort=participants&dir=desc) |
| Get a shortlist for a particular setup | [Seven-step chooser](http://127.0.0.1:8766/#/choose) |

Hash routes preserve searches, conditions, selections and comparisons. A link can be opened in a fresh tab without server rewrites. The browser only needs a network connection for external links and the initial site load. The [methodology](http://127.0.0.1:8766/#/methodology) includes downloadable catalog and feature definitions.

### Browser checks

```sh
npx playwright install chromium firefox webkit
npm run test:browser -- --browser=all
```

The default browser command runs Chromium. Playwright starts the preview when necessary. The suite covers desktop and phone layouts, the feature guide and examples, evidence and setup, filters, chooser results, comparisons, back navigation and deployment under a subpath.

## How to read the results

The [16 December 2026 expansion](research/catalog-expansion.md) brought the directory to 163 tools. Their source inspections recorded 1,391 findings with confirmed implementations of 157 distinct features. These totals change with each refresh. The broader vocabulary includes 331 features across 18 topics and 43 subgroups. The picker can also show definitions that still need verification.

The directory shows 25 tools at a time. The chooser shows eight cards at a time in each of the confirmed and possible lists. Use a range selector to jump to another group or show the entire list. Filters, counts, rankings and ordering use the complete set of matching entries. Comparison selections persist across ranges.

- **Feature guide.** Each tool counts once per verified feature, even when it offers several implementations. Order by frequency in either direction or alphabetically. “Maintained tools only” recalculates both the counts and denominator. Low counts can reflect incomplete evidence. Six task guides combine features in worked examples.
- **Directory.** Search names, aliases, agents or features. Choose a group to accept any confirmed descendant, or select individual requirements. Strict filters exclude unknowns. Directory filters combine across groups and allow any value within a group, except that every selected agent must be supported. Features can match all or any selected requirements.
- **Feature matrix.** Directory filters determine which tools appear. “Choose features” changes the columns independently. This keeps partial matches visible. “Most matches first” counts all selected columns, including later pages, and uses the directory sort for ties. Select any cell for evidence.
- **Tool pages.** Similar tools are ordered by the number of individually verified features in common, then name. Check the setup and scope of each implementation before treating two tools as interchangeable.
- **Comparison.** Select two to four tools and switch between features, activity and compatibility. On phones, switch between pairs. The shared count refers to the tools currently visible. Use “Explain features” for definitions, or expand an implementation for conditions and source links.
- **Chooser.** Confirmed matches appear first. Other suggestions explain missing and unverified requirements separately. Intended task helps order tools without adding mandatory filters. Stars have no effect. Archived and unmaintained entries are optional. Transferring answers opens a fresh directory search. Autonomy remains in the chooser.

### Conditions and saved links

A subgroup such as `any:attention.channels` is one requirement. Selecting a child refines its ancestor and retains the conditions. Selecting a parent clears narrower selections in that branch. Siblings remain independent.

A single recorded implementation must satisfy every condition on one requirement. A phone push for approvals plus a separate desktop alert for failures cannot establish mobile push for failures. An omitted or malformed condition in the evidence cannot establish a requested restriction. Invalid saved conditions stay unverified until explicitly corrected or cleared.

Directory conditions use URL-encoded JSON in `featureScopes`. The chooser uses `mustHave`, `chooseFeatureMode` and `chooseFeatureScopes`. The original nine broad checks in `tool.features` remain available for saved links and are evaluated independently. A broad check such as `attention` cannot establish a specific descendant.

## Activity and adoption signals

The catalog stores snapshots. The browser never calls the GitHub or npm APIs to load a view. Comparable active user counts are unavailable.

| Signal | Interpretation |
| --- | --- |
| Stars and forks | Cumulative GitHub interest and repository copies. |
| GitHub participants | Distinct GitHub accounts that authored a commit or opened an issue or pull request in 28 days. Each linked user ID counts once. Bot accounts and unlinked authors are excluded. People who only use the software are invisible. |
| Active days and commits | Days with at least one default-branch commit, and distinct commits, including merges and automation. Each bar is one UTC day, scaled relative to that repository’s busiest day. |
| Releases | Published releases during the window, including prereleases. A bare tag does not count. The latest published release and branch head can be newer than the chart. |
| npm downloads | Downloads in 28 days for the named package, when identified in the project’s install instructions and checked against its package metadata. |
| Binary downloads | Recognized installers and archives attached to the latest stable GitHub release, counted since publication. Release ages and distribution channels differ. |

Activity uses the 28 complete UTC days before the snapshot. The refresh pins commit pagination to the fetched default-branch head and groups by committer date. Statistics cover the whole repository. Automated and repeat downloads can inflate totals. Keep distribution channels separate. Missing metrics sort last, including when descending.

To refresh, set `GITHUB_TOKEN` or `GH_TOKEN` in the environment. The full refresh requires authenticated GitHub GraphQL access. The existing GitHub Actions workflow supplies its own token. Building and browsing the checked-in snapshot work offline.

```sh
npm run refresh:metrics
npm run validate
npm test
npm run build
```

The refresh checks every reviewed repository, including inactive ones. It confirms public access to a nonempty implementation file at the inspected commit, then reads the latest default-branch commit. A commit exactly 30 days old qualifies. Automated commits and merges count. The 28-day charts use complete days, so a tool can qualify and have zero days on the chart.

GitHub GraphQL supplies repository metadata, commits, issues and pull requests in batches. The REST API supplies releases and assets. GitHub credentials stay in the refresh process. Requests for npm figures are unauthenticated. A chart failure retains the previous figures and timestamp, even if the repository head changed. A transient lookup failure retains the dated source check, still subject to the 30-day cutoff. A total lookup failure leaves the catalog unchanged.

The source file `data/catalog.json` contains both `tools` and `dormant`. Inactive reviews remain available to the maintainer. A later successful refresh can return them to the directory without moving their source pins. The build evaluates eligibility at `activityCheckedAt`, recalculates the visible audit totals, and omits dormant records from both the page and its JSON download. Run the refresh to advance the cutoff on a standalone deployment.

## Catalog maintenance

[Suggest a tool](https://github.com/jordeu/sheepdog/issues/new?template=add-tool.yml) with its repository URL or [correct an entry](https://github.com/jordeu/sheepdog/issues/new?template=correction.yml) with links to the implementation. The maintainer reviews and applies changes. Use full URLs for GitHub issues and pull requests.

OSI approval is a filterable property. A plugin can require a proprietary host. Inspect the license at the chosen commit, including component-specific terms. When only a client is public, identify which actions require a separate host.

1. Inspect upstream code at a full commit SHA. Record the repository, license path, compatibility, categories, installation requirements and known limitations in `data/catalog.json`. Set `sourceAvailable` only after locating public implementation code and run the metrics refresh to check eligibility.
2. Cite implementation code for integrations and feature claims. Platform support can cite upstream build files or setup documentation. The catalog records source inspection separately from runtime testing.
3. Add source paths, commit hashes, line counts and SHA-256 checksums to `data/audit-manifest.json`. To verify a pinned file, compare the raw bytes at `https://raw.githubusercontent.com/<owner>/<repo>/<commit>/<path>` with the recorded checksum.
4. For additional inspections at an existing commit, preserve the original `tool.audit.date` and set `checkedAt` on new or rechecked findings. Update the audit totals and `extendedAt` in the catalog and manifest. Moving a pin requires rechecking the evidence at the new commit.
5. Update verified highlights and examples if applicable. Run validation, unit tests, the build and relevant browser tests.

The version 2 catalog stores `tool.capabilities` as a sparse map from stable IDs to arrays of facts. Use `yes` for evidence of support and `no` only for explicit evidence of absence under the stated conditions. Leave uninspected cases unknown. A group is confirmed when a descendant satisfies the conditions and unavailable only when all descendants are explicitly ruled out.

A sample record illustrates the schema.

```json
{
  "attention.channels.os": [{
    "status": "yes",
    "summary": "A desktop notification opens the waiting task.",
    "implementation": "builtin",
    "conditions": ["Requires browser permission and a hidden tab."],
    "scope": { "trigger": ["approval"], "action": ["open"] },
    "evidence": [{ "path": "path/to/implementation.ts", "line": 80, "end": 93 }]
  }]
}
```

The example is illustrative. Actual paths must match the source manifest. Implementation types distinguish built-in, first-party or third-party add-ons, host features and custom integrations. Scope can constrain the agent, host OS, runtime, notification trigger and action. Reserve `*` for verified universal support. Record maturity and whether a feature is enabled by default where relevant.

## Code map

- `site/index.html` and `site/assets/` contain the template, dark interface, SVG assets and self-hosted Inter and Source Serif 4 fonts. Font licenses are included under `site/assets/fonts/`.
- `model.js`, `capabilities.js` and `taxonomy.js` define URL state, filtering, matching, metric sorting and the feature vocabulary.
- `discovery.js` defines task examples, feature search, rankings, highlights, related capabilities and alternatives.
- `app.js`, `catalog-views.js`, `comparison.js`, `feature-picker.js` and `ui.js` render the interface and handle navigation and interaction.
- `scripts/` holds validation, the build, preview server and metrics refresh. `tests/` includes data, model and browser checks.
- `design/` and `research/` contain the earlier brand studies and inspection notes.

## Static deployment

Publish `dist/` under a URL with a trailing slash. The build embeds catalog data in HTML and emits `data/catalog.json`, `data/features.json` and relative assets. It works under `/sheepdog/` without a base URL change.

The [Pages workflow](.github/workflows/pages.yml) publishes [Sheepdog](https://jordeu.github.io/sheepdog/) on pushes to `main`. You can also run it manually from `main` in GitHub Actions. The checks workflow includes Chromium. The metrics workflow is configured for 05:23 UTC daily and requires repository write access. It commits the snapshot and deploys its own validated build.

## License

Sheepdog is available under the [MIT License](LICENSE). The bundled [Inter](site/assets/fonts/inter-LICENSE.txt) and [Source Serif 4](site/assets/fonts/source-serif-4-LICENSE.txt) fonts use the SIL Open Font License 1.1. Projects listed in the directory retain their own licenses.

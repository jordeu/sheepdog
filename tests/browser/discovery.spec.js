import { test, expect } from '@playwright/test';
import { tools, firstPageCount, matches } from './catalog.js';
import { rankFeatures, alternatives, EXAMPLES } from '../../site/assets/discovery.js';
import { filterTools, parseRoute, sortTools } from '../../site/assets/model.js';
import { capabilityResult } from '../../site/assets/capabilities.js';

const tool = (id) => tools.find((t) => t.id === id);
const worktree = 'workspaces.runtime.worktree';
const inbox = 'attention.channels.inbox';
const push = 'attention.channels.push';
const ranked = rankFeatures(tools);
// Quick comparison is available only for two to four matches in the current snapshot.
const alertForComparison = ranked.find((row) => {
  if (!row.id.startsWith('attention.')) return false;
  const count = row.tools.filter((t) => capabilityResult(t, worktree).status === 'yes').length;
  return count >= 2 && count <= 4;
}).id;
const comparisonQuery = 'features=' + worktree + '&features=' + alertForComparison;
const paired = matches(comparisonQuery);
const pick = (page, id) => page.locator(`[data-guide-pick="${id}"]`);
const row = (page, id) => page.locator(`li[data-ranked="${id}"]`);
const noOverflow = async (page) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize().width
  );
};

test('home ranking leads to the guide, filtering by task, active projects and frequency', async ({
  page
}) => {
  await page.goto('/');
  const links = page.locator('.mini-ranking li a');
  await expect(links).toHaveCount(4);
  for (const [i, r] of ranked.slice(0, 4).entries()) {
    await expect(links.nth(i)).toHaveAttribute('href', '#/feature/' + r.id);
    await expect(links.nth(i).locator('strong')).toHaveText(r.count + ' / ' + tools.length);
  }
  await page.locator('.mini-title a').click();
  await expect(page.locator('.ranking li')).toHaveCount(ranked.length);
  await page.locator('#workflow-alerts').click();
  await expect(page.locator('#workflow-alerts')).toHaveAttribute('aria-pressed', 'true');
  await expect(row(page, inbox)).toBeVisible();
  await expect(row(page, worktree)).toHaveCount(0);
  await page.locator('#guide-search').fill('push');
  await expect(row(page, inbox)).toHaveCount(0);
  await page.locator('#guide-active').check();
  await page.locator('#guide-order').selectOption('uncommon');
  await page.reload();
  const active = tools.filter((t) => t.status === 'active');
  const list = rankFeatures(active, { query: 'push', order: 'uncommon', workflow: 'alerts' });
  await expect(page.locator('.ranking li')).toHaveCount(list.length);
  await expect(page.locator('.ranking li').first()).toHaveAttribute('data-ranked', list[0].id);
  await expect(row(page, push).locator('.rank-meter strong')).toHaveText(
    `${list.find((r) => r.id === push).count} / ${active.length} tools`
  );
  await row(page, push).locator('.rank-meter').click();
  await expect(page.locator('.filter-chips')).toContainText('Maintained');
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(
    active.filter((t) => capabilityResult(t, push).status === 'yes').length
  );
});

test('task examples use live matches, including the exact event and action for desktop alerts', async ({
  page
}) => {
  for (const [id, example] of Object.entries(EXAMPLES)) {
    await page.goto(
      '/#/features?workflow=' +
        id +
        '&maintained=1&pick=attention.channels.inbox&combine=any&q=old&show=different'
    );
    const card = page.locator('.workflow-example');
    await expect(card).toContainText(example.goal);
    await expect(card.locator('.example-features a')).toHaveCount(example.features.length);
    await card.locator('.button').click();
    const state = parseRoute(new URL(page.url()).hash);
    expect(state.filters.features).toEqual(example.features);
    expect(state.featureScopes).toEqual(example.scopes || {});
    expect(state.filters.status).toEqual(['active']);
    expect(state.featureMode).toEqual('all');
    expect(state.q).toEqual('');
    const results = filterTools(tools, state);
    expect(results.length).toBeGreaterThan(0);
    if (results.length >= 2 && results.length <= 4) {
      expect(state.compare).toEqual(results.map((t) => t.id));
      await expect(page.locator('#explain-features')).toBeChecked();
      await expect(page.locator('.desktop-compare-table .comparison-section').first()).toContainText(
        'Your requirements'
      );
    } else await expect(page.locator('.tool-table tbody tr')).toHaveCount(firstPageCount(results.length));
    if (id === 'alerts') {
      const where = { trigger: 'approval', action: 'open' };
      const expected = tools.filter(
        (t) =>
          t.status === 'active' &&
          example.features.every((key) => capabilityResult(t, key, where).status === 'yes')
      );
      expect(results.map((t) => t.id)).toEqual(expected.map((t) => t.id));
      const requirements = state.page === 'compare'
        ? page.locator('.desktop-compare-table .comparison-row').first()
        : page.locator('.filter-chips');
      await expect(requirements).toContainText('Needs approval');
      await expect(requirements).toContainText('Open task');
      expect(state.featureScopes['attention.channels.os']).toEqual(where);
    }
    await page.goBack();
    await expect(page.locator('.guide-selection summary')).toHaveText('1 selected');
    await expect(page.locator('#guide-mode')).toHaveValue('any');
  }
});

test('pick features across topics and compare the matches directly with their requirements first', async ({
  page
}) => {
  await page.goto('/#/features?q=previous');
  await pick(page, worktree).check();
  await page.locator('#topic-attention').click();
  await pick(page, alertForComparison).check();
  const group = page.locator('.guide-selection');
  await expect(group.locator('summary')).toHaveText('2 selected');
  await expect(group.locator('[role=status]')).toHaveText('View ' + paired.length + ' tools');
  await page.reload();
  await expect(pick(page, alertForComparison)).toBeChecked();
  await group.locator('.quick-compare').click();
  await expect(page.locator('.desktop-compare-table .comparison-section').first()).toContainText(
    'Your requirements'
  );
  await expect(page.locator('.desktop-compare-table thead .tool-name')).toHaveText(
    paired.map((t) => t.name)
  );
  await page.goBack();
  await page.locator('#guide-mode').selectOption('any');
  await group.locator('[role=status] a').click();
  await expect(page.locator('.filter-chips')).toContainText('Features: ANY');
  await expect(page.locator('#search')).toHaveValue('');
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(
    firstPageCount(matches('featureMode=any&' + comparisonQuery).length)
  );
});

test('an empty combination explains recovery and allows individual picks to be removed', async ({ page }) => {
  const disjoint = ranked.find((row) => row.tools.every((t) => capabilityResult(t, inbox).status !== 'yes'));
  await page.goto('/#/features?pick=' + disjoint.id + '&pick=' + inbox);
  await expect(page.locator('.guide-selection')).toContainText('No matches');
  await page.locator('.guide-selection summary').click();
  await page.locator('[data-action=remove-guide-pick]').first().click();
  await expect(page.locator('.guide-selection [role=status] a')).toBeVisible();
  await page.locator('[data-action=clear-guide-picks]').click();
  await expect(page.locator('.guide-selection')).toHaveCount(0);
});

test('the matrix distinguishes bulk staging from selected changes and links to the hunk evidence', async ({
  page
}) => {
  const columns = ['git.changes.stage-all', 'git.changes.stage', 'git.changes.stage-hunk'];
  const path = '/#/browse?view=matrix&matrixFeature=' + columns.join('&matrixFeature=');
  const matrix = page.locator('.matrix-table');
  await page.goto(path + '&q=AgentVan');
  const snapshot = matrix.locator('[data-tool="agentvan"]');
  await expect(snapshot).toHaveCount(3);
  await expect(snapshot.nth(0)).toHaveClass(/yes/);
  await expect(snapshot.nth(1)).toHaveClass(/unknown/);
  await expect(snapshot.nth(2)).toHaveClass(/unknown/);
  await page.locator('#search').fill('Ordewell');
  const hunk = matrix.locator('[data-tool="ordewell"][data-requirement="git.changes.stage-hunk"]');
  await expect(hunk).toHaveClass(/yes/);
  await hunk.click();
  const dialog = page.locator('#evidence-dialog');
  await expect(dialog).toContainText('Ordewell');
  await expect(dialog.locator('a[href*="/blob/"]').first()).toHaveAttribute('href', /\/blob\/[0-9a-f]{40}\/.+#L\d+/);
});

test('guide matrix keeps partial matches, column drafts, and unknowns in comparisons', async ({ page }) => {
  const bestCoverage = (...ids) => {
    const counts = tools.map((t) => ids.filter((id) => capabilityResult(t, id).status === 'yes').length);
    return Math.max(...counts) + ' of ' + ids.length + ' confirmed';
  };
  await page.goto('/#/features?pick=' + inbox + '&pick=' + push);
  await page.locator('.guide-selection .matrix-link').click();
  const matrix = page.locator('.matrix-table');
  await expect(matrix.locator('tbody tr')).toHaveCount(firstPageCount());
  await expect(matrix.locator('thead a')).toHaveText(['Attention inbox', 'Mobile push']);
  await expect(matrix.locator('tbody tr').first().locator('.coverage')).toHaveText('0 of 2 confirmed');
  await page.locator('#matrix-order').check();
  await expect(matrix.locator('tbody tr').first().locator('.coverage')).toHaveText(bestCoverage(inbox, push));
  await page.locator('#matrix-columns').click();
  await page.locator('#matrix-search').fill('worktree');
  await page.locator('[data-matrix-feature="' + worktree + '"]').check();
  await expect(page.locator('#matrix-count')).toHaveText('3 selected');
  await page.locator('[data-action=apply-matrix-picks]').click();
  await page.reload();
  await expect(page.locator('#matrix-order')).toBeChecked();
  await expect(matrix.locator('thead a')).toHaveText(['Attention inbox', 'Mobile push', 'Git worktrees']);
  await expect(matrix.locator('tbody tr').first().locator('.coverage')).toHaveText(bestCoverage(inbox, push, worktree));
  await page.locator('#matrix-columns').click();
  await page.locator('[data-action=clear-matrix-picks]').click();
  await page.locator('[data-action=use-guide-picks]').click();
  await expect(page.locator('#matrix-count')).toHaveText('2 selected');
  await page.keyboard.press('Escape');
  await expect(matrix.locator('thead a')).toHaveCount(3);
  await page.locator('#tool-page').selectOption('all');
  await page.locator('#matrix-cezar').check();
  await page.locator('#matrix-agent-deck').check();
  await page.locator('.compare-tray .button').click();
  const firstSection = page.locator('.desktop-compare-table tbody').first();
  await expect(firstSection.locator('.comparison-section')).toContainText('Selected features');
  await expect(firstSection.locator('.comparison-row')).toHaveCount(3);
  await expect(firstSection.locator('.unknown')).toHaveCount(4);
});

test('mobile matrix can choose columns independently from the project filters', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/#/browse?view=matrix&status=active');
  const count = await page.locator('.mobile-matrix article').count();
  await page.locator('#matrix-columns').click();
  await page.locator('#matrix-search').fill('side by side');
  await page.locator('[data-matrix-feature="review.inspection.side-by-side"]').check();
  await page.locator('[data-action=apply-matrix-picks]').click();
  await noOverflow(page);
  await expect(page.locator('.mobile-matrix article')).toHaveCount(count);
  await expect(page.locator('.mobile-matrix .matrix-line')).toHaveCount(count);
  await expect(page.locator('.mobile-matrix .coverage').first()).toBeVisible();
  await page.locator('[data-action=all-matrix-columns]').click();
  await expect(page.locator('#matrix-topic')).toBeVisible();
  await noOverflow(page);
});

test('feature detail shows agent exclusions and scoped push conditions alongside pinned sources', async ({
  page
}) => {
  await page.goto('/#/feature/sessions.lifecycle.resume');
  const prowl = page.locator('.feature-tool').filter({ hasText: 'Prowl' });
  await expect(prowl).toContainText('explicitly reject the resume action');
  await expect(prowl).toContainText('Unavailable in this case');
  await page.goto('/#/feature/' + push);
  const card = page.locator('.feature-tool').filter({ hasText: 'Paseo' });
  await expect(card).toContainText('Failure');
  await expect(card).toContainText('Requires a registered device');
  await card.locator('details summary').first().click();
  await expect(card.locator('.evidence-list a').first()).toHaveAttribute(
    'href',
    /\/blob\/[0-9a-f]{40}\/.+#L\d+/
  );
  await expect(page.locator('.related .feature-icon').first()).toBeVisible();
  await page.getByRole('link', { name: 'View tools' }).click();
  await expect(page.locator('.tool-table .tool-name')).toContainText(['Paseo']);
  await expect(page.locator('.tool-table .highlights a').first()).toHaveAttribute(
    'href',
    new RegExp('feature/' + push)
  );
});

test('directory view changes preserve the comparison tray, scope and numeric ordering', async ({ page }) => {
  await page.goto('/#/browse?page=all&features=' + worktree);
  await page.locator('#desktop-kandev').check();
  await page.locator('#view-activity').click();
  await page.locator('#sort-participants').click();
  const expected = sortTools(
    filterTools(tools, parseRoute('#/browse?features=' + worktree)),
    'participants',
    'desc'
  );
  await expect(page.locator('.tool-table .tool-name')).toHaveText(expected.map((t) => t.name));
  await expect(page.locator('.tool-table tbody tr').first().locator('.col-participants')).toHaveText(
    expected[0].metrics.activity.participants.toLocaleString('en')
  );
  await expect(page.locator('.tool-table tbody tr').first().locator('.activity-chart rect')).toHaveCount(28);
  await page.locator('.metric-note summary').click();
  await expect(page.locator('.metric-note p')).toContainText('Active user counts are unavailable');
  await page.locator('#view-matrix').click();
  await expect(page.locator('#matrix-kandev')).toBeChecked();
  await expect(page.locator('.matrix-table th a').first()).toHaveText('Git worktrees');
  await expect(page.locator('.matrix-table tbody tr')).toHaveCount(expected.length);
  await page.locator('#matrix-next').click();
  await expect(page.locator('.pager span')).toContainText('6–10');
  await page.reload();
  await expect(page.locator('.pager span')).toContainText('6–10');
  await page.locator('#matrix-topic').selectOption('attention');
  await expect(page.locator('.pager span')).toContainText('1–5');
  await expect(page.locator('.matrix-table thead')).not.toContainText('Git worktrees');
  await page.locator('.matrix-table .matrix-mark.yes').first().click();
  await expect(page.locator('#evidence-dialog')).toBeVisible();
  await expect(page.locator('#evidence-dialog .evidence-list a').first()).toHaveAttribute(
    'href',
    /\/blob\/[a-f0-9]{40}\//
  );
  await page.keyboard.press('Escape');
  await page.locator('.matrix-table .matrix-mark.unknown').first().click();
  await expect(page.locator('#evidence-dialog')).toContainText('Unknown');
  await page.getByRole('link', { name: 'See all implementations' }).click();
  await expect(page.locator('.feature-page h1')).toBeVisible();
  await expect(page.locator('#evidence-dialog')).not.toBeVisible();
});

test('activity keeps download channels and dates separate and links to the measured distribution', async ({
  page
}) => {
  const { metrics } = tool('paseo');
  await page.goto('/#/browse?view=activity&q=paseo');
  const summary = page.locator('.tool-table .download-summary').first();
  await expect(summary).toContainText(metrics.npmDownloads.toLocaleString('en') + ' npm downloads · 28 days');
  await expect(summary).toContainText(
    metrics.binaryDownloads.toLocaleString('en') + ' binary downloads since'
  );
  await expect(summary.locator('[title]')).toHaveAttribute('title', metrics.binaryRelease);
  await page.setViewportSize({ width: 320, height: 740 });
  await noOverflow(page);
  await page.locator('.mobile-records .download-summary').first().click();
  await expect(page.locator('#activity h2')).toBeInViewport();
  await expect(page.locator('#activity')).toContainText(metrics.npmPackage);
  await expect(page.locator('#activity')).toContainText(metrics.binaryRelease);
  await noOverflow(page);
});

test('a tool exposes feature examples, alternatives, a direct comparison, and project activity', async ({
  page
}) => {
  await page.goto('/#/browse?q=kandev');
  await page.locator('.tool-table .more-features').first().click();
  await expect(page.locator('#verified-features h2')).toBeInViewport();
  await expect(page.locator('.detail-capability-group .group-preview').first()).toBeVisible();
  await page.locator('[data-jump=activity]').click();
  await expect(page.locator('#activity h2')).toBeInViewport();
  await expect(page.locator('#activity')).toContainText('GitHub participants');
  await expect(page.locator('#activity')).toContainText('npm downloads');
  await page.locator('[data-jump=similar]').click();
  const best = alternatives(tool('kandev'), tools)[0],
    item = page.locator('.alternative').first();
  await expect(item.locator('h3')).toHaveText(best.tool.name);
  await expect(item).toContainText(best.shared.length + ' shared');
  await item.locator('.pair-link').click();
  await expect(page.locator('.desktop-compare-table .tool-name')).toHaveText(['Kandev', best.tool.name]);
  await expect(page.locator('.desktop-count')).toHaveText(String(best.shared.length));
});

test('the comparison separates shared rows, differences, explanations, statistics and compatibility', async ({
  page
}) => {
  await page.goto('/#/compare?compare=kamacu&compare=kandev&compare=cezar');
  const table = page.locator('.desktop-compare-table');
  await page.locator('#explain-features').check();
  await expect(table.locator('.row-description').first()).toBeVisible();
  await page.locator('#shared-only').check();
  await expect(table.locator('.comparison-row')).toHaveCount(
    Number(await page.locator('.desktop-count').innerText())
  );
  await table.locator('.compare-evidence summary').first().click();
  await expect(table.locator('.compare-evidence[open] .evidence-list a').first()).toBeVisible();
  await page.locator('#explain-features').uncheck();
  await expect(table.locator('.compare-evidence[open]')).toHaveCount(1);
  await page.locator('#differences-only').check();
  await expect(page.locator('#shared-only')).not.toBeChecked();
  await page.locator('#tab-activity').click();
  await expect(table).toContainText('GitHub participants');
  await expect(table).toContainText('npm downloads');
  await expect(table).not.toContainText('Shared features');
  await page.locator('#tab-setup').click();
  await expect(table).toContainText('Supported agents');
  await page.reload();
  await expect(page.locator('#tab-setup')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#tab-features').click();
  await page.locator('#compare-topic').selectOption('git');
  await expect(table).toContainText('Git & branches');
  await expect(table).not.toContainText('Notification');
  await page.locator('#compare-search').fill('impossible-zzzz');
  await expect(table.locator('.compare-empty')).toBeVisible();
  await table.locator('[data-action=reset-compare-view]').click();
  await expect(page.locator('#compare-search')).toHaveValue('');
});

test('chooser comparisons keep their conditional requirements separate from existing filters', async ({
  page
}) => {
  const resume = 'sessions.lifecycle.resume';
  const scope = encodeURIComponent(JSON.stringify({ [resume]: { agent: 'antigravity' } }));
  await page.goto(
    '/#/choose?step=7&compare=prowl&compare=wake&features=' +
      worktree +
      '&mustHave=' +
      resume +
      '&chooseFeatureScopes=' +
      scope
  );
  await page.locator('.compare-tray .button').click();
  const table = page.locator('.desktop-compare-table');
  await expect(table.locator('.comparison-section').first()).toContainText('Chooser requirements');
  await expect(table.locator('.comparison-row').first()).toContainText('For coding agent: Antigravity CLI');
  await expect(table.locator('.comparison-row').first()).toContainText('Not implemented');
  await page.locator('.back-link').click();
  await expect(page.locator('.filter-chips')).toContainText('Separate Git worktree per task');
});

test('a searched or required agent is visible without expanding every row', async ({ page }) => {
  await page.goto('/#/browse?q=Pi');
  const found = tools.filter((t) => t.agents.some((a) => a.id === 'pi'));
  await expect(page.locator('.agent-list > span:first-child')).toHaveText(
    Array(firstPageCount(found.length)).fill('Pi')
  );
  await page.setViewportSize({ width: 390, height: 812 });
  await expect(page.locator('.mobile-agents').first()).toContainText('Agents Pi');
  await page.goto('/#/browse?agents=copilot');
  await expect(page.locator('.mobile-agents').first()).toContainText('Agents Copilot');
});

test('phone search and filters stay accessible down the list and return to the first result', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 812 });
  await page.goto('/#/browse');
  const records = page.locator('.mobile-records .mobile-record');
  await records.last().scrollIntoViewIfNeeded();
  await expect(page.locator('#search')).toBeInViewport();
  await page.locator('.mobile-filter-toggle').click();
  const category = page.locator('#filter-dialog [data-filter="categories"]').first();
  await category.locator('xpath=ancestor::details').locator('summary').click();
  await category.check();
  await page.locator('#filter-dialog [data-action="apply-filters"]').click();
  await expect(records.first()).toBeInViewport();
  await records.last().scrollIntoViewIfNeeded();
  await page.locator('#search').fill('Kandev');
  await expect(page).toHaveURL(/q=Kandev/);
  await expect(page.locator('#result-count')).toBeInViewport();
  await expect(page.locator('#search')).toBeFocused();
});

test('returning to a long guide restores position and sticky search can start a fresh query', async ({
  page
}) => {
  await page.goto('/#/features');
  const deep = page.locator('.ranking li h3 a').nth(65);
  await deep.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const y = await page.evaluate(() => window.scrollY);
  await deep.click();
  await expect(page.locator('.feature-page h1')).toBeVisible();
  await page.goBack();
  await expect(deep).toBeInViewport();
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThan(80);
  await page.locator('#guide-search').fill('side by side');
  await expect(row(page, 'review.inspection.side-by-side')).toBeInViewport();
  await expect(page.locator('#guide-search')).toBeFocused();
});

for (const width of [320, 390]) {
  test(
    'phone layout keeps both tool names visible, switches pairs and fits the guide at ' + width + 'px',
    async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      await page.goto('/#/features?pick=' + worktree + '&pick=' + alertForComparison);
      await noOverflow(page);
      await page.locator('.guide-selection summary').click();
      await expect(page.locator('.quick-compare')).toBeVisible();
      await noOverflow(page);
      await page.locator('.quick-compare').click();
      await expect(page.locator('.mobile-compare-table .tool-name')).toHaveText(
        paired.slice(0, 2).map((t) => t.name)
      );
      await page.goBack();
      await page.locator('.guide-selection [role=status] a').click();
      await expect(page.locator('.mobile-records')).toBeVisible();
      await page.locator('#view-matrix').click();
      await page.locator('.mobile-matrix .matrix-mark').first().click();
      await expect(page.locator('#evidence-dialog')).toBeVisible();
      await noOverflow(page);
      await page.getByRole('button', { name: 'Close evidence' }).click();
      await page.goto('/#/compare?compare=kandev&compare=paseo&compare=cezar&compare=t3code');
      await page.locator('#slot-1').selectOption('t3code');
      const table = page.locator('.mobile-compare-table');
      await expect(table.locator('thead .tool-name')).toHaveText(['Kandev', 'T3 Code']);
      await page.locator('#explain-features').check();
      await table.locator('.compare-evidence summary').first().click();
      await expect(table.locator('.value-pair').first().locator('td')).toHaveCount(2);
      await noOverflow(page);
      await page.evaluate(() => window.scrollTo(0, 1600));
      await expect(table.locator('thead th').first()).toBeInViewport();
      await expect(table.locator('thead th').last()).toBeInViewport();
      await page.reload();
      await expect(page.locator('#slot-1')).toHaveValue('t3code');
      await noOverflow(page);
    }
  );
}

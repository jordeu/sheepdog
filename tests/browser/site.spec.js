import { test, expect } from '@playwright/test';
import { firstPageCount, matches } from './catalog.js';

test('directory searches, filters, URL restore, and a zero-result recovery', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(firstPageCount());
  await page.getByRole('searchbox', { name: 'Search tools' }).fill('OMC');
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(firstPageCount(matches('q=OMC').length));
  await expect(page.locator('.tool-table')).toContainText('oh-my-claudecode');
  await page.locator('[data-feature-search="rail"]').fill('specified future time');
  await page.locator('.filter-rail input[data-feature="automation.triggers.once"]').check();
  await expect(page.getByRole('heading', { name: 'No tools meet all these requirements.' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('searchbox', { name: 'Search tools', exact: true })).toHaveValue('OMC');
  await expect(page.locator('.filter-rail input[data-feature="automation.triggers.once"]')).toBeChecked();
  await page.getByRole('button', { name: 'Reset search and filters' }).click();
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(firstPageCount());
  expect(errors).toEqual([]);
});

test('all metric columns can be shown and sorted, retaining state', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Columns' }).click();
  for (const key of ['created', 'commit', 'release']) await page.locator(`#column-dialog [data-column="${key}"]`).check();
  await page.getByRole('button', { name: 'Apply columns' }).click();
  await expect(page.locator('.tool-table th')).toHaveCount(8);
  await page.getByLabel('Sort tools by').selectOption('stars');
  await page.getByRole('button', { name: 'Sort descending' }).click();
  await expect(page.locator('.tool-table th[aria-sort="descending"]')).toContainText('GitHub stars');
  await page.reload();
  await expect(page.getByLabel('Sort tools by')).toHaveValue('stars');
  await expect(page.locator('.tool-table th')).toHaveCount(8);
});

test('attention notifications are filterable, explained, comparable, and selectable in the chooser', async ({ page }) => {
  await page.goto('/#/browse?features=attention');
  await expect(page.locator('.filter-rail input[data-feature="attention"]')).toBeChecked();
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(firstPageCount(matches('features=attention').length));
  await page.reload();
  await expect(page.locator('.filter-rail input[data-feature="attention"]')).toBeChecked();
  await page.locator('.tool-table .tool-name').filter({ hasText: 'Cezar' }).click();
  await page.locator('.legacy-audit > summary').click();
  const attention = page.locator('.feature').filter({ has: page.locator('summary', { hasText: 'Attention notifications' }) });
  await attention.locator('summary').click();
  await expect(attention).toContainText('Opt-in browser alerts');
  await expect(attention).toContainText('tab is hidden');
  await expect(attention.locator('a').first()).toHaveAttribute('href', /\/blob\/[a-f0-9]{40}\//);
  await page.goto('/#/compare?compare=cezar&compare=hcom');
  const row = page.locator('.desktop-compare-table tr').filter({ hasText: 'Original check: Attention notifications' });
  await expect(row).toContainText('Implemented');
  await expect(row).toContainText('Unknown');
  await page.goto('/#/choose?step=6&mustHave=attention');
  await page.getByLabel('Attention notifications', { exact: false }).check();
  await page.getByRole('button', { name: 'See my matches' }).click();
  await expect(page.getByRole('heading', { name: matches('features=attention&status=active').length + ' confirmed matches' })).toBeVisible();
});

test('tool detail shows pinned source evidence and restores directory search', async ({ page }) => {
  await page.goto('/#/browse?q=Kamacu');
  await page.locator('.tool-table .tool-name').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kamacu');
  await page.locator('[data-feature-node="detail-workspaces"] > summary').click();
  const feature = page.locator('[data-capability="workspaces.runtime.worktree"]');
  await feature.locator('summary').click();
  await expect(feature.locator('a')).toHaveAttribute('href', /\/blob\/[a-f0-9]{40}\/internal\/worktree\/worktree.go#L/);
  await expect(page.getByText('Runtime execution was not tested.')).toBeVisible();
  await page.getByRole('link', { name: 'Back to your directory' }).click();
  await expect(page.getByRole('searchbox', { name: 'Search tools', exact: true })).toHaveValue('Kamacu');
});

test('chooser separates confirmed and unverified requirements and restores answers', async ({ page }) => {
  await page.goto('/#/choose');
  await page.getByLabel('Delegate a goal to an agent team').check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Codex', { exact: true }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Linux', { exact: true }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Continue' }).click();
  await page.locator('[data-feature-search="chooser"]').fill('worktree');
  await page.locator('input[data-feature="workspaces.runtime.worktree"]').check();
  await page.locator('[data-feature-search="chooser"]').fill('worker dispatch');
  await page.locator('input[data-feature="tasks.planning.delegate"]').check();
  await page.getByRole('button', { name: 'See my matches' }).click();
  await expect(page.getByRole('heading', { name: 'Your shortlist, explained.' })).toBeVisible();
  const confirmed = page.locator('.recommendation').filter({ has: page.locator('.badge', { hasText: 'Confirmed match' }) });
  expect(await confirmed.count()).toBeGreaterThan(0);
  await expect(page.locator('.possible-group summary')).toContainText('possible');
  await page.locator('.possible-group summary').click();
  await page.locator('#possible-page').selectOption('all');
  await expect(page.locator('.possible-group')).toContainText('Unverified: Automatic worker dispatch');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your shortlist, explained.' })).toBeVisible();
  await page.getByRole('button', { name: 'Edit answer: Linux' }).click();
  await expect(page.getByLabel('Linux', { exact: true })).toBeChecked();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Your shortlist, explained.' })).toBeVisible();
});

test('comparison caps at four and supports differences and removal', async ({ page }) => {
  await page.goto('/');
  const checks = page.locator('.tool-table [data-compare]');
  for (let i = 0; i < 4; i++) await checks.nth(i).check();
  // This click is intentionally rejected by the four-tool limit.
  await checks.nth(4).click();
  await expect(page.getByRole('status').filter({ hasText: 'Compare up to four tools' })).toBeVisible();
  await expect(checks.nth(4)).not.toBeChecked();
  await page.getByRole('link', { name: 'Compare tools' }).click();
  await expect(page.locator('.desktop-compare-table thead th')).toHaveCount(5);
  const before = await page.locator('.desktop-compare-table tbody tr').count();
  await page.getByLabel('Show differences only').check();
  expect(await page.locator('.desktop-compare-table tbody tr').count()).toBeLessThan(before);
  await page.locator('.desktop-compare-table [data-action="remove-comparison"]').first().click();
  await expect(page.locator('.desktop-compare-table thead th')).toHaveCount(4);
});

test('dark-only appearance ignores browser preferences and a saved light theme', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('sheepdog-theme', 'light'));
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  await expect(page.getByLabel('Theme', { exact: true })).toHaveCount(0);
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(firstPageCount());
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
});

test('dark-only appearance works without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:8766/');
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  await expect(page.getByLabel('Theme', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'download the complete catalog and evidence' })).toBeVisible();
  await context.close();
});

test('mobile filtering is applied explicitly and a dismissed draft is retained', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/');
  await expect(page.locator('.tool-table-wrap')).toBeHidden();
  await expect(page.locator('.mobile-record')).toHaveCount(firstPageCount());
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  await page.locator('[data-feature-search="sheet"]').fill('worker dispatch');
  await page.locator('#filter-dialog input[data-feature="tasks.planning.delegate"]').check();
  await page.getByRole('button', { name: 'Close filters' }).click();
  await expect(page.locator('.mobile-record')).toHaveCount(firstPageCount());
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  await expect(page.locator('#filter-dialog input[data-feature="tasks.planning.delegate"]')).toBeChecked();
  await page.locator('#filter-dialog [data-action="apply-filters"]').click();
  await expect(page.locator('.mobile-record')).toHaveCount(firstPageCount(matches('features=tasks.planning.delegate').length));
  await expect(page.getByRole('button', { name: 'Remove Automatic worker dispatch filter' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('mobile comparison switches two selected tools without horizontal page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/compare?compare=kamacu&compare=hcom&compare=worktrunk');
  await expect(page.locator('.mobile-compare-table')).toBeVisible();
  await page.getByLabel('Left tool').selectOption('worktrunk');
  await expect(page.locator('.mobile-compare-table thead')).toContainText('Worktrunk');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('the build works under a GitHub Pages project subpath', async ({ page }) => {
  // Rewrite the subpath only at the test server boundary; asset URLs remain relative.
  await page.route('**/sheepdog/**', async route => {
    const url = new URL(route.request().url()); url.pathname = url.pathname.replace(/^\/sheepdog\//, '/');
    await route.fulfill({ response: await route.fetch({ url: url.href }) });
  });
  await page.goto('/sheepdog/');
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(firstPageCount());
  const response = await page.request.get('/data/catalog.json'); expect(response.ok()).toBe(true);
});

import { test, expect } from '@playwright/test';
import { catalog, tools, firstPageCount } from './catalog.js';
import { sortTools, PAGE_SIZE, MATCH_PAGE_SIZE, parseRoute, recommend } from '../../site/assets/model.js';
import { rankFeatures } from '../../site/assets/discovery.js';

const suggest = 'https://github.com/jordeu/sheepdog/issues/new?template=add-tool.yml';
const sorted = sortTools(tools, 'name', 'asc');

test('phone shortlists keep confirmed and possible ranges independent and comparisons survive a reload', async ({
  page
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  const hash = '#/choose?step=7&mustHave=workspaces.runtime.worktree';
  const matches = recommend(tools, parseRoute(hash).answers);
  await page.goto('/' + hash);
  const confirmed = page.locator('#confirmed-matches .recommendation');
  const possible = page.locator('#possible-matches .recommendation');
  await expect(confirmed).toHaveCount(MATCH_PAGE_SIZE);
  await expect(confirmed.first()).toContainText(matches.confirmed[0].tool.name);
  await confirmed.first().locator('[data-compare]').check();
  await page.locator('#confirmed-matches .bottom .next').click();
  await expect(page.locator('#confirmed-page')).toBeFocused();
  await expect(confirmed.first()).toContainText(matches.confirmed[MATCH_PAGE_SIZE].tool.name);
  await expect(confirmed.first().locator('h3')).toBeInViewport();
  await page.locator('[data-action="possible-matches"]').click();
  await expect(page.locator('#possible-summary')).toBeFocused();
  await expect(possible).toHaveCount(MATCH_PAGE_SIZE);
  await page.locator('#possible-page').selectOption('2');
  await expect(possible.first()).toContainText(matches.possible[MATCH_PAGE_SIZE].tool.name);
  await possible.first().locator('[data-compare]').check();
  await page.reload();
  await expect(page.locator('#confirmed-page')).toHaveValue('2');
  await expect(page.locator('#possible-page')).toHaveValue('2');
  await expect(possible.first()).toBeVisible();
  await expect(possible.first().locator('[data-compare]')).toBeChecked();
  await page.locator('#confirmed-page').selectOption('1');
  await expect(confirmed.first().locator('[data-compare]')).toBeChecked();
  await expect(page.locator('#possible-page')).toHaveValue('2');
  await page.locator('#possible-page').selectOption('all');
  await expect(possible).toHaveCount(matches.possible.length);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('landing page and published data use the same eligibility check and offer an issue link', async ({
  page
}) => {
  await page.goto('/');
  const visible = await page.locator('#catalog-data').evaluate((node) => JSON.parse(node.textContent));
  const downloaded = await (await page.request.get('/data/catalog.json')).json();
  expect(downloaded).toEqual(visible);
  expect(downloaded.dormant).toBeUndefined();
  expect(downloaded.tools.map((t) => t.id)).toEqual(tools.map((t) => t.id));
  expect(visible.activityCheckedAt).toEqual(catalog.activityCheckedAt);
  await expect(page.locator('.hero-copy')).toContainText('Explore ' + tools.length + ' tools');
  await expect(page.locator('.hero-copy')).toContainText('downloadable source code');
  await expect(page.locator('.hero-copy')).toContainText('last 30 days');
  await expect(page.locator('.suggest-tool')).toHaveAttribute('href', suggest);
  await page.locator('.hero-meta a').first().click();
  await expect(page.locator('article.prose')).toContainText('default branch');
  await expect(page.locator('article.prose')).toContainText('no minimum star count');
  await expect(page.locator('article.prose a').filter({ hasText: 'Suggest a tool' })).toHaveAttribute(
    'href',
    suggest
  );
});

test('compare across pages, restore a detail link and reset the range on a fresh search', async ({
  page
}) => {
  await page.goto('/');
  const names = page.locator('.tool-table .tool-name');
  await expect(names).toHaveText(sorted.slice(0, PAGE_SIZE).map((t) => t.name));
  await page.locator('.tool-table [data-compare]').first().check();
  await page.locator('.tool-pager.bottom .next').click();
  await expect(page).toHaveURL(/[?&]page=2/);
  await expect(page.locator('#tool-page')).toBeFocused();
  await expect(names.first()).toHaveText(sorted[PAGE_SIZE].name);
  await expect(names.first()).toBeInViewport();
  await page.locator('.tool-table [data-compare]').first().check();
  await names.first().click();
  await page.goBack();
  await expect(page.locator('#tool-page')).toHaveValue('2');
  await expect(page.locator('.tool-table [data-compare]').first()).toBeChecked();
  await page.locator('.compare-tray .button').click();
  await expect(page.locator('.desktop-compare-table thead .tool-name')).toHaveText([
    sorted[0].name,
    sorted[PAGE_SIZE].name
  ]);
  await page.goBack();
  await page.locator('#search').fill('Kamacu');
  await expect(names).toHaveText(['Kamacu']);
  await expect(page).not.toHaveURL(/[?&]page=2/);
  await page.locator('#search').fill('');
  await expect(names.first()).toHaveText(sorted[0].name);
  await expect(page.locator('.tool-table [data-compare]').first()).toBeChecked();
});

test('matrix counts use the entire selection and its rows and evidence follow the current range', async ({
  page
}) => {
  const feature = rankFeatures(tools)[0];
  await page.goto('/#/browse?view=matrix&matrixFeature=' + feature.id + '&page=2');
  const matrix = page.locator('.matrix-table');
  await expect(matrix.locator('thead th').last()).toContainText(feature.count + ' / ' + tools.length);
  const target = sorted[PAGE_SIZE];
  const mark = matrix.locator('tbody .matrix-mark').first();
  await expect(mark).toHaveAttribute('data-tool', target.id);
  await expect(mark).toHaveClass(new RegExp(feature.tools.includes(target) ? 'yes' : 'unknown|no'));
  await mark.click();
  await expect(page.locator('#evidence-dialog')).toContainText(target.name);
  await page.keyboard.press('Escape');
  await page.locator('#matrix-order').check();
  await expect(page.locator('#tool-page')).toHaveValue('1');
  await expect(matrix.locator('tbody .matrix-mark').first()).toHaveClass(/yes/);
  await page.locator('#tool-page').selectOption('all');
  await expect(matrix.locator('tbody tr')).toHaveCount(tools.length);
  await page.reload();
  await expect(page.locator('#tool-page')).toHaveValue('all');
});

test('phone ranges are usable at 320px and the final range and sorting keep all results available', async ({
  page
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const count = Math.ceil(tools.length / PAGE_SIZE);
  await page.locator('#tool-page').selectOption(String(count));
  const cards = page.locator('.mobile-records .mobile-record');
  await expect(cards).toHaveCount(tools.length - (count - 1) * PAGE_SIZE);
  await expect(cards.last()).toContainText(sorted.at(-1).name);
  await expect(page.locator('.tool-pager.bottom .next')).toBeDisabled();
  await page.locator('#sort-select').selectOption('stars');
  await expect(page.locator('#tool-page')).toHaveValue('1');
  await expect(cards).toHaveCount(firstPageCount());
  await page.locator('.sort-direction').click();
  await expect(cards.first()).toContainText(sortTools(tools, 'stars', 'desc')[0].name);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('.suggest-tool')).toBeVisible();
});

import { test, expect } from '@playwright/test';
import { firstPageCount, matches } from './catalog.js';
import { MATCH_PAGE_SIZE, PAGE_SIZE } from '../../site/assets/model.js';

const approvalCount = (action) => {
  const criteria = { 'attention.channels.os': { trigger: 'approval', action } };
  return firstPageCount(matches('features=attention.channels.os&featureScopes=' + encodeURIComponent(JSON.stringify(criteria))).length);
};
const failureScope = encodeURIComponent(JSON.stringify({ 'attention.channels.push': { trigger: 'failure' } }));
const failurePush = 'features=attention.channels.push&featureScopes=' + failureScope;
const leaf = (page, id, prefix = '.filter-rail') => page.locator(`${prefix} input[data-feature="${id}"]`);
const search = (page, context = 'rail') => page.locator(`[data-feature-search="${context}"]`);

test('feature families refine to precise leaves, with independent search and clear query chips', async ({ page }) => {
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.filter-rail .capability-group')).toHaveCount(18);
  await search(page).fill('notification');
  await leaf(page, 'any:attention').check();
  await expect(page.locator('.filter-chips')).toContainText('Any: Attention');
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(firstPageCount(matches('features=any:attention').length));
  await expect(page.locator('#result-count')).toContainText(matches('features=any:attention').length + ' tools');
  await search(page).fill('desktop');
  await leaf(page,'attention.channels.os').check();
  await expect(page.locator('.filter-chips')).not.toContainText('Any: Attention');
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(firstPageCount(matches('features=attention.channels.os').length));
  await page.reload();
  await expect(leaf(page,'attention.channels.os')).toBeChecked();
  await expect(page.getByRole('searchbox',{name:'Search tools',exact:true})).toHaveValue('');
  await page.getByRole('button',{name:'Remove OS/browser desktop notifications filter',exact:true}).click();
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(firstPageCount());
  expect(errors).toEqual([]);
});

test('specific requirements support ALL and ANY with URL restoration', async ({ page }) => {
  await page.goto('/#/browse?features=workspaces.runtime.worktree&features=coordination.messages.direct');
  const allCount = await page.locator('.tool-table tbody tr').count();
  await page.locator('[data-feature-mode="rail"]').selectOption('any');
  await expect(page.locator('.tool-table tbody tr')).not.toHaveCount(allCount);
  await expect(page.locator('.filter-chips')).toContainText('Features: ANY');
  await page.reload();
  await expect(page.locator('[data-feature-mode="rail"]')).toHaveValue('any');
  await expect(page.locator('.tool-table')).toContainText('Agent Deck');
});

test('scoped desktop notifications preserve trigger and action through reload', async ({ page }) => {
  await page.goto('/#/browse?features=attention.channels.os');
  await page.locator('.filter-rail .capability-scope > summary').click();
  await page.locator('[data-feature-scope="attention.channels.os"][data-scope-key="trigger"]').selectOption('approval');
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(approvalCount());
  await page.locator('[data-feature-scope="attention.channels.os"][data-scope-key="action"]').selectOption('open');
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(approvalCount('open'));
  await page.reload();
  await expect(page.locator('.filter-chips')).toContainText('Needs approval');
  await page.locator('.filter-rail .capability-scope > summary').click();
  await expect(page.locator('[data-feature-scope="attention.channels.os"][data-scope-key="action"]')).toHaveValue('open');
  await page.locator('[data-feature-scope="attention.channels.os"][data-scope-key="action"]').selectOption('reply');
  await expect(page.getByRole('heading',{name:'No tools meet all these requirements.'})).toBeVisible();
});

test('unverified vocabulary is optional, searchable and never a confirmed match', async ({ page }) => {
  await page.goto('/');
  await search(page).fill('visual workflow editor');
  await expect(leaf(page,'automation.engine.visual')).toHaveCount(0);
  await page.locator('[data-feature-all="rail"]').check();
  await expect(leaf(page,'automation.engine.visual')).toBeVisible();
  await leaf(page,'automation.engine.visual').check();
  await expect(page.getByRole('heading',{name:'No tools meet all these requirements.'})).toBeVisible();
  await page.goto('/#/choose?step=7&mustHave=automation.engine.visual');
  await expect(page.getByRole('heading',{name:'0 confirmed matches'})).toBeVisible();
  await expect(page.locator('.possible-group')).toContainText('Unverified:');
});

test('chooser transfers failure alerts to browsing without changing matches', async ({ page }) => {
  const expected = matches(failurePush + '&status=active').map((t) => t.name);
  expect(expected).toContain('Paseo');
  await page.goto('/#/choose?step=7&mustHave=attention.channels.push&chooseFeatureScopes=' + failureScope);
  await expect(page.locator('#confirmed-matches .recommendation h3')).toHaveText(expected.slice(0, MATCH_PAGE_SIZE));
  await page.getByRole('button',{name:'Browse these requirements'}).click();
  await expect(page.locator('.filter-chips')).toContainText('Failure');
  await expect(page.locator('.tool-table .tool-name')).toHaveText(expected.slice(0, PAGE_SIZE));
});

test('chooser distinguishes agent-specific resume support from exclusions', async ({ page }) => {
  const scopes = encodeURIComponent(JSON.stringify({'sessions.lifecycle.resume':{agent:'antigravity'}}));
  const results = matches('features=sessions.lifecycle.resume&featureScopes='+scopes);
  await page.goto('/#/choose?step=7&mustHave=sessions.lifecycle.resume&chooseFeatureScopes='+scopes);
  await expect(page.getByRole('heading',{name:results.length+' confirmed matches'})).toBeVisible();
  await expect(page.locator('#confirmed-matches')).toContainText('Wake');
  await page.locator('#possible-summary').click();
  await page.locator('#possible-page').selectOption('all');
  const prowl = page.locator('.possible-group .recommendation').filter({has:page.getByRole('heading',{name:'Prowl'})});
  await expect(prowl).toContainText('Missing: Resume a saved agent conversation');
  await page.getByRole('button',{name:'Browse these requirements'}).click();
  await expect(page.locator('.filter-chips')).toContainText('Antigravity CLI');
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(firstPageCount(results.length));
  await expect(page.locator('.tool-table .tool-name')).toContainText(['Wake']);
});

test('granular detail and comparisons expose implementation conditions and pinned evidence', async ({ page }) => {
  await page.goto('/#/tool/paseo');
  await page.locator('[data-feature-node="detail-workspaces"] > summary').click();
  const fact = page.locator('[data-capability="workspaces.provisioning.ignored"]');
  await fact.locator('summary').click();
  await expect(fact).toContainText('First-party add-on');
  await expect(fact).toContainText('worktree-include');
  await expect(fact.locator('a')).toHaveAttribute('href', /\/blob\/[a-f0-9]{40}\/.+#L/);
  await page.goto('/#/compare?compare=paseo&compare=worktrunk');
  const row=page.locator('.desktop-compare-table tbody tr').filter({hasText:'Selectively copy ignored/untracked setup files'});
  await expect(row).toContainText('First-party add-on');
  await expect(row).toContainText('Built in');
});

test('mobile feature search, conditions and apply retain a dismissed draft', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await page.getByRole('button',{name:'Filters',exact:true}).click();
  await search(page,'sheet').fill('desktop');
  await leaf(page,'attention.channels.os','#filter-dialog').check();
  await page.locator('#filter-dialog .capability-scope > summary').click();
  await page.locator('#filter-dialog [data-scope-key="trigger"]').selectOption('approval');
  await page.getByRole('button',{name:'Close filters'}).click();
  await expect(page.locator('.mobile-record')).toHaveCount(firstPageCount());
  await page.getByRole('button',{name:'Filters',exact:true}).click();
  await expect(leaf(page,'attention.channels.os','#filter-dialog')).toBeChecked();
  await expect(page.locator('#filter-dialog [data-scope-key="trigger"]')).toHaveValue('approval');
  await page.locator('#filter-dialog [data-action="apply-filters"]').click();
  await expect(page.locator('.mobile-record')).toHaveCount(approvalCount());
  await page.reload();
  await expect(page.locator('.mobile-record')).toHaveCount(approvalCount());
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('comparison applies the same scoped requirements as browsing and the chooser', async ({ page }) => {
  const scopes = encodeURIComponent(JSON.stringify({'attention.channels.push':{trigger:'failure'}}));
  await page.goto('/#/compare?compare=paseo&compare=t3code&compare=vicoa&features=attention.channels.push&featureScopes='+scopes);
  const row=page.locator('.desktop-compare-table tbody tr').filter({hasText:'Mobile push notifications'});
  await expect(row).toContainText('Notification trigger: Failure');
  await expect(row.locator('.status-text.yes')).toHaveText(['Implemented', 'Implemented']);
  await expect(row).toContainText('Unknown');
});

test('invalid shared conditions stay unverified until explicitly cleared', async ({ page }) => {
  await page.goto('/#/browse?features=attention.channels.os&featureScopes=broken');
  await expect(page.getByRole('heading',{name:'No tools meet all these requirements.'})).toBeVisible();
  const scope=page.locator('.filter-rail .capability-scope');
  await scope.locator('summary').click();
  await expect(scope).toContainText('Saved conditions could not be understood');
  await page.reload();
  await expect(page.getByRole('heading',{name:'No tools meet all these requirements.'})).toBeVisible();
  await scope.locator('summary').click();
  await scope.getByRole('button',{name:'Clear conditions',exact:true}).click();
  await expect(page.locator('.tool-table tbody tr')).toHaveCount(firstPageCount(matches('features=attention.channels.os').length));
});

test('refining a group preserves its conditions in the URL and results', async ({ page }) => {
  const scopes=encodeURIComponent(JSON.stringify({'any:attention.channels':{trigger:'failure'}}));
  await page.goto('/#/browse?features=any:attention.channels&featureScopes='+scopes);
  await search(page).fill('mobile push');
  await leaf(page,'attention.channels.push').check();
  await expect(page.locator('.filter-chips')).toContainText('Notification trigger: Failure');
  const expected = matches(failurePush).slice(0, PAGE_SIZE).map((t) => t.name);
  await expect(page.locator('.tool-table .tool-name')).toHaveText(expected);
  await page.reload();
  await expect(page.locator('.filter-chips')).toContainText('Notification trigger: Failure');
  await expect(page.locator('.tool-table .tool-name')).toHaveText(expected);
});

test('mobile condition edits preserve focus and filter-panel position', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/#/browse?features=attention.channels.os');
  await page.getByRole('button',{name:/^Filters/}).click();
  await page.locator('#filter-dialog .capability-scope > summary').click();
  const select=page.locator('#filter-dialog [data-scope-key="trigger"]');
  await select.focus();
  const scroll=await page.locator('#filter-dialog .dialog-body').evaluate(el=>el.scrollTop);
  await select.selectOption('approval');
  await expect(select).toBeFocused();
  const after=await page.locator('#filter-dialog .dialog-body').evaluate(el=>el.scrollTop);
  expect(Math.abs(after-scroll)).toBeLessThan(10);
  const mode=page.locator('[data-feature-mode="sheet"]');
  await mode.focus();await mode.selectOption('any');await expect(mode).toBeFocused();
});

test('explicitly closed selected groups stay closed after changing the match mode', async ({ page }) => {
  await page.goto('/#/browse?features=attention.channels.os');
  const group=page.locator('[data-feature-node="rail-attention"]');
  await expect(group).toHaveAttribute('open','');
  await group.locator(':scope > summary').click();
  await page.locator('[data-feature-mode="rail"]').selectOption('any');
  await expect(group).not.toHaveAttribute('open','');
});

test('reserved shared-link names cannot modify object prototypes or crash the chooser', async ({ page }) => {
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/#/choose?step=7&task=constructor');
  await expect(page.getByRole('heading',{name:'Your shortlist, explained.'})).toBeVisible();
  await page.goto('/#/browse?features=__proto__');
  await page.locator('.filter-rail .capability-scope > summary').click();
  await page.locator('.filter-rail [data-scope-key="agent"]').selectOption('codex');
  expect(await page.evaluate(()=>Object.hasOwn(Object.prototype,'agent'))).toBe(false);
  expect(errors).toEqual([]);
});

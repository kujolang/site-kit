import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function fixture(page, slug, enhanced = true) {
  await page.goto('/health');
  const markup = readFileSync(new URL(`../../components/${slug}/example.html`, import.meta.url), 'utf8');
  await page.setContent(`<!doctype html><html lang="en" data-theme="kujo-light"><head>
    <title>Movement controls</title><meta name="viewport" content="width=device-width">
    <link rel="stylesheet" href="/dist/sitekit.css"></head>
    <body><main><h1>Movement controls</h1>${markup}</main></body></html>`);
  if (enhanced) {
    await page.addScriptTag({ url: '/dist/modules/sortable-list.js' });
    await page.evaluate((id) => {
      window.movementRoot = document.querySelector('.sk-' + id);
      window.movement = window.SiteKitModules[id](window.movementRoot);
    }, slug);
  }
}

test('Sortable List provides focus-stable buttons and keyboard ordering', async ({ page }) => {
  await fixture(page, 'sortable-list');
  const list = page.getByRole('list', { name: 'Review queue' });
  const rows = list.locator(':scope > li');
  await page.getByRole('button', { name: 'Move Copy review up' }).press('Enter');
  await expect(rows.first()).toContainText('Copy review');
  const handle = page.getByRole('button', { name: 'Move Copy review with Alt and arrow keys' });
  await expect(handle).toBeFocused();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(rows.nth(1)).toContainText('Copy review');
  await expect(handle).toBeFocused();
  await expect(page.getByRole('status')).toContainText('position 2 of 3');
});

test('Sortable List supports pointer reordering without moving on pointer cancellation', async ({ page }) => {
  await fixture(page, 'sortable-list');
  const list = page.getByRole('list', { name: 'Review queue' });
  const rows = list.locator(':scope > li');
  const handle = page.getByRole('button', { name: 'Move Source check with Alt and arrow keys' });
  const start = await handle.boundingBox();
  const end = await rows.last().boundingBox();
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(end.x + end.width / 2, end.y + end.height - 6, { steps: 7 });
  await page.mouse.up();
  await expect(rows.last()).toContainText('Source check');
  const order = await page.evaluate(() => window.movement.state());
  expect(order[0].items).toEqual(['copy', 'publish', 'source']);
  const pointer = await handle.boundingBox();
  await page.mouse.move(pointer.x + pointer.width / 2, pointer.y + pointer.height / 2);
  await page.mouse.down();
  await page.mouse.move(0, 0, { steps: 5 });
  await page.mouse.up();
  await expect(rows.last()).toContainText('Source check');
});

test('Kanban Board emits cancelable proposals and updates counts in empty lanes', async ({ page }) => {
  await fixture(page, 'kanban-board');
  const done = page.getByRole('region', { name: 'Done' });
  await expect(done.getByText('No cards in Done.')).toBeVisible();
  await page.evaluate(() => {
    window.lastMove = null;
    window.movementRoot.addEventListener('sk:reorder:move', ({ detail }) => { window.lastMove = detail; });
    window.movementRoot.addEventListener('sk:reorder:beforemove', (event) => event.preventDefault(), { once: true });
  });
  const button = page.getByRole('button', { name: 'Move Approve layout to next column' });
  await button.click();
  await expect(done.getByText('No cards in Done.')).toBeVisible();
  await button.click();
  await expect(done.getByRole('heading', { name: 'Approve layout' })).toBeVisible();
  await expect(done.getByText('No cards in Done.')).toBeHidden();
  await expect(done.locator('[data-sk-reorder-count]')).toHaveText('1');
  expect(await page.evaluate(() => window.lastMove)).toMatchObject({
    id: 'layout', source: 'button', from: { list: 'review', index: 0 }, to: { list: 'done', index: 0 },
  });
  const handle = done.getByRole('button', { name: 'Move Approve layout with Alt and arrow keys' });
  await expect(handle).toBeFocused();
  await page.locator('html').evaluate((element) => { element.dir = 'rtl'; });
  await handle.press('Alt+ArrowRight');
  await expect(page.getByRole('region', { name: 'Review' }).getByRole('heading', { name: 'Approve layout' })).toBeVisible();
  await expect(done.getByText('No cards in Done.')).toBeVisible();
});

test('reorder instances preserve independent state and restore native controls on disposal', async ({ page }) => {
  await fixture(page, 'sortable-list', false);
  await page.addScriptTag({ url: '/dist/modules/sortable-list.js' });
  const state = await page.evaluate(() => {
    const root = document.querySelector('.sk-sortable-list');
    const clone = root.cloneNode(true);
    root.after(clone);
    const initialize = window.SiteKitModules['sortable-list'];
    const first = initialize(root);
    const second = initialize(clone);
    root.querySelector('[data-sk-reorder-item="copy"] [data-sk-reorder-move="up"]').click();
    const before = first.state();
    const independent = second.state();
    const repeated = initialize(clone) === second;
    first();
    first();
    return { before, independent, repeated, authoredControls: root.querySelector('[data-sk-reorder-controls]').hidden };
  });
  expect(state.before[0].items).toEqual(['copy', 'source', 'publish']);
  expect(state.independent[0].items).toEqual(['source', 'copy', 'publish']);
  expect(state.repeated).toBe(true);
  expect(state.authoredControls).toBe(true);
});

for (const slug of ['sortable-list', 'kanban-board']) {
  test(`${slug} remains readable before enhancement and reflows through approved themes`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await fixture(page, slug, false);
    await expect(page.getByRole('list').first()).toBeVisible();
    await expect(page.getByRole('button')).toHaveCount(0);
    await fixture(page, slug);
    for (const theme of ['kujo-light', 'kujo-dark', 'personal-dark']) {
      await page.locator('html').evaluate((element, value) => { element.dataset.theme = value; }, theme);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
    }
  });
}

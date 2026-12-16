import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

async function mount(page, names, enhancements = [], example = 'example') {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/health');
  const html = names.map(slug => readFileSync(`components/${slug}/${example}.html`, 'utf8')).join('');
  await page.setContent(`<!doctype html><html lang="en" data-theme="kujo-dark">
    <title>Compact components</title><meta name="viewport" content="width=device-width">
    <link rel="stylesheet" href="/dist/sitekit.css"><body><main style="padding:24px">${html}</main></body></html>`);
  for (const id of enhancements) {
    await page.addScriptTag({ url: '/dist/modules/' + id + '.js' });
    await page.evaluate(slug => {
      window['dispose-' + slug] = SiteKitModules[slug](document.querySelector('.sk-' + slug));
    }, id);
  }
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
}

test('compact calendar keeps weeks bounded and follows selected dates across layout changes', async ({ page }) => {
  await mount(page, ['calendar'], ['calendar']);
  const grid = page.locator('.sk-calendar__grid');
  await expect(grid.locator('[data-calendar-events="2"]')).toHaveCount(1);
  expect(await grid.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(await grid.locator('tbody tr').evaluateAll(rows => rows.every(row => row.clientHeight < 70))).toBe(true);
  const agenda = page.locator('.sk-calendar__agenda');
  await expect(agenda.getByRole('link', { name: 'Door measurement' })).toBeVisible();
  await grid.locator('[aria-pressed="true"]').press('ArrowRight');
  await expect(agenda).toContainText('No events scheduled');
  await grid.locator('[aria-pressed="true"]').press('ArrowRight');
  await expect(agenda).toContainText('Evening survey');
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(agenda).toHaveCount(0);
  await expect(grid.locator('[aria-pressed="true"]')).toHaveText('23');
  await expect(grid.locator('[aria-pressed="true"]')).toBeFocused();
  await page.evaluate(() => window['dispose-calendar']());
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('[data-calendar-render]')).toBeEmpty();
});

test('narrow records keep headers and labels, and wider records restore the table layout', async ({ page }) => {
  await mount(page, ['order-history', 'permission-matrix'], ['permission-matrix']);
  await expect(page.getByRole('columnheader', { name: 'Editor' })).toHaveCount(1);
  await expect(page.getByRole('checkbox', { name: 'Editor can publish reports' })).toBeVisible();
  await expect(page.locator('.sk-order-history__label').first()).toBeVisible();
  await expect(page.locator('.sk-permission-matrix__label').first()).toBeVisible();
  const amount = page.locator('.sk-order-history data').first();
  expect(await amount.evaluate(el => el.clientHeight <= parseFloat(getComputedStyle(el).lineHeight) + 1)).toBe(true);
  await page.setViewportSize({ width: 960, height: 844 });
  await expect(page.locator('.sk-order-history__label').first()).toBeHidden();
  await expect(page.locator('.sk-permission-matrix__label').first()).toBeHidden();
  await expect(page.locator('.sk-order-history tbody td').first()).toHaveCSS('display', 'table-cell');
});

test('wide tables scroll locally without fragmenting headings and process numbers stay inside their cards', async ({ page }) => {
  await mount(page, ['tree-grid', 'data-table', 'process-steps', 'menubar'], ['tree-grid', 'data-table']);
  for (const name of ['tree-grid', 'data-table']) {
    const scroll = page.locator('.sk-' + name + '__scroll');
    expect(await scroll.evaluate(el => el.scrollWidth > el.clientWidth && el.scrollWidth > 400)).toBe(true);
    expect(await scroll.locator('thead th').evaluateAll(cells => cells.every(cell => cell.clientHeight < 85))).toBe(true);
  }
  const spacing = await page.locator('.sk-menubar__bar').evaluate(bar =>
    bar.nextElementSibling.getBoundingClientRect().top - bar.getBoundingClientRect().bottom);
  expect(spacing).toBeGreaterThanOrEqual(12);
  await page.setViewportSize({ width: 960, height: 844 });
  await expect(page.locator('.sk-process-steps li').first()).toHaveCSS('list-style-position', 'inside');
});

test('choice rows and tag actions keep their mobile grouping', async ({ page }) => {
  const names = ['multi-select', 'tag-input'];
  await mount(page, names, names);
  const choices = page.locator('.sk-multi-select__option');
  expect(await choices.evaluateAll(labels => labels.every((label, index) => !index ||
    label.getBoundingClientRect().top >= labels[index - 1].getBoundingClientRect().bottom))).toBe(true);
  const tag = page.locator('.sk-tag-input__list li').first();
  const [edit, remove] = await tag.locator('button').evaluateAll(buttons => buttons.map(b => b.getBoundingClientRect().top));
  expect(edit).toBe(remove);
  expect(await tag.locator('span').evaluate(el => el.getBoundingClientRect().bottom)).toBeLessThan(edit);
});

test('choosing an offscreen document reveals the entire tab and cleans up its overflow indicator', async ({ page }) => {
  await mount(page, ['workspace-tabs'], ['workspace-tabs'], 'example-overflow');
  const track = page.locator('.sk-workspace-tabs__track');
  await expect(track).toBeVisible();
  const strip = page.getByRole('tablist');
  for (const direction of ['ltr', 'rtl']) {
    await page.locator('html').evaluate((el, dir) => { el.dir = dir; }, direction);
    for (const value of ['workspace-map', 'workspace-survey-6']) {
      await page.locator('[data-sk-workspace-jump]').selectOption(value);
      expect(await strip.evaluate(el => {
        const bounds = el.getBoundingClientRect();
        const tab = el.querySelector('[aria-selected=true]').getBoundingClientRect();
        return tab.left >= bounds.left - 1 && tab.right <= bounds.right + 1;
      })).toBe(true);
    }
  }
  await page.evaluate(() => window['dispose-workspace-tabs']());
  await expect(track).toHaveCount(0);
});

import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function fixture(page, slug, enhanced, example = 'example.html') {
  const content = readFileSync(new URL(`../../components/${slug}/${example}`, import.meta.url), 'utf8');
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="kujo-light"><head>
    <title>Inspector</title><meta name="viewport" content="width=device-width">
    <link rel="stylesheet" href="/dist/sitekit.css"></head>
    <body><main><h1>Inspector</h1>${content}</main></body></html>`);
  if (enhanced) {
    await page.addScriptTag({ url: '/dist/modules/tree-grid.js' });
    await page.evaluate(() => {
      window.treeRoot = document.querySelector('[data-sk-tree-grid]');
      window.tree = window.SiteKitModules['tree-grid'](window.treeRoot);
    });
  }
}

test('Property Grid uses native disclosure, validation, reset and readonly controls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await fixture(page, 'property-grid', false);
  const form = page.getByRole('form', { name: 'Publishing profile' });
  const name = form.getByRole('textbox', { name: 'Display name' });
  await expect(name).toHaveValue('Fieldwork notes');
  await name.fill('');
  expect(await name.evaluate((input) => input.validity.valueMissing)).toBe(true);
  await expect(form.getByRole('textbox', { name: 'Source revision' })).toHaveAttribute('readonly', '');
  await form.getByText('Delivery', { exact: true }).press('Enter');
  const limit = form.getByRole('spinbutton', { name: 'Items per summary' });
  await limit.fill('120');
  expect(await limit.evaluate((input) => input.validity.rangeOverflow)).toBe(true);
  await form.getByRole('checkbox', { name: 'Send reminders' }).uncheck();
  await form.getByRole('button', { name: 'Reset profile' }).click();
  await expect(name).toHaveValue('Fieldwork notes');
  await expect(limit).toHaveValue('12');
  await expect(form.getByRole('checkbox', { name: 'Send reminders' })).toBeChecked();
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
});

test('Tree Grid traverses branches, roves row focus, and keeps selection under collapse', async ({ page }) => {
  await fixture(page, 'tree-grid', true);
  const grid = page.getByRole('treegrid', { name: 'Documentation repository' });
  const guides = grid.locator('[data-tree-id="guides"]');
  const installation = grid.locator('[data-tree-id="installation"]');
  const deployment = grid.locator('[data-tree-id="deployment"]');
  const preview = grid.locator('[data-tree-id="preview"]');
  await expect(guides).toHaveAttribute('tabindex', '0');
  await guides.focus();
  await page.keyboard.press('ArrowRight');
  await expect(installation).toBeFocused();
  await page.keyboard.press('Space');
  await expect(installation).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown');
  await expect(deployment).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(deployment).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(preview).toBeFocused();
  await expect(preview).toHaveAttribute('aria-level', '3');
  await page.keyboard.press('ArrowLeft');
  await expect(deployment).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(preview).toBeHidden();
  await page.keyboard.press('Home');
  await page.keyboard.press('Enter');
  await expect(installation).toBeHidden();
  expect(await page.evaluate(() => window.tree.state())).toEqual({ expanded: [], selected: ['installation'] });
  await page.evaluate(() => window.tree());
  await expect(page.getByRole('treegrid')).toHaveCount(0);
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.locator('[data-tree-id="preview"]')).toBeVisible();
});

test('Tree Grid removes selection controls in browsing mode and supports mobile themes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await fixture(page, 'tree-grid', true, 'example-readonly.html');
  const grid = page.getByRole('treegrid');
  await expect(grid).toBeVisible();
  await expect(grid.getByRole('checkbox')).toHaveCount(0);
  await expect(grid.getByRole('columnheader', { name: 'Selection' })).toHaveCount(0);
  for (const theme of ['kujo-light', 'kujo-dark', 'personal-dark']) {
    await page.locator('html').evaluate((element, next) => { element.dataset.theme = next; }, theme);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
  }
});

test('Tree Grid announces selection and branch changes independently', async ({ page }) => {
  await fixture(page, 'tree-grid', false);
  await page.addScriptTag({ url: '/dist/modules/tree-grid.js' });
  const result = await page.evaluate(() => {
    const first = document.querySelector('[data-sk-tree-grid]');
    const second = first.cloneNode(true);
    first.after(second);
    const events = [];
    first.addEventListener('sk:tree-grid:toggle', ({ detail }) => events.push(detail));
    first.addEventListener('sk:tree-grid:selection', ({ detail }) => events.push(detail));
    const firstController = window.SiteKitModules['tree-grid'](first);
    const secondController = window.SiteKitModules['tree-grid'](second);
    first.querySelector('[data-tree-id="guides"] [data-sk-tree-toggle]').click();
    first.querySelector('[data-tree-id="glossary"] [data-sk-tree-select]').click();
    return { first: firstController.state(), second: secondController.state(), events };
  });
  expect(result).toEqual({
    first: { expanded: [], selected: ['glossary'] },
    second: { expanded: ['guides'], selected: [] },
    events: [{ id: 'guides', expanded: false }, { selected: ['glossary'] }],
  });
});

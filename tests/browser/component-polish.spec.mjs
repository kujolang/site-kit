import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

async function render(page, components, modules, width = 390) {
  await page.setViewportSize({ width, height: 844 });
  await page.goto('/health');
  const examples = components.map((id) => readFileSync(new URL(`../../components/${id}/example.html`, import.meta.url), 'utf8'));
  await page.setContent(`<!doctype html><html data-theme="kujo-light" lang="en"><head><title>Responsive components</title>
    <meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/dist/sitekit.css"></head>
    <body><main style="padding:var(--sk-space-6)">${examples.join('')}</main></body></html>`);
  for (const id of modules) await page.addScriptTag({ url: `/dist/modules/${id}.js` });
  await page.evaluate((names) => {
    for (const id of names) window.SiteKitModules?.[id]?.(document.querySelector('.sk-' + id));
  }, components);
}

test('workspace controls keep readable labels and a compact two-row status', async ({ page }) => {
  await render(page, ['toolbar', 'bottom-navigation', 'status-bar'], []);
  await page.getByText('More actions').click();
  const link = page.getByRole('link', { name: 'Read report notes' });
  await expect(link).toBeVisible();
  const lines = await link.evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return range.getClientRects().length;
  });
  expect(lines).toEqual(1);
  const status = await page.locator('.sk-status-bar').boundingBox();
  expect(status.height).toBeLessThan(125);
  const labels = await page.locator('.sk-bottom-navigation__link > span').evaluateAll((items) => items.map((item) => item.getBoundingClientRect().y));
  expect(Math.abs(labels[0] - labels[1])).toBeLessThan(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('three board lanes and the transfer columns align at tablet landscape size', async ({ page }) => {
  await render(page, ['kanban-board', 'transfer-list'], ['sortable-list', 'transfer-list'], 960);
  for (const selector of ['.sk-kanban-board__lane', '[data-transfer-search]', '[data-transfer-view]']) {
    const offsets = await page.locator(selector).evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)));
    expect(new Set(offsets).size).toBe(1);
  }
});

test('compact business and developer surfaces preserve values and disclosure access', async ({ page }) => {
  await render(page, ['shopping-cart', 'comparison-matrix', 'log-viewer', 'json-viewer', 'terminal-viewer', 'verification-gate'], ['log-viewer', 'verification-gate']);
  await expect(page.locator('.sk-comparison-matrix__plan').first()).toBeVisible();
  await expect(page.locator('[data-sk-log-message]').first()).toHaveText('Received three source records.');
  await expect(page.locator('[data-sk-log-source]').first()).toHaveText('import');
  await expect(page.locator('[data-sk-json-source]')).toBeHidden();
  await page.locator('.sk-json-viewer .sk-disclosure-trigger').click();
  await expect(page.locator('[data-sk-json-source]')).toBeVisible();
  await expect(page.locator('[data-sk-check]').first()).toHaveAttribute('data-status', 'blocked');
  expect((await page.locator('[data-sk-cart-quantity]').first().boundingBox()).width).toBeLessThanOrEqual(100);
  expect((await page.locator('[data-sk-terminal-copy]').boundingBox()).width).toBeLessThan(180);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

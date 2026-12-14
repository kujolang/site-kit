import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const html = (id) => readFileSync(new URL(`../../components/${id}/example.html`, import.meta.url), 'utf8');

async function fixture(page, ids) {
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en"><head><title>Domain contracts</title><link rel="stylesheet" href="/dist/sitekit.css"></head><body><main><h1>Domain contract examples</h1>${ids.map(html).join('')}</main></body></html>`);
}

test('cart estimates exact minor-unit totals and removes rows without authorizing payment', async ({ page }) => {
  await fixture(page, ['shopping-cart', 'payment-method']);
  await page.addScriptTag({ url: '/dist/modules/shopping-cart.js' });
  await page.evaluate(() => {
    const cart = document.querySelector('.sk-shopping-cart');
    cart.addEventListener('sk:cart-change', (event) => { window.lastCart = event.detail; });
    window.SiteKitModules['shopping-cart'](cart, { locale: 'en-US', discountMinor: '150' });
  });
  const total = page.locator('[data-sk-cart-total]');
  await expect(total).toHaveText('$29.00');
  await page.getByRole('spinbutton', { name: 'Journal quantity' }).fill('2');
  await expect(total).toHaveText('$53.00');
  await page.getByRole('button', { name: 'Remove journal' }).click();
  await expect(total).toHaveText('$5.00');
  expect(await page.evaluate(() => window.lastCart.subtotalMinor)).toBe('500');
  await page.getByRole('button', { name: 'Remove refill set' }).click();
  await expect(page.getByText('Your cart is empty.')).toBeFocused();
  await expect(page.getByRole('button', { name: 'Review order' })).toBeDisabled();
  await expect(page.getByText('Card ending in 2074')).toBeVisible();
});

test('verification gate refuses missing checks and reflects authoritative approval responses', async ({ page }) => {
  await fixture(page, ['verification-gate', 'approval-panel']);
  for (const id of ['verification-gate', 'approval-panel']) await page.addScriptTag({ url: `/dist/modules/${id}.js` });
  await page.evaluate(() => {
    const gate = document.querySelector('.sk-verification-gate');
    window.SiteKitModules['verification-gate'](gate, { requiredIds: ['links', 'absent'] });
    window.SiteKitModules['approval-panel'](document.querySelector('.sk-approval-panel'), {
      decide: async ({ decision }) => ({ state: decision === 'approve' ? 'approved' : 'rejected' }),
    });
    for (const check of gate.querySelectorAll('[data-sk-check]')) check.dataset.status = 'passed';
  });
  await expect(page.locator('[data-sk-gate-result]')).toHaveText('Unknown');
  await page.locator('.sk-verification-gate [data-sk-check="review"]').evaluate((row) => { row.dataset.skCheck = 'absent'; });
  await expect(page.locator('[data-sk-gate-result]')).toHaveText('Passed');
  await page.getByRole('textbox', { name: 'Reason' }).fill('Reviewed the supplied evidence.');
  await page.getByRole('button', { name: 'Preview rejection' }).click();
  await expect(page.locator('[data-sk-approval-status]')).toHaveText('Rejected by the application.');
  await expect(page.getByRole('button', { name: 'Preview approval' })).toBeDisabled();
});

test('block edits, undo and canonical mention selection stay inside their instances', async ({ page }) => {
  await fixture(page, ['block-editor', 'mention-picker']);
  await page.addScriptTag({ url: '/dist/modules/block-editor.js' });
  await page.addScriptTag({ url: '/dist/modules/mention-picker.js' });
  await page.evaluate(() => {
    window.editor = window.SiteKitModules['block-editor'](document.querySelector('.sk-block-editor'));
    window.SiteKitModules['mention-picker'](document.querySelector('.sk-mention-picker'));
  });
  await page.getByRole('button', { name: 'Add block' }).click();
  await page.getByRole('textbox', { name: 'Content for block 3' }).fill('Additional evidence');
  await page.getByRole('button', { name: 'Duplicate block 3' }).click();
  expect(await page.evaluate(() => window.editor.serialize().length)).toBe(4);
  await page.getByRole('button', { name: 'Undo' }).click();
  expect(await page.evaluate(() => window.editor.serialize().length)).toBe(3);
  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  await expect(page.getByText('Additional evidence')).toBeVisible();
  const search = page.getByRole('combobox', { name: 'Search people or agents' });
  await search.fill('Jordan');
  await expect(page.getByRole('option', { name: 'Jordan Reed' })).toBeVisible();
  await search.press('ArrowDown');
  await search.press('Enter');
  await expect(page.getByRole('textbox', { name: 'Draft' })).toHaveValue(/@jordan/);
});

test('log, JSON and terminal surfaces render outside data as literal text', async ({ page }) => {
  await fixture(page, ['log-viewer', 'json-viewer', 'terminal-viewer']);
  await page.addScriptTag({ url: '/dist/modules/log-viewer.js' });
  await page.evaluate(() => {
    const hostileText = '<img src=missing alt=sentinel>';
    window.SiteKitModules['log-viewer'](document.querySelector('.sk-log-viewer'), {
      records: [{ text: hostileText, level: 'Info', source: 'Fixture', time: '2026-06-12T12:30:00Z' }],
    });
    window.SiteKitModules['json-viewer'](document.querySelector('.sk-json-viewer'));
    window.SiteKitModules['terminal-viewer'](document.querySelector('.sk-terminal-viewer'), {
      text: '\x1b[31mError\x1b[0m ' + hostileText,
    });
  });
  await expect(page.locator('.sk-log-viewer li')).toContainText('<img src=missing alt=sentinel>');
  await expect(page.locator('.sk-terminal-viewer [data-ansi-tone="danger"]')).toHaveText('Error');
  await expect(page.locator('.sk-terminal-viewer img,.sk-log-viewer img')).toHaveCount(0);
  const search = page.getByRole('searchbox', { name: 'Search keys' });
  await search.fill('checked');
  await expect(page.getByRole('button', { name: 'Copy checked' })).toHaveCount(2);
});

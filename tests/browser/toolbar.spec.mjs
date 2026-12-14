import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const directory = new URL('../../components/toolbar/', import.meta.url);
const example = (file) => readFileSync(new URL(file, directory), 'utf8');

async function fixture(page, orientation = 'horizontal', scripts = true) {
  const file = orientation === 'vertical' ? 'example-vertical.html' : 'example.html';
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="kujo-light"><head>
    <title>Toolbar reference</title><meta name="viewport" content="width=device-width">
    <link rel="stylesheet" href="/dist/sitekit.css">
    ${scripts ? '<script defer src="/dist/sitekit.js"></script>' : ''}
    </head><body><main><h1>Toolbar reference</h1>${example(file)}</main></body></html>`);
}

test('toolbar arrows skip disabled controls and preserve native actions', async ({ page }) => {
  await fixture(page);
  const toolbar = page.getByRole('toolbar', { name: 'Report tools' });
  const totals = toolbar.getByRole('checkbox', { name: 'Totals' });
  const notes = toolbar.getByRole('checkbox', { name: 'Notes' });
  const report = toolbar.getByRole('link', { name: 'View report' });
  const more = toolbar.locator('summary');
  await expect(totals).toHaveAttribute('tabindex', '0');
  await totals.focus();
  await page.keyboard.press('ArrowRight');
  await expect(notes).toBeFocused();
  await page.keyboard.press('Space');
  await expect(notes).toBeChecked();
  await page.keyboard.press('ArrowRight');
  await expect(report).toBeFocused();
  await page.keyboard.press('End');
  await expect(more).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(toolbar.getByRole('link', { name: 'Read report notes' })).toBeVisible();
  await page.keyboard.press('Home');
  await expect(totals).toBeFocused();
});

test('toolbar supports vertical arrows, RTL and disposal with repeat enhancement', async ({ page }) => {
  await fixture(page, 'vertical');
  const toolbar = page.locator('.sk-toolbar');
  const totals = toolbar.getByRole('checkbox', { name: 'Totals' });
  const notes = toolbar.getByRole('checkbox', { name: 'Notes' });
  await expect(toolbar).toHaveAttribute('aria-orientation', 'vertical');
  await totals.focus();
  await page.keyboard.press('ArrowDown');
  await expect(notes).toBeFocused();

  await toolbar.evaluate((root) => {
    window.SiteKit.dispose(root);
    root.dir = 'rtl';
    root.removeAttribute('data-orientation');
  });
  await expect(toolbar).toHaveAttribute('role', 'group');
  expect(await notes.getAttribute('tabindex')).toBeNull();

  await toolbar.evaluate((root) => {
    window.SiteKit.enhance(root);
    window.SiteKit.enhance(root);
  });
  await totals.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(notes).toBeFocused();
  await expect(notes).toHaveAttribute('tabindex', '0');
  await expect(totals).toHaveAttribute('tabindex', '-1');
});

test('toolbar revealed after initialization remains reachable and independent', async ({ page }) => {
  await fixture(page);
  await page.evaluate(() => {
    const first = document.querySelector('.sk-toolbar');
    const hidden = document.createElement('section');
    hidden.hidden = true;
    const second = first.cloneNode(true);
    second.setAttribute('role', 'group');
    second.setAttribute('aria-label', 'Secondary report tools');
    second.querySelectorAll('[tabindex]').forEach((item) => item.removeAttribute('tabindex'));
    hidden.append(second);
    document.querySelector('main').append(hidden);
    window.SiteKit.enhance(second);
    hidden.hidden = false;
  });
  const hiddenToolbar = page.getByRole('toolbar', { name: 'Secondary report tools' });
  const totals = hiddenToolbar.getByRole('checkbox', { name: 'Totals' });
  expect(await totals.getAttribute('tabindex')).toBeNull();
  await totals.focus();
  await page.keyboard.press('ArrowRight');
  await expect(hiddenToolbar.getByRole('checkbox', { name: 'Notes' })).toBeFocused();
  await expect(page.getByRole('toolbar', { name: 'Report tools', exact: true }).getByRole('checkbox', { name: 'Totals' })).toHaveAttribute('tabindex', '0');
});

test.describe('toolbar CSS-only fallback', () => {
  test.use({ javaScriptEnabled: false });

  test('checkboxes, wrapping and overflow work without scripting', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await fixture(page, 'horizontal', false);
    const toolbar = page.getByRole('group', { name: 'Report tools' });
    const notes = toolbar.getByRole('checkbox', { name: 'Notes' });
    await notes.check();
    await expect(notes).toBeChecked();
    await toolbar.locator('summary').click();
    await expect(toolbar.getByRole('link', { name: 'Read report notes' })).toBeVisible();
    expect(await toolbar.evaluate((root) => root.scrollWidth)).toBeLessThanOrEqual(390);
  });
});

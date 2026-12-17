import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function show(page, slug, enhanced = true) {
  const markup = readFileSync(new URL(`../../components/${slug}/example.html`, import.meta.url), 'utf8');
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en"><head><title>Workspace menu</title>
    <link rel="stylesheet" href="/dist/sitekit.css"></head><body><main><h1>Workspace menu</h1>${markup}</main></body></html>`);
  if (enhanced) {
    await page.addScriptTag({ url: '/dist/modules/context-menu.js' });
    await page.evaluate((id) => {
      const root = document.querySelector('.sk-' + id);
      window.menuCleanup = window.SiteKitModules[id](root);
      window.menuCleanupAgain = window.SiteKitModules[id](root);
    }, slug);
  }
}

test('context menu opens through pointer and keyboard and bounds its surface', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await show(page, 'context-menu');
  const pageTarget = page.getByRole('link', { name: 'document.md' });
  await pageTarget.focus();
  await page.keyboard.press('Shift+F10');
  const first = page.getByRole('menuitem', { name: 'Open document' });
  await expect(first).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Export' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('menuitem', { name: 'Markdown export' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('menuitem', { name: 'Markdown export' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menuitem', { name: 'Export' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(pageTarget).toBeFocused();

  await pageTarget.dispatchEvent('contextmenu', { clientX: 386, clientY: 839, button: 2, bubbles: true });
  const menu = page.getByRole('menu', { name: 'Document actions' });
  const bounds = await menu.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(844);
  expect(await page.evaluate(() => window.menuCleanup === window.menuCleanupAgain)).toBe(true);
  await page.evaluate(() => window.menuCleanup());
  await expect(menu).toHaveCount(0);
  await page.getByText('Document actions', { exact: true }).click();
  await expect(page.getByRole('link', { name: 'Open document' })).toBeVisible();
});

test('menubar roves between top-level groups and keeps submenus independent', async ({ page }) => {
  await show(page, 'menubar');
  const bar = page.getByRole('menubar', { name: 'Workspace commands' });
  const file = bar.getByRole('menuitem', { name: 'File', exact: true });
  const view = bar.getByRole('menuitem', { name: 'View', exact: true });
  await expect(file).toHaveAttribute('tabindex', '0');
  await expect(view).toHaveAttribute('tabindex', '-1');
  await file.focus();
  await page.keyboard.press('ArrowRight');
  await expect(view).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(bar.getByRole('menuitem', { name: 'Editing guide' })).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(bar.getByRole('menuitem', { name: 'Open source' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowRight');
  await expect(bar.getByRole('menuitem', { name: /Export Markdown/ })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(bar.getByRole('menuitem', { name: 'Export', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(file).toBeFocused();
});

test('native menu fallback follows links before enhancement', async ({ page }) => {
  await show(page, 'menubar', false);
  await expect(page.getByRole('menubar')).toHaveCount(0);
  await page.getByText('File', { exact: true }).click();
  await page.getByRole('link', { name: 'Open source' }).click();
  await expect(page).toHaveURL(/#menubar-source$/);
});

test('context disclosure is viewport bounded and Escape stays inside its parent modal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await show(page, 'context-menu');
  await page.evaluate(() => {
    const root = document.querySelector('.sk-context-menu');
    const dialog = document.createElement('dialog');
    dialog.className = 'sk-modal';
    dialog.dataset.skModal = '';
    dialog.setAttribute('aria-label', 'Workspace overlay');
    dialog.append(root);
    document.querySelector('main').append(dialog);
    dialog.showModal();
  });
  await page.addScriptTag({ url: '/dist/sitekit.js' });
  const trigger = page.locator('.sk-context-menu > details > summary');
  await trigger.focus();
  await page.keyboard.press('Enter');
  const command = page.getByRole('menuitem', { name: 'Open document' });
  await expect(command).toBeFocused();
  const menu = page.getByRole('menu', { name: 'Document actions' });
  const bounds = await menu.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(844);
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(result.violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(page.getByRole('dialog', { name: 'Workspace overlay' })).toBeVisible();
});

for (const slug of ['menubar', 'context-menu']) {
  test(slug + ' keeps pointer focus inside nested export actions', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await show(page, slug);
    const root = page.locator('.sk-' + slug);
    await root.locator('summary').first().click();
    await root.getByRole('menuitem', { name: 'Export', exact: true }).click();
    const action = root.getByRole('menuitem', { name: /PDF/ });
    await expect(action).toBeVisible();
    await expect(action).toBeDisabled();
    await expect(action).toHaveClass(/sk-button/);
    const link = root.getByRole('menuitem', { name: /Markdown/ });
    await expect(link).toBeFocused();
    const [a, b] = await Promise.all([action.boundingBox(), link.boundingBox()]);
    expect(a.x).toBeCloseTo(b.x, 0);
    expect(a.width).toBeCloseTo(b.width, 0);
    expect(a.y + a.height).toBeLessThanOrEqual(640);
    await page.keyboard.press('Escape');
    await expect(action).toBeHidden();
    await expect(root.getByRole('menuitem', { name: 'Export', exact: true })).toBeFocused();
  });
}

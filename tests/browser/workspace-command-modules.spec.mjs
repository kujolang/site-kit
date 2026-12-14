import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const source = (slug, file = 'example.html') => readFileSync(new URL(`../../components/${slug}/${file}`, import.meta.url), 'utf8');

async function fixture(page, markup) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="kujo-light">
    <head><title>Workspace navigation</title><link rel="stylesheet" href="/dist/sitekit.css"></head>
    <body><main class="sk-container sk-stack"><h1>Workspace navigation</h1>${markup}</main></body></html>`);
}

async function module(page, slug) {
  await page.addScriptTag({ content: source(slug, slug + '.js') });
}

async function axe(page) {
  return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
}

test('command palette searches and selects commands with focus restoration and static fallback', async ({ page }) => {
  await fixture(page, source('command-palette'));
  const fallback = page.getByRole('navigation', { name: 'Report commands' });
  const opener = page.getByRole('button', { name: /Find action/ });
  await expect(fallback.getByRole('link', { name: 'Browse reports' })).toBeVisible();
  await expect(opener).toBeHidden();
  await module(page, 'command-palette');
  await page.evaluate(() => {
    const root = document.querySelector('.sk-command-palette');
    window.disposePalette = SiteKitModules['command-palette'](root);
    window.commandEvents = [];
    root.addEventListener('sk:command', event => window.commandEvents.push(event.detail.id));
  });
  await opener.focus();
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Find action' });
  const input = dialog.getByRole('combobox', { name: 'Search commands' });
  await expect(input).toBeFocused();
  expect((await axe(page)).violations).toEqual([]);
  await input.fill('workspace settings');
  await expect(dialog.getByRole('option', { name: /Workspace settings/ })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/#report-settings$/);
  expect(await page.evaluate(() => window.commandEvents)).toEqual(['settings']);

  await opener.click();
  await expect(dialog.getByRole('group', { name: 'Recent commands' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
  await page.evaluate(() => window.disposePalette());
  await expect(fallback.getByRole('link', { name: 'Workspace settings' })).toBeVisible();
  await expect(opener).toBeHidden();
});

test('command providers ignore stale responses, report loading, and render strings as text', async ({ page }) => {
  await fixture(page, source('command-palette'));
  await module(page, 'command-palette');
  await page.evaluate(() => {
    window.pending = {};
    SiteKitModules['command-palette'](document.querySelector('.sk-command-palette'), {
      providers: [(query, { signal }) => query ? new Promise(resolve => {
        window.pending[query] = { resolve, signal };
      }) : []],
    });
  });
  await page.getByRole('button', { name: /Find action/ }).click();
  const input = page.getByRole('combobox', { name: 'Search commands' });
  await input.fill('slow');
  await expect.poll(() => page.evaluate(() => !!window.pending.slow)).toBe(true);
  await expect(page.getByRole('status')).toHaveText('Searching additional commands…');
  await input.fill('remote');
  await expect.poll(() => page.evaluate(() => !!window.pending.remote)).toBe(true);
  await page.evaluate(() => {
    if (!window.pending.slow.signal.aborted) throw new Error('stale provider was not aborted');
    window.pending.slow.resolve([{ id: 'stale', label: 'Remote stale result' }]);
    window.pending.remote.resolve([
      { id: 'disabled', label: 'Remote unavailable', disabled: true },
      { id: 'safe', label: 'Remote <strong>literal</strong>', category: 'Incoming' },
    ]);
  });
  const option = page.getByRole('option', { name: /Remote <strong>literal<\/strong>/ });
  await expect(option).toHaveAttribute('aria-selected', 'true');
  await expect(option.locator('strong')).toHaveCount(0);
  await expect(page.getByRole('option', { name: 'Remote stale result' })).toHaveCount(0);
  await page.keyboard.press('ArrowDown');
  await expect(option).toHaveAttribute('aria-selected', 'true');
});

test('workspace tabs protect dirty documents, reorder, pin and restore the fallback', async ({ page }) => {
  await fixture(page, source('workspace-tabs'));
  const panel = page.getByRole('heading', { name: 'Survey notes' });
  await expect(panel).toBeVisible();
  await module(page, 'workspace-tabs');
  await page.evaluate(() => {
    const root = document.querySelector('.sk-workspace-tabs');
    window.workspaceDispose = SiteKitModules['workspace-tabs'](root);
    window.workspaceEvents = [];
    for (const type of ['activate', 'close', 'reorder', 'pin']) {
      root.addEventListener('sk:workspace-' + type, event => window.workspaceEvents.push([type, event.detail.id]));
    }
  });
  const tabs = page.getByRole('tablist', { name: 'Open documents' });
  const map = tabs.getByRole('tab', { name: /^Map/ });
  const notes = tabs.getByRole('tab', { name: /^Notes/ });
  const report = tabs.getByRole('tab', { name: 'Report' });
  await expect(map).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toBeHidden();
  expect((await axe(page)).violations).toEqual([]);
  await map.focus();
  await page.keyboard.press('ArrowRight');
  await expect(notes).toBeFocused();
  await expect(panel).toBeVisible();
  await page.keyboard.press('Delete');
  await expect(notes).toBeVisible();
  await expect(page.getByRole('status')).toContainText('unsaved changes');
  await page.keyboard.press('ArrowRight');
  await expect(report).toBeFocused();
  await page.keyboard.press('Alt+Shift+ArrowLeft');
  await expect(tabs.getByRole('tab')).toHaveText([/Map/, /Report/, /Notes/]);
  await page.getByRole('button', { name: 'Pin active document' }).click();
  await expect(tabs.getByRole('tab', { name: /^Report, Pinned/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close document' })).toBeDisabled();
  await page.getByRole('button', { name: 'Pin active document' }).click();
  await page.getByRole('button', { name: 'Close document' }).click();
  await expect(tabs.getByRole('tab', { name: /^Report/ })).toHaveCount(0);
  await expect(notes).toBeFocused();
  expect(await page.evaluate(() => window.workspaceEvents)).toEqual(expect.arrayContaining([
    ['reorder', 'workspace-report'], ['close', 'workspace-report'],
  ]));
  await page.evaluate(() => window.workspaceDispose());
  await expect(tabs).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Notes/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Survey map' })).toBeVisible();
});

test('workspace overflow chooser activates late-added documents without page overflow', async ({ page }) => {
  await fixture(page, source('workspace-tabs', 'example-overflow.html'));
  await module(page, 'workspace-tabs');
  await page.evaluate(() => {
    const root = document.querySelector('.sk-workspace-tabs');
    SiteKitModules['workspace-tabs'](root, { activeId: 'workspace-notes' });
    const strip = root.querySelector('[data-sk-workspace-tablist]');
    const panels = root.querySelector('[data-sk-workspace-panels]');
    const anchor = document.createElement('a');
    anchor.id = 'new-document-tab';
    anchor.href = '#new-document';
    anchor.setAttribute('data-sk-workspace-tab', '');
    anchor.textContent = 'Late document';
    const panel = document.createElement('section');
    panel.id = 'new-document';
    panel.setAttribute('data-sk-workspace-panel', '');
    panel.textContent = 'Updated survey data.';
    strip.append(anchor);
    panels.append(panel);
  });
  const selector = page.getByRole('combobox', { name: 'All documents' });
  await expect(selector).toHaveValue('workspace-notes');
  await selector.selectOption('new-document');
  await expect(page.getByRole('tabpanel', { name: 'Late document' })).toBeVisible();
  const strip = page.getByRole('tablist');
  expect(await strip.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  expect(await page.locator('html').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(391);
});

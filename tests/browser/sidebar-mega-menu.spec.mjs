import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const sidebar = readFileSync('components/sidebar/example.html', 'utf8');
const rail = readFileSync('components/sidebar/example-rail.html', 'utf8');
const megaMenu = readFileSync('components/mega-menu/example.html', 'utf8');

async function loadWorkspace(page, markup, theme) {
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="${theme}"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Navigation previews</title><link rel="stylesheet" href="/dist/sitekit.css"></head><body><main><h1>Navigation previews</h1>${markup}</main></body></html>`);
  await page.evaluate(() => document.fonts.ready);
}

test('sidebar compact and group controls preserve names and isolate state', async ({ page }) => {
  await loadWorkspace(page, sidebar + rail, 'kujo-light');
  const project = page.getByRole('navigation', { name: 'Project', exact: true });
  const compactProject = page.getByRole('navigation', { name: 'Compact project', exact: true });
  const compact = project.getByRole('checkbox', { name: 'Compact' });
  await compact.focus();
  await page.keyboard.press('Space');
  await expect(compact).toBeChecked();
  const current = project.getByRole('link', { name: 'Overview' });
  await expect(current).toHaveAttribute('aria-current', 'page');
  await expect(current).not.toHaveCSS('border-inline-start-color', 'rgba(0, 0, 0, 0)');
  await expect(project.getByText('Overview', { exact: true })).toHaveCSS('position', 'absolute');
  await project.getByText('Projects', { exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(project.getByRole('link', { name: 'Review queue 4' })).toHaveCount(0);
  await expect(compactProject.getByRole('link', { name: 'Review queue 4' })).toHaveCount(1);
  await compact.focus();
  await page.keyboard.press('Space');
  await expect(project.getByText('Overview', { exact: true })).toHaveCSS('position', 'static');
  await expect(compactProject.getByText('Overview', { exact: true })).toHaveCSS('position', 'absolute');
  expect(await page.evaluate(() => Boolean(window.SiteKit))).toBe(false);
});

test('mega menu discloses ordinary links with keyboard and adapts panel columns', async ({ page }) => {
  await loadWorkspace(page, megaMenu, 'kujo-light');
  const menu = page.getByRole('navigation', { name: 'Products' });
  const trigger = menu.locator('summary');
  const panel = menu.locator('.sk-mega-menu__panel');
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(panel).toBeHidden();
  await expect(menu.getByRole('link', { name: 'Catalog' })).toBeVisible();
  await page.keyboard.press('Space');
  await expect(menu.getByRole('link', { name: 'Field notebooks' })).toHaveAccessibleDescription('Weather-resistant books for site work.');
  await expect(menu.getByRole('link', { name: 'Explore the workshop' })).toBeVisible();
  await expect(menu.getByRole('menuitem')).toHaveCount(0);

  for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    const shop = await panel.getByRole('region', { name: 'Shop' }).boundingBox();
    const services = await panel.getByRole('region', { name: 'Services' }).boundingBox();
    if (viewport.width === 390) {
      expect(services.y).toBeGreaterThan(shop.y);
    } else {
      expect(services.x).toBeGreaterThan(shop.x);
    }
  }
});

for (const theme of ['kujo-light', 'kujo-dark', 'personal-dark']) {
  test(`navigation examples reflow in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loadWorkspace(page, sidebar + rail + megaMenu, theme);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations).toEqual([]);
    await page.setViewportSize({ width: 320, height: 720 });
    await page.locator('html').evaluate((element) => { element.dir = 'rtl'; element.style.fontSize = '200%'; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  });
}

test('App Shell gives compact Sidebar width back to primary content', async ({ page }) => {
  const shell = readFileSync('components/app-shell/example.html', 'utf8');
  const navStart = sidebar.indexOf('<nav ');
  const navEnd = sidebar.indexOf('</nav>') + '</nav>'.length;
  const destinations = sidebar.match(/<section[\s\S]*?<\/section>/)[0];
  const primary = sidebar.slice(navStart, navEnd).replace('class="sk-sidebar"', 'class="sk-sidebar sk-app-shell__primary"');
  const embedded = shell.replace(/<nav class="sk-app-shell__primary sk-navigation"[\s\S]*?<\/nav>/, primary);
  await page.setViewportSize({ width: 1440, height: 900 });
  await loadWorkspace(page, embedded + destinations, 'kujo-light');
  const nav = page.getByRole('navigation', { name: 'Project' });
  const workspace = page.locator('.sk-app-shell__workspace');
  const content = page.locator('.sk-app-shell__content');
  const checkbox = nav.getByRole('checkbox', { name: 'Compact' });

  const expanded = await content.boundingBox();
  await checkbox.check();
  const compact = await content.boundingBox();
  expect(compact.width).toBeGreaterThan(expanded.width);
  expect(compact.x).toBeLessThan(expanded.x);

  await nav.evaluate((element) => { element.dataset.variant = 'rail'; });
  await checkbox.uncheck();
  const compactRail = await content.boundingBox();
  expect(compactRail.width).toBeCloseTo(compact.width);

  await page.setViewportSize({ width: 390, height: 844 });
  expect((await content.boundingBox()).width).toBeCloseTo((await workspace.boundingBox()).width);
  await checkbox.check();
  expect((await content.boundingBox()).width).toBeCloseTo((await workspace.boundingBox()).width);

  await page.setViewportSize({ width: 1440, height: 900 });
  await nav.evaluate((element) => element.remove());
  const withoutSidebar = await content.boundingBox();
  expect(withoutSidebar.x).toBeCloseTo((await workspace.boundingBox()).x);
  expect(withoutSidebar.width).toBeGreaterThan(compact.width);
});

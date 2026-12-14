import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const shell = readFileSync('components/app-shell/app-shell.html', 'utf8');
const disclosures = readFileSync('components/collapsible/example.html', 'utf8');
const nestedDisclosure = readFileSync('components/collapsible/example-quiet.html', 'utf8');
const disclosureWithInput = readFileSync('components/collapsible/collapsible.html', 'utf8');

async function loadComponent(page, markup, theme = 'kujo-light') {
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="${theme}"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Workspace verification</title><link rel="stylesheet" href="/dist/sitekit.css"></head><body>${markup}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
}

test('Application Shell exposes landmarks and bypasses navigation without scripts', async ({ page, browserName }) => {
  await loadComponent(page, shell);
  const content = page.getByRole('main', { name: 'Reports overview' });
  await expect(content).toHaveCount(1);
  await expect(page.getByRole('navigation', { name: 'Application' })).toHaveCount(1);
  await expect(page.getByRole('navigation', { name: 'Reports' })).toHaveCount(1);
  await expect(page.getByRole('complementary', { name: 'Reporting period' })).toHaveCount(1);
  await expect(page.getByRole('contentinfo').getByRole('status')).toHaveText('Reports up to date');
  await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
  await expect(page.getByRole('link', { name: 'Skip to workspace content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(content).toBeFocused();
  expect(await page.evaluate(() => typeof window.SiteKit)).toBe('undefined');
});

for (const theme of ['kujo-light', 'kujo-dark', 'personal-dark']) {
  test(`Application Shell reflows and retains focus and contrast in ${theme}`, async ({ page }) => {
    await loadComponent(page, shell, theme);
    const primary = page.locator('.sk-app-shell__primary');
    const content = page.locator('.sk-app-shell__content');
    const context = page.locator('.sk-app-shell__context');

    for (const viewport of [
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      const first = await primary.boundingBox();
      const second = await content.boundingBox();
      const third = await context.boundingBox();
      if (viewport.width < 768) {
        expect(first.y + first.height).toBeLessThanOrEqual(second.y + 1);
        expect(second.y + second.height).toBeLessThanOrEqual(third.y + 1);
      } else {
        expect(first.x + first.width).toBeLessThanOrEqual(second.x + 1);
        expect(second.x + second.width).toBeLessThanOrEqual(third.x + 1);
        expect(second.width).toBeGreaterThan(first.width);
      }
    }

    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations).toEqual([]);

    await page.setViewportSize({ width: 320, height: 720 });
    await page.locator('html').evaluate((element) => { element.style.fontSize = '200%'; element.dir = 'rtl'; });
    await page.getByRole('heading', { name: 'Reports overview' }).evaluate((element) => {
      element.append(' ' + 'LongUnbrokenWorkspaceName'.repeat(8));
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  });
}

test('Application Shell keeps viewport scrolling independent and removes absent columns', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await loadComponent(page, shell);
  const navigation = page.locator('.sk-app-shell__primary');
  const content = page.locator('.sk-app-shell__content');
  const context = page.locator('.sk-app-shell__context');
  const footer = page.locator('.sk-app-shell__footer');

  for (const region of [navigation, content, context]) {
    await region.evaluate((element) => {
      const overflow = document.createElement('div');
      overflow.style.minBlockSize = '150vh';
      element.append(overflow);
    });
  }
  await content.focus();
  await page.keyboard.press('PageDown');
  await expect.poll(() => content.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  expect(await navigation.evaluate((element) => element.scrollTop)).toBe(0);
  expect(await context.evaluate((element) => element.scrollTop)).toBe(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(footer).toBeInViewport();

  await context.evaluate((element) => element.remove());
  const workspace = await page.locator('.sk-app-shell__workspace').boundingBox();
  const center = await content.boundingBox();
  expect(center.x + center.width).toBeCloseTo(workspace.x + workspace.width);

  await page.locator('.sk-app-shell__header').evaluate((element) => element.remove());
  await footer.evaluate((element) => element.remove());
  expect((await content.boundingBox()).height).toBeCloseTo(900);
});

test('Collapsible opens with keyboard or pointer and leaves other instances independent', async ({ page }) => {
  await loadComponent(page, `<main><h1>Order information</h1>${disclosures}${nestedDisclosure}</main>`);
  const delivery = page.locator('details').filter({ has: page.locator('summary', { hasText: 'Delivery instructions' }) });
  const pickup = page.locator('details').filter({ has: page.locator('summary', { hasText: 'Pickup instructions' }) });
  await page.keyboard.press('Tab');
  await expect(delivery.locator('summary')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(delivery).toHaveAttribute('open', '');
  await page.keyboard.press('Space');
  await expect(delivery).not.toHaveAttribute('open');
  await expect(pickup).toHaveAttribute('open', '');
  await page.getByText('How we estimate delivery', { exact: true }).click();
  await page.getByText('Holiday adjustments', { exact: true }).click();
  await expect(page.getByText('Carrier holidays can add one business day.')).toBeVisible();
  await expect(delivery).not.toHaveAttribute('open');
  expect(await page.evaluate(() => typeof window.SiteKit)).toBe('undefined');

  for (const theme of ['kujo-light', 'kujo-dark', 'personal-dark']) {
    await page.locator('html').evaluate((element, value) => { element.dataset.theme = value; }, theme);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations).toEqual([]);
  }
});

test('Collapsible supports consumer-controlled open state and native toggle events', async ({ page }) => {
  await loadComponent(page, `<main><h1>Order information</h1>${disclosureWithInput}<output>Closed</output></main>`);
  const disclosure = page.locator('details');
  await disclosure.evaluate((element) => {
    const summary = element.querySelector('summary');
    const output = document.querySelector('output');
    const apply = (open) => {
      if (!open && element.contains(document.activeElement)) summary.focus();
      element.open = open;
    };
    summary.addEventListener('click', (event) => { event.preventDefault(); apply(!element.open); });
    element.addEventListener('toggle', () => { output.textContent = element.open ? 'Open' : 'Closed'; });
    window.closeDelivery = () => apply(false);
  });
  await disclosure.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('output')).toHaveText('Open');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('textbox', { name: 'Add a delivery note' })).toBeFocused();
  await page.evaluate(() => window.closeDelivery());
  await expect(page.locator('output')).toHaveText('Closed');
  await expect(disclosure.locator('summary')).toBeFocused();
});

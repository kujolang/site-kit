import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const tracker = JSON.parse(readFileSync(new URL('../../docs/initiatives/sitekit-186/tracker.json', import.meta.url)));

async function mount(page, html, theme = 'kujo-light', width = 390) {
  await page.setViewportSize({ width, height: 844 });
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="${theme}"><head>
    <title>Component composition</title><meta name="viewport" content="width=device-width">
    <link rel="stylesheet" href="/dist/sitekit.css"></head>
    <body><main class="sk-container sk-stack">${html}</main></body></html>`);
}

const example = (slug) => readFileSync(new URL(`../../components/${slug}/example.html`, import.meta.url), 'utf8');

for (let start = 0; start < tracker.components.length; start += 10) {
  const components = tracker.components.slice(start, start + 10);
  test(`component compositions ${components[0].id} through ${components.at(-1).id} stay inside a narrow viewport`, async ({ page }) => {
    await mount(page, '');
    const main = page.locator('main');
    for (const { identifier } of components) {
      await main.evaluate((element, html) => { element.innerHTML = html; }, example(identifier));
      const measurements = await main.evaluate((element) => {
        const viewport = document.documentElement.clientWidth;
        const content = document.documentElement.scrollWidth;
        const controls = Array.from(element.querySelectorAll('summary'), (summary) => ({
          glyphs: summary.querySelectorAll('.sk-glyph[aria-hidden="true"]').length,
          height: summary.getBoundingClientRect().height,
          composed: summary.classList.contains('sk-disclosure-trigger'),
        })).filter((summary) => summary.height > 0);
        const unstyledChoices = Array.from(element.querySelectorAll('input[type="checkbox"], input[type="radio"]'))
          .filter((control) => control.getClientRects().length)
          .filter((control) => !control.closest('.sk-checkbox, .sk-radio-button, .sk-toggle, .sk-checkbox__input, .sk-radio-button__input'))
          .map((control) => control.id || control.name || control.type);
        return { viewport, content, controls, unstyledChoices };
      });
      expect(measurements.content, identifier).toBeLessThanOrEqual(measurements.viewport + 1);
      for (const summary of measurements.controls) {
        expect(summary.composed, identifier).toBe(true);
        expect(summary.glyphs, identifier).toBe(1);
        expect(summary.height, identifier).toBeGreaterThanOrEqual(24);
      }
      expect(measurements.unstyledChoices, identifier).toEqual([]);
    }
  });
}

for (const theme of ['kujo-light', 'kujo-dark', 'personal-dark']) {
  test(`toolbar, status bar and bottom navigation compose shared controls in ${theme}`, async ({ page }) => {
    await mount(page, ['toolbar', 'status-bar', 'bottom-navigation'].map(example).join(''), theme);
    const toolbar = page.locator('.sk-toolbar');
    const checkbox = toolbar.getByRole('checkbox', { name: 'Totals' });
    const trigger = toolbar.locator('summary');
    await expect(checkbox).toHaveClass(/sk-checkbox__input/);
    await expect(checkbox).toHaveCSS('inline-size', '20px');
    await expect(trigger).toHaveClass(/sk-button/);
    await expect(trigger.locator('.sk-glyph')).toHaveAttribute('aria-hidden', 'true');
    await trigger.click();
    await expect(toolbar.getByRole('link', { name: 'Read report notes' })).toBeVisible();
    const report = await toolbar.getByRole('link', { name: 'View report' }).boundingBox();
    const overflow = await trigger.boundingBox();
    expect(Math.abs(report.y - overflow.y)).toBeLessThanOrEqual(1);
    await trigger.click();

    for (const selector of ['.sk-toolbar', '.sk-status-bar', '.sk-bottom-navigation']) {
      const item = page.locator(selector);
      const gap = await item.evaluate((root) => root.nextElementSibling.getBoundingClientRect().top - root.getBoundingClientRect().bottom);
      expect(gap, selector).toBeGreaterThanOrEqual(16);
    }

    const status = page.locator('.sk-status-bar');
    await expect(status.locator('.sk-badge[data-variant="success"]')).toHaveText('Online');
    await expect(status.getByRole('status')).toHaveText('All changes saved');
    const destinations = page.locator('.sk-bottom-navigation').getByRole('link');
    await expect(destinations).toHaveCount(2);
    const lanes = await destinations.evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().height)));
    expect(lanes[0]).toBe(lanes[1]);
    expect(lanes[0]).toBeGreaterThanOrEqual(48);
    await expect(destinations.first()).toHaveAttribute('aria-current', 'page');
  });
}

test('toolbar overflow follows its container width and leaves room for the next section', async ({ page }) => {
  await mount(page, example('toolbar'), 'kujo-light', 1440);
  const stack = page.locator('main > .sk-stack');
  const separator = stack.locator('.sk-toolbar__separator');
  const menu = stack.locator('.sk-toolbar__overflow-list');
  const heading = stack.getByRole('heading', { name: 'Quarterly report' });

  await stack.evaluate((root) => { root.style.width = '576px'; });
  await stack.locator('summary').click();
  await expect(separator).toBeHidden();
  await expect(menu).toHaveCSS('position', 'static');
  const narrowMenu = await menu.boundingBox();
  expect((await heading.boundingBox()).y).toBeGreaterThanOrEqual(narrowMenu.y + narrowMenu.height + 16);

  await stack.evaluate((root) => { root.style.width = '720px'; });
  await expect(separator).toBeVisible();
  await expect(menu).toHaveCSS('position', 'absolute');
});

test('product detail disclosure keeps an icon-sized chevron beside the label', async ({ page }) => {
  await mount(page, example('product-detail'), 'kujo-light', 1440);
  const trigger = page.getByText('Ordering information', { exact: true });
  await trigger.click();
  await expect(trigger.locator('.sk-glyph')).toHaveCSS('inline-size', '20px');
  expect((await trigger.boundingBox()).height).toBeLessThan(64);
  await expect(page.getByText('Check the entered options', { exact: false })).toBeVisible();
});

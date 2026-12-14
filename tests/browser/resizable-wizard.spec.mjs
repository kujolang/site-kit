import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const horizontal = readFileSync('components/resizable-panel/example.html', 'utf8');
const vertical = readFileSync('components/resizable-panel/example-vertical.html', 'utf8');
const wizard = readFileSync('components/wizard/example.html', 'utf8');

async function render(page, markup, theme = 'kujo-light') {
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="${theme}"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Workspace controls</title><link rel="stylesheet" href="/dist/sitekit.css"></head><body><main><h1>Workspace controls</h1>${markup}</main></body></html>`);
  await page.evaluate(() => document.fonts.ready);
}

async function module(page, name) {
  await page.addScriptTag({ url: '/dist/modules/' + name + '.js' });
}

test('Resizable Panel resizes by keyboard and pointer, bounds values and resets', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await render(page, horizontal + vertical);
  await module(page, 'resizable-panel');
  await page.evaluate(() => {
    window.resizeCleanups = [...document.querySelectorAll('.sk-resizable-panel')].map(root => SiteKitModules['resizable-panel'](root));
    window.panelEvents = [];
    document.addEventListener('sitekit:panelresize', event => window.panelEvents.push(event.detail));
  });
  const handle = page.getByRole('separator', { name: 'Report panel size' });
  const other = page.getByRole('separator', { name: 'Planning panel size' });
  await expect(handle).toHaveAttribute('aria-orientation', 'vertical');
  await expect(other).toHaveAttribute('aria-orientation', 'horizontal');
  await handle.focus();
  await page.keyboard.press('ArrowRight');
  await expect(handle).toHaveAttribute('aria-valuenow', '62');
  await expect(other).toHaveAttribute('aria-valuenow', '60');
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('Shift+ArrowRight');
  await expect(handle).toHaveAttribute('aria-valuenow', '80');

  const bounds = await handle.boundingBox();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(bounds.x - 220, bounds.y + bounds.height / 2, { steps: 5 });
  await page.mouse.up();
  expect(Number(await handle.getAttribute('aria-valuenow'))).toBeLessThan(70);
  expect((await page.evaluate(() => window.panelEvents)).length).toBe(4);

  await handle.focus();
  await page.keyboard.press('Enter');
  await expect(handle).toHaveAttribute('aria-valuenow', '0');
  await expect(page.locator('#panel-report')).not.toBeVisible();
  await page.keyboard.press('End');
  await expect(handle).toHaveAttribute('aria-valuenow', '100');
  await page.getByRole('button', { name: 'Reset panel sizes' }).first().click();
  await expect(handle).toHaveAttribute('aria-valuenow', '60');
  await other.focus();
  await page.keyboard.press('ArrowUp');
  await expect(other).toHaveAttribute('aria-valuenow', '58');

  await page.evaluate(() => { window.resizeCleanups.forEach(dispose => dispose()); });
  await expect(page.getByRole('separator', { name: 'Report panel size' })).toHaveCount(0);
  await expect(page.locator('#panel-report')).toBeVisible();
});

test('Resizable Panel nests, persists only an explicit instance and stacks at mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const nested = horizontal.replace('Field observations from the west entrance.</p>', 'Field observations from the west entrance.</p>' + vertical);
  const open = async () => {
    await render(page, nested);
    await module(page, 'resizable-panel');
    await page.evaluate(() => {
      const [parent, child] = document.querySelectorAll('.sk-resizable-panel');
      SiteKitModules['resizable-panel'](parent, { storageKey: 'sitekit-test-report' });
      SiteKitModules['resizable-panel'](child);
    });
  };
  await open();
  const parent = page.getByRole('separator', { name: 'Report panel size' });
  const child = page.getByRole('separator', { name: 'Planning panel size' });
  await child.focus();
  await page.keyboard.press('ArrowDown');
  await expect(child).toHaveAttribute('aria-valuenow', '62');
  await expect(parent).toHaveAttribute('aria-valuenow', '60');
  expect(await page.evaluate(() => localStorage.getItem('sitekit-test-report'))).toBeNull();
  await parent.focus();
  await page.keyboard.press('ArrowLeft');
  await open();
  await expect(parent).toHaveAttribute('aria-valuenow', '58');
  await expect(child).toHaveAttribute('aria-valuenow', '60');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(parent).toBeHidden();
  const report = await page.locator('#panel-report').boundingBox();
  const notes = await page.locator('.sk-resizable-panel').first().locator(':scope > .sk-resizable-panel__split > [data-panel-second]').boundingBox();
  expect(notes.y).toBeGreaterThanOrEqual(report.y + report.height - 1);
});

test('Wizard validates stages, recomputes branches and reviews plain text', async ({ page }) => {
  await render(page, wizard);
  await module(page, 'wizard');
  await page.evaluate(() => {
    const form = document.querySelector('.sk-wizard');
    window.destroyWizard = SiteKitModules.wizard(form);
    form.addEventListener('sitekit:wizardsubmit', event => {
      window.submittedWizard = Object.fromEntries(event.detail.formData);
    });
  });
  const request = page.getByRole('textbox', { name: 'Request name' });
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(request).toBeFocused();
  await request.fill('Survey <example>');
  await page.getByRole('checkbox', { name: 'Include equipment' }).check();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.locator('fieldset:visible')).toBeFocused();
  await expect(page.locator('[aria-current="step"]')).toHaveText('Equipment');
  await page.getByRole('textbox', { name: 'Equipment notes' }).fill('Tripod');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('group', { name: 'Review' })).toContainText('Survey <example>');
  await expect(page.getByRole('group', { name: 'Review' })).toContainText('Tripod');
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('checkbox', { name: 'Include equipment' }).uncheck();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.locator('[aria-current="step"]')).toHaveText('Review');
  await page.getByRole('button', { name: 'Send request' }).click();
  expect(await page.evaluate(() => window.submittedWizard)).toEqual({ request: 'Survey <example>' });
  await page.evaluate(() => window.destroyWizard());
  await expect(page.locator('fieldset:visible')).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Next' })).toHaveCount(0);
});

test('Wizard prevents duplicate pending submissions and aborts the consumer on disposal', async ({ page }) => {
  await render(page, wizard);
  await module(page, 'wizard');
  await page.evaluate(() => {
    const form = document.querySelector('.sk-wizard');
    window.submissions = 0;
    window.destroyWizard = SiteKitModules.wizard(form, {
      submit: (data, { signal }) => new Promise((resolve, reject) => {
        window.submissions++;
        window.settle = reject;
        signal.addEventListener('abort', () => { window.cancelled = true; resolve(); }, { once: true });
      }),
    });
  });
  await page.getByRole('textbox', { name: 'Request name' }).fill('Survey');
  await page.getByRole('button', { name: 'Next' }).click();
  const finish = page.getByRole('button', { name: 'Send request' });
  await finish.click();
  await expect(page.getByRole('status')).toHaveText('Submitting…');
  await page.locator('form').evaluate(form => form.requestSubmit());
  expect(await page.evaluate(() => window.submissions)).toBe(1);
  await page.evaluate(() => window.settle(Error('Local fixture failure')));
  await expect(page.getByRole('status')).toHaveText('Submission failed. Try again.');
  await finish.click();
  await page.evaluate(() => window.destroyWizard());
  expect(await page.evaluate(() => window.cancelled)).toBe(true);
  await expect(page.locator('[data-wizard-status]')).toBeEmpty();
  await expect(page.locator('fieldset:visible')).toHaveCount(3);
});

test('optional controls leave an ordinary form and readable panels before module loading', async ({ page }) => {
  await render(page, horizontal + wizard, 'kujo-dark');
  await expect(page.locator('#panel-report')).toBeVisible();
  await expect(page.getByRole('separator', { name: 'Report panel size' })).toHaveCount(0);
  await expect(page.locator('[data-wizard-stage]:visible')).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Send request' })).toBeVisible();
  for (const name of ['resizable-panel', 'wizard']) await module(page, name);
  await page.evaluate(() => {
    SiteKitModules['resizable-panel'](document.querySelector('.sk-resizable-panel'));
    SiteKitModules.wizard(document.querySelector('.sk-wizard'));
  });
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations).toEqual([]);
});

test('Resizable Panel supports an actual touch-event drag in a touch-capable context', async ({ browser, browserName, baseURL }) => {
  test.skip(browserName !== 'chromium', 'Playwright exposes multi-event touch drags via Chromium CDP.');
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 900, height: 700 }, baseURL });
  try {
    const page = await context.newPage();
    await render(page, horizontal);
    await module(page, 'resizable-panel');
    await page.evaluate(() => SiteKitModules['resizable-panel'](document.querySelector('.sk-resizable-panel')));
    const handle = page.getByRole('separator', { name: 'Report panel size' });
    const bounds = await handle.boundingBox();
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 100, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    expect(Number(await handle.getAttribute('aria-valuenow'))).toBeLessThan(55);
  } finally {
    await context.close();
  }
});

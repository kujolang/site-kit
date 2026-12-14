import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const source = (slug, file) => readFileSync(new URL(`../../components/${slug}/${file}`, import.meta.url), 'utf8');

async function render(page, slug, owner = slug, file = 'example.html') {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="kujo-light">
  <head><title>Service tools</title><link rel="stylesheet" href="/dist/sitekit.css"></head>
  <body><main class="sk-container sk-stack"><h1>Service tools</h1>${source(slug, file)}</main></body></html>`);
  await page.addScriptTag({ content: source(owner, owner + '.js') });
}

test('before and after uses native keyboard and pointer controls and restores the static view', async ({ page }) => {
  await render(page, 'before-after');
  const slider = page.getByRole('slider', { name: 'Reveal the after image' });
  await expect(slider).toBeHidden();
  await expect(page.getByRole('img')).toHaveCount(2);
  await page.evaluate(() => {
    window.disposeComparison = SiteKitModules['before-after'](document.querySelector('.sk-before-after'));
  });
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('51');
  const surface = await page.locator('[data-sk-comparison-surface]').boundingBox();
  await page.mouse.click(surface.x + surface.width * .75, surface.y + 8);
  await expect(slider).toHaveValue('75');
  await expect(page.locator('output')).toHaveText('75% after');
  await page.evaluate(() => window.disposeComparison());
  await expect(slider).toBeHidden();
});

test('calculator uses fixed operators or consumer callbacks and reports invalid configuration', async ({ page }) => {
  await render(page, 'calculator-panel');
  await page.evaluate(() => {
    window.disposeCalculator = SiteKitModules['calculator-panel'](document.querySelector('.sk-calculator-panel'));
  });
  const output = page.locator('[data-sk-calculator-result]');
  await expect(output).toHaveText('5');
  await page.getByRole('spinbutton', { name: 'Preparation hours' }).fill('1.5');
  await page.getByRole('button', { name: 'Calculate estimate' }).click();
  await expect(output).toHaveText('4.5');
  await page.locator('form').evaluate(form => { form.dataset.operation = 'constructor'; });
  await page.getByRole('button', { name: 'Calculate estimate' }).click();
  await expect(page.locator('[data-sk-calculator-feedback]')).toHaveText('Enter supported values and try again.');
  await page.evaluate(() => {
    window.disposeCalculator();
    SiteKitModules['calculator-panel'](document.querySelector('.sk-calculator-panel'), {
      calculate: fields => ({ value: fields.preparation + fields.visit + 1, items: [{ label: 'Review', value: 1 }] }),
    });
  });
  await expect(output).toHaveText('5.5');
  await expect(page.locator('[data-sk-calculator-breakdown]')).toContainText('Review');
});

test('pricing calculates exact minor units and itemizes add-ons and discounts', async ({ page }) => {
  await render(page, 'pricing-calculator', 'calculator-panel');
  await page.evaluate(() => {
    const root = document.querySelector('.sk-pricing-calculator');
    window.receipts = [];
    root.addEventListener('sk:calculation', event => window.receipts.push(event.detail));
    SiteKitModules['pricing-calculator'](root, { locale: 'en-US' });
  });
  const output = page.locator('[data-sk-calculator-result]');
  await expect(output).toHaveText('$59.97');
  await page.getByRole('combobox', { name: 'Plan' }).selectOption('studio');
  await page.getByRole('checkbox', { name: 'Review pack' }).check();
  await page.getByRole('combobox', { name: 'Discount' }).selectOption({ label: 'Team estimate 10%' });
  await page.getByRole('button', { name: 'Update estimate' }).click();
  await expect(output).toHaveText('$114.27');
  await expect(page.locator('[data-sk-calculator-breakdown]')).toContainText('$12.70');
  expect(await page.evaluate(() => window.receipts.at(-1))).toMatchObject({ amountMinor: '11427', currency: 'USD', period: 'monthly' });
});

test('countdown reaches the same absolute deadline across initialization and clock updates', async ({ page }) => {
  await render(page, 'countdown');
  await page.evaluate(() => {
    const root = document.querySelector('.sk-countdown');
    window.fixtureNow = Date.parse('2027-02-20T21:58:00Z');
    window.deadline = () => SiteKitModules.countdown(root, { now: () => window.fixtureNow });
    window.disposeDeadline = window.deadline();
  });
  const value = page.locator('[data-sk-countdown-value]');
  await expect(value).toHaveText('2m 0s');
  await page.evaluate(() => {
    window.fixtureNow = Date.parse('2027-02-20T22:00:00Z');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(value).toHaveText('Proposal window closed.');
  await expect(page.getByRole('status')).toHaveText('Proposal window closed.');
  await page.evaluate(() => { window.disposeDeadline(); window.deadline(); });
  await expect(value).toHaveText('Proposal window closed.');
  await expect(page.locator('time')).toHaveAttribute('datetime', '2027-02-20T17:00:00-05:00');
});

test('business hours apply local break, overnight carryover and holiday precedence', async ({ page }) => {
  await render(page, 'business-hours', 'countdown');
  await page.evaluate(() => {
    window.fixtureNow = Date.parse('2026-12-14T17:30:00Z');
    SiteKitModules['business-hours'](document.querySelector('.sk-business-hours'), { now: () => window.fixtureNow });
  });
  const status = page.getByRole('status');
  await expect(status).toHaveText('Closed now');
  const change = time => page.evaluate(time => {
    window.fixtureNow = Date.parse(time);
    document.dispatchEvent(new Event('visibilitychange'));
  }, time);
  await change('2026-12-19T06:30:00Z');
  await expect(status).toHaveText('Open now');
  await change('2026-12-19T07:00:00Z');
  await expect(status).toHaveText('Closed now');
  await change('2026-12-26T03:30:00Z');
  await expect(status).toHaveText('Closed now');
  await change('2026-12-31T15:30:00Z');
  await expect(status).toHaveText('Open now');
});

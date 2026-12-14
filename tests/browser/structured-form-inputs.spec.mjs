import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const sample = slug => readFileSync(`components/${slug}/example.html`, 'utf8');
async function setup(page, slug, options, { enhanced = true } = {}) {
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Structured form</title><link rel="stylesheet" href="/dist/sitekit.css"></head><body><main><h1>Structured form</h1><form>${sample(slug)}</form></main></body></html>`);
  if (enhanced) {
    await page.addScriptTag({ url: '/dist/modules/' + slug + '.js' });
    await page.evaluate(({ slug, options }) => {
      window.disposeField = SiteKitModules[slug](document.querySelector('.sk-' + slug), options);
    }, { slug, options });
  }
}

const data = (page, name) => page.locator('form').evaluate((form, field) => new FormData(form).getAll(field), name);

test('Date Range Picker handles inclusive blocked periods, ordered dates and authored presets', async ({ page }) => {
  await setup(page, 'date-range-picker', { disabledDates: ['2027-05-15'] });
  const start = page.getByLabel('Start date');
  const end = page.getByLabel('End date');
  await start.fill('2027-07-10');
  await end.fill('2027-07-09');
  await expect(page.locator('[data-date-range-error]')).toContainText('on or after');
  expect(await end.evaluate(input => input.validity.customError)).toBe(true);

  await page.getByRole('button', { name: 'April survey week' }).click();
  await expect(start).toHaveValue('2027-04-01');
  await expect(end).toHaveValue('2027-04-07');
  await expect(page.locator('[data-date-range-summary]')).toContainText('Apr');
  await page.getByRole('button', { name: 'May surveys' }).click();
  await expect(page.locator('[data-date-range-error]')).toContainText('unavailable date');
  await expect(end).toHaveValue('2027-04-07');
  expect(await data(page, 'start')).toEqual(['2027-04-01']);
});

test('Transfer List searches and moves only eligible values while retaining native submission', async ({ page }) => {
  await setup(page, 'transfer-list');
  const available = page.getByRole('listbox', { name: 'Available', exact: true });
  const chosen = page.getByRole('listbox', { name: 'Selected', exact: true });
  await expect(available.getByRole('option', { name: 'Archived sections' })).toBeDisabled();
  await available.selectOption('inspection');
  await page.getByRole('button', { name: 'Add selected' }).focus();
  await page.keyboard.press('Enter');
  await expect(chosen.getByRole('option', { name: 'Inspection' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search available sections' }).fill('mate');
  await expect(page.locator('[data-transfer-count=available]')).toHaveText('1 of 3 shown');
  await page.getByRole('button', { name: 'Add all shown' }).click();
  expect(await data(page, 'sections')).toEqual(['overview', 'inspection', 'materials']);
  await page.getByRole('button', { name: 'Remove all shown' }).click();
  expect(await data(page, 'sections')).toEqual([]);
  await page.evaluate(() => window.disposeField());
  await expect(page.getByRole('listbox', { name: 'Report sections' })).toBeVisible();
});

test('Currency Input preserves precision beyond floating point and validates local separators', async ({ page }) => {
  await setup(page, 'currency-input');
  const input = page.getByRole('textbox', { name: 'Travel allowance (EUR)' });
  await expect(input).toHaveValue(/1\.250,50\s*€/);
  await input.fill('9.007.199.254.740.993,01');
  expect(await data(page, 'allowance')).toEqual(['9007199254740993.01']);
  await input.blur();
  await expect(input).toHaveValue(/9\.007\.199\.254\.740\.993,01\s*€/);
  await input.fill('1.2,3');
  expect(await input.evaluate(element => element.validity.customError)).toBe(true);
  await input.fill('-0,01');
  expect(await data(page, 'allowance')).toEqual(['-0.01']);
  await page.evaluate(() => window.disposeField());
  await expect(input).toHaveValue('-0.01');
  expect(await data(page, 'allowance')).toEqual(['-0.01']);
});

test('Masked Input keeps Unicode slot values, caret edits, pasted normalization and raw submission', async ({ page }) => {
  await setup(page, 'masked-input');
  const input = page.getByRole('textbox', { name: 'Report reference' });
  await input.focus();
  await input.evaluate(element => {
    const event = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: { getData: () => 'äB 20-48' } });
    element.dispatchEvent(event);
  });
  await expect(input).toHaveValue('äB-2048');
  expect(await data(page, 'report')).toEqual(['äB2048']);
  await input.evaluate(element => element.setSelectionRange(3, 3));
  await page.keyboard.press('Backspace');
  await expect(input).toHaveValue('ä-2048');
  expect(await input.evaluate(element => element.validity.customError)).toBe(true);
  await page.keyboard.insertText('X');
  await expect(input).toHaveValue('äX-2048');
  expect(await data(page, 'report')).toEqual(['äX2048']);
});

test('structured forms remain usable without optional modules', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [component, label] of [
    ['date-range-picker', 'Start date'],
    ['transfer-list', 'Report sections'],
    ['currency-input', 'Travel allowance (EUR)'],
    ['masked-input', 'Report reference'],
  ]) {
    await setup(page, component, {}, { enhanced: false });
    await expect(page.getByLabel(label, { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
  }
});

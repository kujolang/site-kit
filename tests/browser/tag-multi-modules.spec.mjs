import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const source = (slug, file) => readFileSync(new URL(`../../components/${slug}/${file}`, import.meta.url), 'utf8');

async function fixture(page, slug, file = 'example.html') {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="kujo-light">
    <head><title>Form fields</title><link rel="stylesheet" href="/dist/sitekit.css"></head>
    <body><main class="sk-container sk-stack"><h1>Report settings</h1>${source(slug, file)}</main></body></html>`);
}

async function initialise(page, slug) {
  await page.addScriptTag({ content: source(slug, slug + '.js') });
  await page.evaluate(slug => {
    window.disposeOptionField = SiteKitModules[slug](document.querySelector('.sk-' + slug), slug === 'tag-input'
      ? { reorder: true, suggestions: ['Planning'], validate: value => !value.startsWith('#') || 'Enter a label without a hash.' }
      : {});
  }, slug);
}

function formValues(page, name) {
  return page.locator('form').evaluate((form, field) => new FormData(form).getAll(field), name);
}

test('tags validate, edit, reorder and serialize through the host form', async ({ page }) => {
  await fixture(page, 'tag-input');
  const fallback = page.getByRole('textbox', { name: 'Report topics, one per line' });
  await expect(fallback).toHaveValue('Accessibility\nDocumentation');
  await initialise(page, 'tag-input');

  const input = page.getByLabel('Report topic', { exact: true });
  const status = page.getByRole('status');
  await expect(fallback).toBeHidden();
  expect(await formValues(page, 'topic')).toEqual(['Accessibility', 'Documentation']);
  await input.fill('accessibility');
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('That tag already exists.');
  await input.fill('#literal');
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('Enter a label without a hash.');
  await input.fill('Planning');
  await page.keyboard.press('Enter');
  expect(await formValues(page, 'topic')).toEqual(['Accessibility', 'Documentation', 'Planning']);
  await input.fill('Fourth');
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('The tag limit has been reached.');

  await page.getByRole('button', { name: 'Edit Planning' }).click();
  await input.fill('Performance');
  await page.getByRole('button', { name: 'Save tag' }).click();
  await page.getByRole('button', { name: 'Move Performance earlier' }).click();
  expect(await formValues(page, 'topic')).toEqual(['Accessibility', 'Performance', 'Documentation']);
  await page.getByRole('button', { name: 'Remove Documentation' }).click();
  expect(await formValues(page, 'topic')).toEqual(['Accessibility', 'Performance']);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  expect(await page.locator('html').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(391);

  await page.getByRole('button', { name: 'Reset topics' }).click();
  await expect.poll(() => formValues(page, 'topic')).toEqual(['Accessibility', 'Documentation']);
  await page.evaluate(() => window.disposeOptionField());
  await expect(fallback).toHaveValue('Accessibility\nDocumentation');
});

test('multi select searches groups, caps visible selection and preserves native form state', async ({ page }) => {
  await fixture(page, 'multi-select');
  const sourceSelect = page.getByRole('listbox', { name: 'Report regions' });
  await expect(sourceSelect).toBeVisible();
  await initialise(page, 'multi-select');
  const input = page.getByRole('searchbox', { name: 'Filter report regions' });
  const status = page.getByRole('status');
  await expect(sourceSelect).toBeHidden();
  expect(await formValues(page, 'region')).toEqual(['ridge']);
  await input.fill('woodland');
  await expect(page.getByRole('checkbox', { name: 'Forest' })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Harbor' })).toBeHidden();
  await page.getByRole('button', { name: 'Select matching regions' }).click();
  expect(await formValues(page, 'region')).toEqual(['ridge', 'forest']);

  await input.fill('Southern district');
  await page.getByRole('button', { name: 'Select matching regions' }).click();
  expect(await formValues(page, 'region')).toEqual(['ridge', 'forest', 'harbor']);
  await expect(page.getByRole('checkbox', { name: 'Valley' })).toBeDisabled();
  await expect(page.getByRole('checkbox', { name: 'Closed survey area' })).toBeDisabled();
  await expect(status).toContainText('selection limit');
  await page.getByRole('button', { name: 'Remove Forest' }).click();
  await expect(page.getByRole('checkbox', { name: 'Valley' })).toBeEnabled();
  await input.fill('not-present');
  await expect(status).toContainText('No options match.');
  await page.getByRole('button', { name: 'Clear selections' }).click();
  expect(await formValues(page, 'region')).toEqual([]);
  expect(await page.locator('form').evaluate(form => form.checkValidity())).toBe(false);
  await expect(input).toBeFocused();
  await page.getByRole('button', { name: 'Reset regions' }).click();
  await expect.poll(() => formValues(page, 'region')).toEqual(['ridge']);
  await expect(input).toHaveValue('');
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);

  await page.evaluate(() => window.disposeOptionField());
  await expect(sourceSelect).toBeVisible();
  expect(await formValues(page, 'region')).toEqual(['ridge']);
});

test('multi select keeps unavailable authored choices and refreshes added options', async ({ page }) => {
  await fixture(page, 'multi-select', 'example-filterable.html');
  await initialise(page, 'multi-select');
  await expect(page.getByRole('list', { name: 'Selected regions' })).toContainText('Closed survey area (Unavailable)');
  await expect(page.getByRole('button', { name: 'Remove Closed survey area' })).toHaveCount(0);
  expect(await formValues(page, 'region')).toEqual(['ridge']);
  await page.evaluate(() => {
    const select = document.querySelector('select[multiple]');
    select.append(new Option('New survey zone', 'new'));
  });
  await page.getByRole('searchbox', { name: 'Filter report regions' }).fill('new survey');
  await page.getByRole('checkbox', { name: 'New survey zone' }).check();
  expect(await formValues(page, 'region')).toEqual(['ridge', 'new']);
});

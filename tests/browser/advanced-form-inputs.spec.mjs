import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const example = (component, name = 'example.html') => readFileSync(`components/${component}/${name}`, 'utf8');
const controls = ['otp-input', 'password-input', 'time-picker', 'range-slider'];

async function load(page, markup, { theme = 'kujo-light', modules = [] } = {}) {
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="${theme}"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Form controls</title><link rel="stylesheet" href="/dist/sitekit.css"></head><body><main><h1>Form controls</h1><form>${markup}</form></main></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  for (const name of modules) await page.addScriptTag({ url: '/dist/modules/' + name + '.js' });
  await page.evaluate((names) => {
    window.disposeControls = Object.fromEntries(names.map(name => [name, [...document.querySelectorAll('.sk-' + name)].map(root => SiteKitModules[name](root))]));
  }, modules);
}

async function paste(locator, value) {
  await locator.evaluate((input, text) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', text);
    input.dispatchEvent(new ClipboardEvent('paste', { clipboardData, cancelable: true, bubbles: true }));
  }, value);
}

test('OTP input keeps one code value with native autocomplete and normalized paste', async ({ page }) => {
  await load(page, example('otp-input') + example('otp-input', 'example-alphanumeric.html'), { modules: ['otp-input'] });
  const numeric = page.locator('#otp-code');
  const alpha = page.locator('#otp-text-code');
  await expect(numeric).toHaveAttribute('autocomplete', 'one-time-code');
  await numeric.focus();
  await paste(numeric, '01-23 45');
  await expect(numeric).toHaveValue('012345');
  await numeric.evaluate(input => input.setSelectionRange(1, 3));
  await paste(numeric, '89-');
  await expect(numeric).toHaveValue('089345');
  await paste(alpha, 'Aa-90 bc-DE');
  await expect(alpha).toHaveValue('Aa90bcDE');
  await expect(alpha).toHaveAttribute('minlength', '8');
  await numeric.fill('123');
  expect(await numeric.evaluate(input => input.checkValidity())).toBe(false);
  await numeric.evaluate(input => { input.readOnly = true; });
  await paste(numeric, '999');
  await expect(numeric).toHaveValue('123');
});

test('password visibility preserves password manager hints, paste and selected text', async ({ page }) => {
  await load(page, example('password-input'), { modules: ['password-input'] });
  const input = page.getByLabel('New password', { exact: true });
  await expect(input).toHaveAttribute('autocomplete', 'new-password');
  await input.fill('Long Local Survey Phrase 12!');
  await input.evaluate(field => field.setSelectionRange(1, 5));
  const toggle = page.getByRole('button', { name: 'Show password' });
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(input).toHaveAttribute('type', 'text');
  expect(await input.evaluate(field => [field.selectionStart, field.selectionEnd])).toEqual([1, 5]);
  await expect(page.getByRole('meter')).toHaveAttribute('value', '4');
  await page.evaluate(() => window.disposeControls['password-input'][0]());
  await expect(input).toHaveAttribute('type', 'password');
  await expect(input).toHaveValue('Long Local Survey Phrase 12!');
  await expect(toggle).toHaveCount(0);
});

test('time picker distinguishes 24-hour and 12-hour display and preserves native constraints', async ({ page }) => {
  await load(page, example('time-picker') + example('time-picker', 'example-twelve.html'), { modules: ['time-picker'] });
  const visit = page.getByLabel('Visit time', { exact: true });
  const office = page.getByLabel('Office hour', { exact: true });
  const display = page.locator('[data-time-display]');
  await expect(display.first()).toHaveText('13:30');
  await expect(display.last()).toHaveText(/01:30\s?p\.?m\.?/i);
  await visit.fill('13:31');
  expect(await visit.evaluate(input => input.validity.stepMismatch)).toBe(true);
  await expect(display.first()).toBeHidden();
  await visit.fill('17:15');
  expect(await visit.evaluate(input => input.validity.rangeOverflow)).toBe(true);
  await office.fill('09:00');
  await expect(display.last()).toHaveText(/09:00\s?a\.?m\.?/i);
  expect(await page.locator('form').evaluate(form => new FormData(form).getAll('visitTime'))).toEqual(['17:15', '09:00']);
});

test('range slider syncs both handles and numeric alternatives, blocks crossed bounds and honors locked inputs', async ({ page }) => {
  await load(page, example('range-slider'), { modules: ['range-slider'] });
  const lower = page.getByRole('slider', { name: 'Minimum duration', exact: true });
  const upper = page.getByRole('slider', { name: 'Maximum duration', exact: true });
  const firstNumber = page.getByRole('spinbutton', { name: 'Minimum duration (minutes)' });
  const secondNumber = page.getByRole('spinbutton', { name: 'Maximum duration (minutes)' });
  await lower.focus();
  await page.keyboard.press('ArrowRight');
  await expect(firstNumber).toHaveValue('25');
  await firstNumber.fill('65');
  await expect(page.getByRole('status')).toHaveText('The maximum must be at least the minimum.');
  expect(await secondNumber.evaluate(input => input.validity.customError)).toBe(true);
  await secondNumber.fill('75');
  await expect(lower).toHaveValue('65');
  await expect(upper).toHaveValue('75');
  await lower.focus();
  await page.keyboard.press('End');
  await expect(firstNumber).toHaveValue('75');
  expect(await page.locator('form').evaluate(form => Object.fromEntries(new FormData(form)))).toEqual({ minimum: '75', maximum: '75' });
  await firstNumber.evaluate(input => { input.readOnly = true; });
  await expect(lower).toBeDisabled();
  await page.evaluate(() => window.disposeControls['range-slider'][0]());
  await expect(firstNumber).toBeVisible();
  await expect(lower).toHaveCount(0);
});

for (const theme of ['kujo-light', 'kujo-dark', 'personal-dark']) {
  test(`advanced forms keep native fallback, accessible labels and narrow fit in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const markup = controls.map(name => example(name)).join('');
    await load(page, markup, { theme });
    for (const control of ['Verification code', 'New password', 'Visit time', 'Minimum duration (minutes)']) {
      await expect(page.getByLabel(control, { exact: true })).toBeVisible();
    }
    await expect(page.getByRole('slider')).toHaveCount(0);
    await load(page, markup, { theme, modules: controls });
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations).toEqual([]);
    await page.setViewportSize({ width: 320, height: 720 });
    await page.locator('html').evaluate(element => { element.dir = 'rtl'; element.style.fontSize = '200%'; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  });
}

test('range slider receives pointer input on the thumb without a second track', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await load(page, example('range-slider'), { modules: ['range-slider'] });
  const track = page.locator('[data-range-track]');
  const lower = page.getByRole('slider', { name: 'Minimum duration', exact: true });
  const start = await track.evaluate(element => {
    const rect = element.getBoundingClientRect();
    const size = Number.parseFloat(getComputedStyle(element).getPropertyValue('--sk-size-control-sm')) * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    return { x: rect.x + (size / 2) + (rect.width - size) * (20 / 120), y: rect.y + rect.height / 2 };
  });
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 100, start.y, { steps: 5 });
  await page.mouse.up();
  expect(Number(await lower.inputValue())).toBeGreaterThan(20);
});

import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const names = ['appointment-scheduler', 'presence-indicator', 'permission-matrix', 'notification-center'];
const sample = name => readFileSync(`components/${name}/example.html`, 'utf8');

async function render(page, markup, theme = 'kujo-light') {
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="${theme}"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Workspace tasks</title><link rel="stylesheet" href="/dist/sitekit.css"></head><body><main><h1>Workspace tasks</h1>${markup}</main></body></html>`);
}

async function loadModule(page, name) {
  await page.addScriptTag({ url: '/dist/modules/' + name + '.js' });
}

test('Appointment Scheduler shows the same instant in different zones and sends intent once', async ({ page }) => {
  await render(page, sample('appointment-scheduler'));
  await loadModule(page, 'appointment-scheduler');
  await page.evaluate(() => {
    const form = document.querySelector('.sk-appointment-scheduler');
    window.requests = [];
    window.disposeAppointment = SiteKitModules['appointment-scheduler'](form, {
      request: detail => new Promise((resolve, reject) => {
        window.requests.push(detail);
        window.settleAppointment = { resolve, reject };
      }),
    });
  });
  await expect(page.getByRole('radio', { name: /Unavailable/ })).toBeDisabled();
  await page.getByRole('radio', { name: /9:00/ }).check();
  await expect(page.locator('[data-appointment-summary]')).toContainText('30 min');
  await page.getByRole('combobox', { name: 'Time zone' }).selectOption('Europe/Paris');
  await expect(page.locator('[data-appointment-summary]')).toContainText(/3:00\s*PM/);
  await expect(page.locator('[data-appointment-summary]')).toContainText('Europe/Paris');
  await page.getByRole('button', { name: 'Request appointment' }).click();
  await expect(page.locator('[data-appointment-status]')).toHaveText('Sending appointment request…');
  await page.locator('form').evaluate(form => form.requestSubmit());
  expect(await page.evaluate(() => window.requests)).toEqual([
    { slotId: 'measurement-a', start: '2027-05-21T13:00:00Z', durationMinutes: 30, timezone: 'Europe/Paris' },
  ]);
  await page.evaluate(() => window.settleAppointment.reject(Error('Local fixture failure')));
  await expect(page.locator('[data-appointment-status]')).toHaveText('Request failed. Try again.');
  await page.getByRole('button', { name: 'Request appointment' }).click();
  await page.evaluate(() => window.settleAppointment.resolve());
  await expect(page.locator('[data-appointment-status]')).toHaveText('Appointment request sent.');
  await page.evaluate(() => window.disposeAppointment());
  await expect(page.locator('time').first()).toContainText('Detroit');
});

test('Presence Indicator gives all presence states visible text and distinct shapes', async ({ page }) => {
  await render(page, sample('presence-indicator'), 'personal-dark');
  const indicators = page.locator('.sk-presence-indicator');
  await expect(indicators).toHaveText(['Online', 'Away', 'Busy', 'Offline', 'Presence unknown']);
  const shapes = await indicators.evaluateAll(elements => elements.map(element =>
    getComputedStyle(element.querySelector('[aria-hidden=true]'), '::before').content));
  expect(new Set(shapes).size).toBe(5);
});

test('Permission Matrix proposes edits and changes state only with consumer confirmation', async ({ page }) => {
  await render(page, sample('permission-matrix'));
  const cell = page.getByRole('cell').filter({ hasText: 'Mixed across report groups' });
  await expect(cell.getByText('Mixed across report groups')).toBeVisible();
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await loadModule(page, 'permission-matrix');
  await page.evaluate(() => {
    const root = document.querySelector('.sk-permission-matrix');
    window.disposeMatrix = SiteKitModules['permission-matrix'](root);
    root.addEventListener('sitekit:permissionrequest', event => { window.permissionRequest = event.detail; });
  });
  const input = page.getByRole('checkbox', { name: 'Editor can edit every archived report' });
  await expect(input).toHaveJSProperty('indeterminate', true);
  await input.focus();
  await page.keyboard.press('Space');
  expect(await page.evaluate(() => window.permissionRequest)).toEqual({ role: 'editor', capability: 'edit-archive', allowed: true });
  await expect(input).toHaveJSProperty('indeterminate', true);
  await input.evaluate(element => {
    element.dataset.permissionState = 'allowed';
    element.closest('td').querySelector('[data-permission-label]').textContent = 'Allowed';
  });
  await expect(input).toBeChecked();
  await expect(input).toHaveJSProperty('indeterminate', false);
  await page.evaluate(() => window.disposeMatrix());
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await expect(page.getByText('Inherited from Workspace member')).toBeVisible();
});

test('Notification Center intersects filters and emits specific local mark-as-read changes', async ({ page }) => {
  await render(page, sample('notification-center'));
  await loadModule(page, 'notification-center');
  await page.evaluate(() => {
    const root = document.querySelector('.sk-notification-center');
    window.readUpdates = [];
    root.addEventListener('sitekit:notificationsread', event => window.readUpdates.push(event.detail.ids));
    window.disposeNotifications = SiteKitModules['notification-center'](root);
  });
  const category = page.getByRole('combobox', { name: 'Category' });
  await category.selectOption('reports');
  await page.getByRole('checkbox', { name: 'Unread only' }).check();
  await expect(page.getByRole('heading', { name: 'New review assignment' })).toHaveCount(0);
  const read = page.getByRole('button', { name: 'Mark April reports as read' });
  await read.focus();
  await page.keyboard.press('Enter');
  await expect(category).toBeFocused();
  await expect(page.getByText('No notifications match.')).toBeVisible();
  await expect(page.locator('[data-notification-count]')).toHaveText('1 unread');
  await page.getByRole('button', { name: 'Mark all as read' }).click();
  await expect(page.locator('[data-notification-count]')).toHaveText('0 unread');
  expect(await page.evaluate(() => window.readUpdates)).toEqual([['report-ready'], ['review-assigned']]);
  await page.evaluate(() => window.disposeNotifications());
  await expect(page.getByRole('heading', { name: 'New review assignment' })).toBeVisible();
});

test('transactional and collaboration examples retain narrow no-script access and automated accessibility', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await render(page, names.map(sample).join(''), 'kujo-dark');
  await expect(page.getByRole('button', { name: 'Request appointment' })).toBeVisible();
  await expect(page.getByRole('table', { name: 'Report workspace permissions' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View assignment' })).toBeVisible();
  for (const name of ['appointment-scheduler', 'permission-matrix', 'notification-center']) await loadModule(page, name);
  await page.evaluate(() => {
    for (const name of ['appointment-scheduler', 'permission-matrix', 'notification-center']) {
      SiteKitModules[name](document.querySelector('.sk-' + name));
    }
  });
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(result.violations).toEqual([]);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.locator('html').evaluate(element => { element.dir = 'rtl'; element.style.fontSize = '200%'; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
});

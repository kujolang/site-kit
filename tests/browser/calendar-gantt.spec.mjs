import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const calendar = readFileSync('components/calendar/example.html', 'utf8');
const gantt = readFileSync('components/gantt-chart/example.html', 'utf8');

async function open(page, markup, theme = 'kujo-light') {
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="${theme}"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Schedule</title><link rel="stylesheet" href="/dist/sitekit.css"></head><body><main><h1>Schedule</h1>${markup}</main></body></html>`);
  await page.evaluate(() => document.fonts.ready);
}

async function enable(page, name) {
  await page.addScriptTag({ url: '/dist/modules/' + name + '.js' });
  await page.evaluate(slug => {
    window['dispose-' + slug] = SiteKitModules[slug](document.querySelector('.sk-' + slug));
  }, name);
}

test('Calendar switches four views, moves date focus and projects timed but not all-day events', async ({ page }) => {
  await open(page, calendar);
  const fallback = page.locator('[data-calendar-source]');
  await expect(fallback).toHaveAttribute('open', '');
  await enable(page, 'calendar');
  const display = page.locator('[data-calendar-render]');
  await expect(display.getByRole('table', { name: 'May 2027' })).toBeVisible();
  await expect(display.getByText('All day · Coordinator availability')).toBeVisible();
  await expect(display.getByRole('link', { name: 'Door measurement' })).toHaveAttribute('href', '#calendar-event-details');

  const selection = page.locator('[data-calendar-date]');
  const view = page.getByRole('combobox', { name: 'View' });
  const zone = page.getByRole('combobox', { name: 'Time zone' });
  const initiallySelected = display.locator('[data-calendar-day][tabindex="0"]');
  await initiallySelected.focus();
  await page.keyboard.press('ArrowRight');
  await expect(selection).toHaveValue('2027-05-22');
  await expect(initiallySelected).toBeFocused();

  await view.selectOption('week');
  await expect(display.getByRole('table', { name: /Week of Monday, May 17/ })).toBeVisible();
  await expect(display.getByText(/Evening survey/)).toBeVisible();
  await zone.selectOption('Europe/Paris');
  await expect(display.getByText(/Evening survey/)).toHaveCount(0);
  await expect(display.getByText('All day · Coordinator availability')).toBeVisible();
  await selection.fill('2027-05-21');
  await view.selectOption('day');
  await expect(display.getByRole('heading', { name: /Friday, May 21/ })).toBeVisible();
  await expect(display.getByText(/3:00\s*PM/)).toBeVisible();
  await page.getByRole('button', { name: 'Next period' }).click();
  await expect(selection).toHaveValue('2027-05-22');
  await view.selectOption('agenda');
  await expect(display.getByText(/Evening survey/)).toBeVisible();

  await page.evaluate(() => window['dispose-calendar']());
  await expect(fallback).toHaveAttribute('open', '');
  await expect(display).toBeEmpty();
});

test('Gantt Chart draws inclusive ranges, progress, milestones and bounded dependency markers', async ({ page }) => {
  await open(page, gantt.replace('data-depends-on="survey"', 'data-depends-on="survey missing"'));
  await expect(page.getByRole('table', { name: 'Schedule, dependencies and completion' })).toBeVisible();
  await enable(page, 'gantt-chart');
  const graphic = page.locator('[data-gantt-render] svg');
  const tasks = graphic.locator('[data-gantt-task]');
  await expect(tasks).toHaveCount(3);
  await expect(tasks.first().locator('.sk-gantt-chart__bar')).toHaveAttribute('width', '142');
  await expect(tasks.first().locator('.sk-gantt-chart__progress')).toHaveAttribute('width', '106.5');
  await expect(graphic.locator('.sk-gantt-chart__milestone')).toHaveCount(1);
  await expect(graphic.locator('.sk-gantt-chart__dependency')).toHaveCount(2);
  await expect(page.locator('[data-gantt-status]')).toHaveText('1 dependency links have no matching task.');
  const oldWidth = Number(await graphic.getAttribute('width'));
  await page.getByRole('combobox', { name: 'Date scale' }).selectOption('day');
  expect(Number(await graphic.getAttribute('width'))).toBeGreaterThan(oldWidth);
  await page.evaluate(() => window['dispose-gantt-chart']());
  await expect(graphic).toHaveCount(0);
  await expect(page.getByRole('table', { name: 'Schedule, dependencies and completion' })).toBeVisible();
});

test('calendar and Gantt retain their accessible lists and bound reflow at a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, calendar + gantt, 'kujo-dark');
  await expect(page.getByText('Coordinator availability')).toBeVisible();
  await expect(page.getByRole('table')).toHaveCount(1);
  await enable(page, 'calendar');
  await enable(page, 'gantt-chart');
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axe.violations).toEqual([]);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.locator('html').evaluate(root => { root.dir = 'rtl'; root.style.fontSize = '200%'; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
});

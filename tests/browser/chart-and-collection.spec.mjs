import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const plots = ['line-chart', 'area-chart', 'bar-chart', 'donut-chart', 'gauge-chart', 'heatmap', 'sparkline', 'scatter-plot', 'treemap'];
const example = (slug) => readFileSync(new URL(`../../components/${slug}/example.html`, import.meta.url), 'utf8');

async function fixture(page, content, width = 390) {
  await page.setViewportSize({ width, height: 844 });
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="kujo-dark"><head><title>Chart and collection fixtures</title>
    <link rel="stylesheet" href="/dist/sitekit.css"></head><body><main><h1>Workspace overview</h1>${content}</main></body></html>`);
}

test('authored charts render offline data and one script enhances every plot family', async ({ page }) => {
  await fixture(page, plots.map(example).join(''));
  for (const slug of plots) {
    const chart = page.locator(`.sk-${slug}`);
    await expect(chart.locator('table caption')).toBeVisible();
    await expect(chart.locator('[data-sk-chart-plot] svg')).toBeVisible();
    await expect(chart.getByRole('slider')).toHaveCount(0);
  }
  await page.addScriptTag({ url: '/dist/modules/line-chart.js' });
  await page.evaluate((slugs) => {
    window.chartDisposers = slugs.map((slug) => {
      const root = document.querySelector('.sk-' + slug);
      const dispose = window.SiteKitModules[slug](root, { locale: 'de-DE' });
      if (dispose !== window.SiteKitModules[slug](root)) throw new Error('Duplicate instance');
      return dispose;
    });
  }, plots);

  for (const slug of plots) {
    const chart = page.locator(`.sk-${slug}`);
    await expect(chart.getByRole('slider', { name: 'Inspect plotted values' })).toBeVisible();
    await expect(chart.locator('output')).not.toHaveText('');
    expect(await chart.locator('[data-sk-chart-plot] svg').evaluate((svg) => svg.outerHTML)).not.toMatch(/NaN|Infinity/);
  }
  const trend = page.locator('.sk-line-chart');
  await expect(page.locator('.sk-donut-chart [data-chart-selected]')).toHaveCSS('stroke-width', '42px');
  await expect(page.locator('.sk-gauge-chart [data-chart-selected]')).toHaveCSS('stroke-width', '36px');
  const start = await trend.locator('output').textContent();
  await trend.getByRole('slider').focus();
  await page.keyboard.press('ArrowRight');
  await expect(trend.locator('output')).not.toHaveText(start);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.evaluate(() => window.chartDisposers.forEach((dispose) => dispose()));
  await expect(trend.getByRole('slider')).toHaveCount(0);
  await expect(trend.locator('table')).toBeVisible();
});

test('oversized chart data keeps the authored plot and complete table', async ({ page }) => {
  await fixture(page, example('line-chart'));
  await page.addScriptTag({ url: '/dist/modules/line-chart.js' });
  const chart = page.locator('.sk-line-chart');
  expect(await chart.evaluate((root) => {
    const rows = root.querySelector('tbody');
    const rest = Array.from({ length: 115 }, () => rows.rows[0].cloneNode(true));
    rows.append(...rest);
    const initialPlot = root.querySelector('svg');
    window.disposeChart = window.SiteKitModules['line-chart'](root);
    return root.querySelector('svg') === initialPlot;
  })).toBe(true);
  await expect(chart.getByText('The interactive chart supports', { exact: false })).toBeVisible();
  await expect(chart.locator('tbody tr')).toHaveCount(121);
  await expect(chart.getByRole('slider')).toHaveCount(0);
  await page.evaluate(() => window.disposeChart());
  await expect(chart.getByText('The interactive chart supports', { exact: false })).toHaveCount(0);
});

test('bounded chart rendering distinguishes negative and missing observations', async ({ page }) => {
  await fixture(page, example('bar-chart'));
  await page.addScriptTag({ url: '/dist/modules/line-chart.js' });
  const result = await page.locator('.sk-bar-chart').evaluate((chart) => {
    chart.dataset.variant = 'proportional';
    const cell = chart.querySelector('tbody tr td');
    cell.textContent = 'Unavailable';
    const dispose = window.SiteKitModules['bar-chart'](chart);
    const text = Array.from(chart.querySelectorAll('svg title')).map((mark) => mark.textContent);
    dispose();
    return text;
  });
  expect(result).toHaveLength(7);
  expect(result.some((mark) => mark.includes('-7'))).toBe(true);
  expect(result.some((mark) => mark.includes('Unavailable'))).toBe(false);
});

test('activity filter updates only its own authored group and restores fallback', async ({ page }) => {
  await fixture(page, example('activity-feed') + example('timeline') + example('data-list'));
  const feed = page.locator('.sk-activity-feed');
  await expect(feed.getByRole('combobox')).toHaveCount(0);
  await expect(feed.getByText('Avery Morgan')).toBeVisible();
  await expect(page.locator('.sk-data-list dl')).toHaveCount(2);
  await page.locator('.sk-timeline summary').click();
  await expect(page.getByText('Allow 45 minutes', { exact: false })).toBeVisible();
  await page.addScriptTag({ url: '/dist/modules/activity-feed.js' });
  await feed.evaluate((root) => { window.finishFeed = window.SiteKitModules['activity-feed'](root); });
  await feed.getByRole('combobox').selectOption('review');
  await expect(feed.getByText('Avery Morgan')).toBeHidden();
  await expect(feed.getByText('Jordan Reed')).toBeVisible();
  await expect(feed.getByRole('status')).toHaveText('1 activity');
  await feed.getByRole('combobox').selectOption('delivery');
  await expect(feed.getByText('No activity matches this filter.')).toBeVisible();
  await expect(page.getByText('Allow 45 minutes', { exact: false })).toBeVisible();
  await page.evaluate(() => window.finishFeed());
  await expect(feed.getByRole('combobox')).toHaveCount(0);
  await expect(feed.getByText('Avery Morgan')).toBeVisible();
});

test('compact charts retain legible keys, marks and reversible value inspection', async ({ page }) => {
  await fixture(page, plots.map(example).join('') + example('metric-card'));
  await page.addScriptTag({ url: '/dist/modules/line-chart.js' });
  await page.evaluate((ids) => {
    window.resetPlots = ids.map((id) => window.SiteKitModules[id](document.querySelector('.sk-' + id)));
  }, plots);
  await expect(page.locator('.sk-line-chart .sk-chart__legend span')).toHaveText(['North team', 'South team']);
  await expect(page.locator('.sk-bar-chart .sk-chart__zero')).toHaveCount(1);
  await expect(page.locator('.sk-heatmap .sk-chart__missing')).toHaveCount(1);
  await expect(page.locator('.sk-gauge-chart .sk-chart__total')).toHaveText('76%');
  await expect(page.locator('.sk-gauge-chart .sk-chart__threshold')).toHaveCount(2);
  await expect(page.locator('.sk-scatter-plot rect.sk-chart__mark')).not.toHaveCount(0);
  await expect(page.locator('.sk-donut-chart .sk-chart__legend')).toContainText('Email · 57.8%');
  await expect(page.locator('.sk-treemap .sk-chart__leaf').first()).toHaveText('Reports');
  await expect(page.locator('.sk-metric-card__comparison')).toContainText('Down 6 minutes');
  await expect(page.locator('.sk-sparkline table')).toBeHidden();
  await page.locator('.sk-sparkline summary').click();
  await expect(page.locator('.sk-sparkline table')).toBeVisible();
  await page.evaluate(() => window.resetPlots.forEach((dispose) => dispose()));
  await expect(page.locator('.sk-sparkline details')).toHaveCount(0);
  await expect(page.locator('.sk-sparkline table')).toBeVisible();
});

test('workflow stages reorient on resize and short week schedules fit their viewport', async ({ page }) => {
  await fixture(page, example('workflow-graph') + example('gantt-chart'));
  for (const id of ['workflow-graph', 'gantt-chart']) {
    await page.addScriptTag({ url: '/dist/modules/' + id + '.js' });
    await page.evaluate((name) => {
      window[name] = window.SiteKitModules[name](document.querySelector('.sk-' + name));
    }, id);
  }
  const nodes = page.locator('.sk-workflow-graph__node');
  const coordinate = (attribute) => nodes.evaluateAll((items, key) => new Set(items.map((item) => item.getAttribute(key))).size, attribute);
  await expect.poll(() => coordinate('x')).toBe(1);
  await expect(page.locator('.sk-workflow-graph [data-state="passed"]')).toContainText('Passed');
  const timeline = page.locator('[data-gantt-render]');
  expect(await timeline.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.getByLabel('Date scale').selectOption('day');
  await expect(page.getByText('Scroll horizontally for more dates', { exact: false })).toBeVisible();
  await page.setViewportSize({ width: 960, height: 844 });
  await expect.poll(() => coordinate('y')).toBe(1);
  await page.evaluate(() => { window['workflow-graph'](); window['gantt-chart'](); });
  await expect(nodes).toHaveCount(0);
  await expect(timeline).toBeHidden();
});

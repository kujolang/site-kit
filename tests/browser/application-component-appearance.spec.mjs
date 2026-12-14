import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const specimens = [
  ['service-card', 'article'],
  ['data-table', 'section'],
  ['calendar', 'section'],
  ['approval-panel', 'section'],
  ['message-composer', 'form'],
  ['metric-card', 'article'],
];

for (const theme of ['kujo-light', 'kujo-dark', 'personal-dark']) {
  test(`application surfaces have readable spacing and reflow in ${theme}`, async ({ page }) => {
    await page.goto('/health');
    await page.setViewportSize({ width: 390, height: 844 });
    for (const [slug, element] of specimens) {
      const fragment = readFileSync(new URL(`../../components/${slug}/example.html`, import.meta.url), 'utf8');
      await page.setContent(`<!doctype html><html lang="en" data-theme="${theme}">
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <link rel="stylesheet" href="/dist/sitekit.css"><body>
        <main style="padding: 12px">${fragment}</main></body></html>`);
      const root = page.locator(`${element}.sk-${slug}`).first();
      await expect(root).toHaveCSS('padding-inline-start', '16px');
      const metrics = await root.evaluate((surface) => {
        const style = getComputedStyle(surface);
        return {
          border: style.borderInlineStartColor,
          background: style.backgroundColor,
          viewport: document.documentElement.clientWidth,
          documentWidth: document.documentElement.scrollWidth,
        };
      });
      expect(metrics.border).not.toBe(metrics.background);
      expect(metrics.documentWidth, slug).toBeLessThanOrEqual(metrics.viewport + 1);
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    const field = page.locator('textarea').first();
    if (await field.count()) await expect(field).toHaveCSS('font-size', '16px');
  });
}

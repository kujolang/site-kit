import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const editorial = {
  'case-study-card': 'with-image',
  'service-card': 'with-icon',
  'process-steps': 'vertical',
  'comparison-matrix': 'detailed',
  'location-card': 'map-preview',
  'article-card': 'featured',
  'author-bio': 'short',
  'article-metadata': 'compact',
  footnotes: 'repeated-reference',
  changelog: 'compact',
};

function example(slug, alternate = false) {
  const name = alternate ? `example-${editorial[slug]}.html` : 'example.html';
  return readFileSync(new URL(`../../components/${slug}/${name}`, import.meta.url), 'utf8');
}

async function render(page, body, theme = 'kujo-light') {
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="${theme}"><head><title>Publishing components</title>
  <link rel="stylesheet" href="/dist/sitekit.css"></head><body><main class="sk-container sk-stack"><h1>Publishing components</h1>${body}</main></body></html>`);
}

for (const [theme, alternate] of [['kujo-light', false], ['kujo-dark', true], ['personal-dark', true]]) {
  test(`editorial and service fixtures reflow in ${theme}`, async ({ page }) => {
    await render(page, Object.keys(editorial).map(slug => example(slug, alternate)).join(''), theme);
    for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }]) {
      await page.setViewportSize(viewport);
      expect(await page.locator('html').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(viewport.width + 1);
    }
    await page.setViewportSize({ width: 320, height: 800 });
    await page.locator('html').evaluate(element => { element.dir = 'rtl'; element.style.fontSize = '200%'; });
    expect(await page.locator('html').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(321);
    const images = page.locator('main img');
    if (alternate) {
      await expect(images).toHaveCount(3);
      expect(await images.evaluateAll(nodes => nodes.every(node => node.complete && node.naturalWidth > 0))).toBe(true);
    }
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations).toEqual([]);
  });
}

test('footnote return anchors, location details and comparison semantics work without a script', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await render(page, example('footnotes', true) + example('location-card', true) + example('comparison-matrix', true) + example('article-metadata'));
  const reference = page.getByRole('link', { name: 'Footnote 1, second reference' });
  await reference.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#clearance-footnote-1$/);
  await page.getByRole('link', { name: 'Return to second reference' }).click();
  await expect(page).toHaveURL(/#clearance-ref-2$/);
  await page.getByRole('link', { name: 'Read directions' }).click();
  await expect(page).toHaveURL(/#ridge-park-directions$/);
  const matrix = page.getByRole('region', { name: 'Support plan matrix' });
  await expect(matrix.getByRole('table', { name: 'Support plan capabilities' })).toBeVisible();
  await expect(matrix.getByRole('columnheader', { name: 'On-site' })).toBeVisible();
  await expect(matrix.locator('th[scope="rowgroup"]')).toHaveCount(2);
  await expect(page.locator('time[datetime="PT6M"]')).toHaveText('6 minutes');
  await expect(page.locator('script')).toHaveCount(0);
});

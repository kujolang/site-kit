import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import fs from 'node:fs';

const example = (slug, file = 'example.html') => fs.readFileSync(new URL(`../../components/${slug}/${file}`, import.meta.url), 'utf8');
const components = ['aspect-ratio', 'scroll-area', 'kbd', 'button-group', 'avatar-group', 'bottom-navigation', 'table-of-contents', 'page-header', 'status-bar'];
const viewports = [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }];

async function render(page, html, { theme = 'kujo-light', direction = 'ltr' } = {}) {
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="${theme}" dir="${direction}"><head><title>Workspace foundations</title><link rel="stylesheet" href="/dist/sitekit.css"></head><body><main class="sk-container sk-stack"><h1>Workspace foundations</h1>${html}</main></body></html>`);
  await page.evaluate(() => document.fonts.ready);
}

function violations(page) {
  return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze().then(result => result.violations);
}

test.describe('static application foundations', () => {
  for (const theme of ['kujo-light', 'kujo-dark', 'personal-dark']) {
    test(`native examples reflow with ${theme}`, async ({ page }) => {
      const markup = components.map(slug => example(slug)).join('');
      await render(page, markup, { theme });
      for (const viewport of viewports) {
        await page.setViewportSize(viewport);
        expect(await page.locator('html').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(viewport.width + 1);
      }
      await page.setViewportSize({ width: 320, height: 800 });
      await page.locator('html').evaluate(element => {
        element.dir = 'rtl';
        element.style.fontSize = '200%';
      });
      expect(await page.locator('html').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(321);
      expect(await violations(page)).toEqual([]);
    });
  }

  test('media reserves the declared ratio and native scrolling is keyboard reachable', async ({ page }) => {
    await page.setViewportSize(viewports[0]);
    await render(page, example('aspect-ratio') + example('aspect-ratio', 'example-advanced.html') + example('scroll-area'));
    for (const [index, ratio] of [16 / 9, 1, 4 / 3].entries()) {
      const bounds = await page.locator('.sk-aspect-ratio').nth(index).boundingBox();
      expect(bounds.width / bounds.height).toBeCloseTo(ratio, 1);
    }
    const area = page.getByRole('region', { name: 'Inspection notes' });
    const sticky = await area.getByRole('heading').boundingBox();
    await area.focus();
    await page.keyboard.press('PageDown');
    await expect.poll(() => area.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
    const moved = await area.getByRole('heading').boundingBox();
    expect(moved.y).toBeCloseTo(sticky.y, 0);
  });

  test('native actions, member disclosure and ordinary section links work offline without initialization', async ({ page, context }) => {
    await render(page, example('button-group') + example('avatar-group') + example('bottom-navigation') + example('table-of-contents'));
    await context.setOffline(true);
    const name = page.getByRole('textbox', { name: 'Request name' });
    await name.fill('Edited request');
    await page.getByRole('button', { name: 'Reset changes' }).focus();
    await page.keyboard.press('Enter');
    await expect(name).toHaveValue('Draft');
    await expect(page.getByRole('button', { name: 'Publish' })).toBeDisabled();

    const group = page.locator('.sk-avatar-group');
    await group.evaluate(element => element.removeAttribute('data-layout'));
    const avatars = await group.locator('.sk-avatar').evaluateAll(elements =>
      elements.map(element => element.getBoundingClientRect().toJSON()));
    expect(avatars[1].x).toBeLessThan(avatars[0].right);
    const more = page.locator('.sk-avatar-group__overflow summary');
    await more.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Mika Solberg')).toBeVisible();
    await page.getByRole('link', { name: 'Inbox' }).click();
    await expect(page).toHaveURL(/#destination-inbox$/);
    await page.getByRole('link', { name: 'Copy local assets' }).click();
    await expect(page).toHaveURL(/#setup-assets$/);
    await expect(page.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page');
  });

  test('advanced examples coexist with existing behavior and contain meaningful state', async ({ page }) => {
    await page.setViewportSize(viewports[0]);
    await render(page, components.map(slug => example(slug, 'example-advanced.html')).join('') + example('kbd', 'example-sequence.html'));
    const jsonLink = page.getByRole('link', { name: 'Export JSON' });
    const split = page.locator('.sk-button-group__split summary');
    await expect(jsonLink).toBeHidden();
    await split.focus();
    await page.keyboard.press('Enter');
    await expect(jsonLink).toBeVisible();
    await page.addScriptTag({ url: '/dist/sitekit.js' });
    await page.locator('.sk-button-group').evaluate(element => window.SiteKit.dispose(element));
    await split.focus();
    await page.keyboard.press('Enter');
    await expect(jsonLink).toBeHidden();
    await page.keyboard.press('Enter');
    await expect(jsonLink).toBeVisible();
    await expect(page.getByRole('progressbar', { name: 'Records imported' })).toHaveAttribute('value', '40');
    await expect(page.locator('kbd kbd')).toHaveText(['Ctrl', 'S', 'Command', 'S']);
    await expect(page.getByText('Waiting for connection')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Build the release' })).toHaveAttribute('aria-current', 'location');
    expect(await violations(page)).toEqual([]);
  });
});

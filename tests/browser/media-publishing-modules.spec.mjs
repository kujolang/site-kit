import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const source = (slug, file) => readFileSync(new URL(`../../components/${slug}/${file}`, import.meta.url), 'utf8');

async function render(page, slug) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="kujo-light">
  <head><title>Media demonstration</title><link rel="stylesheet" href="/dist/sitekit.css"></head>
  <body><main class="sk-container sk-stack"><h1>Media demonstration</h1>${source(slug, 'example.html')}</main></body></html>`);
}

async function initialise(page, slug, owner = slug) {
  await page.addScriptTag({ content: source(owner, owner + '.js') });
  await page.evaluate(slug => {
    window.disposeMediaModule = SiteKitModules[slug](document.querySelector('.sk-' + slug));
  }, slug);
}

test('lightbox navigates images, zooms, and restores focus and fallback links', async ({ page }) => {
  await render(page, 'lightbox');
  const opener = page.getByRole('link', { name: /A timber cabin/ });
  await expect(opener).toHaveAttribute('href', '#lightbox-north');
  await initialise(page, 'lightbox');
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Expanded media' });
  await expect(dialog.getByRole('button', { name: 'Close viewer' })).toBeFocused();
  await expect(dialog.getByRole('status')).toHaveText('1 of 2');
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByRole('status')).toHaveText('2 of 2');
  await expect(dialog.getByRole('img', { name: /A boardwalk through evergreens/ })).toBeVisible();
  await dialog.getByRole('button', { name: 'Zoom image' }).click();
  await expect(dialog.getByRole('region', { name: 'Expanded media view' })).toBeFocused();
  await expect(dialog.getByRole('button', { name: 'Zoom image' })).toHaveAttribute('aria-pressed', 'true');
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axe.violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await page.evaluate(() => window.disposeMediaModule());
  await opener.click();
  await expect(page).toHaveURL(/#lightbox-north$/);
});

test('media gallery filters eligible results and expands a local video', async ({ page }) => {
  await render(page, 'media-gallery');
  await expect(page.locator('video[controls]')).toHaveCount(1);
  const filter = page.getByRole('combobox', { name: 'Filter media' });
  await expect(filter).toBeHidden();
  await initialise(page, 'media-gallery', 'lightbox');
  await filter.selectOption('video');
  await expect(page.locator('[data-sk-gallery-status]')).toHaveText('1 item');
  await expect(page.locator('[data-sk-gallery-kind="image"]:visible')).toHaveCount(0);
  await page.getByRole('link', { name: 'Expand survey animation' }).click();
  const dialog = page.getByRole('dialog', { name: 'Expanded media' });
  await expect(dialog.locator('video[controls]')).toBeVisible();
  await expect(dialog.getByRole('status')).toHaveText('1 of 1');
  await expect(dialog.getByRole('button', { name: 'Next item' })).toBeDisabled();
  await expect(dialog.getByRole('button', { name: 'Zoom image' })).toBeHidden();
  await dialog.getByRole('button', { name: 'Close viewer' }).click();
  await expect(page.getByRole('link', { name: 'Expand survey animation' })).toBeFocused();
  await page.evaluate(() => window.disposeMediaModule());
  await expect(filter).toBeHidden();
  await expect(page.locator('[data-sk-gallery-kind="image"]:visible')).toHaveCount(2);
});

test('audio preserves native controls and synchronizes duration and playback speed', async ({ page }) => {
  await render(page, 'audio-player');
  const audio = page.locator('audio[controls]');
  const speed = page.getByRole('combobox', { name: 'Playback speed' });
  await expect(audio).toBeAttached();
  await expect(speed).toBeHidden();
  await page.getByText('Transcript', { exact: true }).click();
  await expect(page.getByText(/Three short tones of ascending pitch/)).toBeVisible();
  await initialise(page, 'audio-player');
  await expect(page.locator('[data-sk-audio-duration]')).toHaveText('0:01');
  await speed.selectOption('1.5');
  expect(await audio.evaluate(element => element.playbackRate)).toBe(1.5);
  await audio.evaluate(element => { element.currentTime = 0.5; });
  expect(await audio.evaluate(element => element.currentTime)).toBeCloseTo(0.5, 1);
  await page.evaluate(() => window.disposeMediaModule());
  await expect(speed).toBeHidden();
  await expect(audio).toBeAttached();
});

test('share bar exposes native actions without leaking ambient query or hash values', async ({ page }) => {
  await render(page, 'share-bar');
  const email = page.getByRole('link', { name: 'Share by email' });
  await expect(email).toHaveAttribute('href', /^mailto:/);
  await page.evaluate(() => {
    history.replaceState(null, '', '/health?private=fixture#draft');
    document.querySelector('.sk-share-bar').removeAttribute('data-sk-share-url');
    window.shared = [];
    Object.defineProperties(navigator, {
      share: { configurable: true, value: async data => window.shared.push(data.url) },
      clipboard: { configurable: true, value: { writeText: async value => window.shared.push(value) } },
      canShare: { configurable: true, value: () => true },
    });
  });
  await initialise(page, 'share-bar');
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Link shared.');
  await page.getByRole('button', { name: 'Copy link' }).click();
  await expect(page.getByRole('status')).toHaveText('Link copied.');
  const urls = await page.evaluate(() => window.shared);
  expect(urls).toEqual([new URL('/health', page.url()).href, new URL('/health', page.url()).href]);
  await page.evaluate(() => window.disposeMediaModule());
  await expect(page.getByRole('button', { name: 'Copy link' })).toBeHidden();
  await expect(email).toBeVisible();
});

test('product photography follows the native cover selection without JavaScript', async ({ page }) => {
  await render(page, 'product-detail');
  const paper = page.getByRole('img', { name: /ivory paper/ });
  const linen = page.getByRole('img', { name: /midnight blue/ });
  await expect(paper).toBeVisible();
  await expect(linen).toBeHidden();
  await page.getByLabel('Cover', { exact: true }).selectOption('linen');
  await expect(linen).toBeVisible();
  await expect(paper).toBeHidden();
  await expect.poll(() => linen.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
});

test('gallery images and video share aligned frames in the grid', async ({ page }) => {
  await render(page, 'media-gallery');
  await page.setViewportSize({ width: 1440, height: 900 });
  const boxes = await page.locator('figure img, figure video').evaluateAll(nodes =>
    nodes.map(node => node.getBoundingClientRect().toJSON()));
  expect(boxes).toHaveLength(3);
  for (const box of boxes) {
    expect(box.y).toBeCloseTo(boxes[0].y, 0);
    expect(box.height).toBeCloseTo(boxes[0].height, 0);
  }
});

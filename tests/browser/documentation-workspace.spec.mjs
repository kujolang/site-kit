import { expect, test } from '@playwright/test';

for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) {
  test(`documentation workspace navigation and themes at ${width}`, async ({ page }) => {
    const external = [];
    page.on('request', (request) => {
      if (!request.url().startsWith('http://127.0.0.1:4173/')) external.push(request.url());
    });
    await page.setViewportSize({ width, height });
    await page.goto('/examples/reference-compositions/documentation-workspace.html');
    await expect(page.getByRole('main')).toHaveCount(1);
    await page.getByRole('combobox', { name: 'Theme' }).selectOption('kujo-dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'kujo-dark');
    const nav = page.getByRole('navigation', { name: 'Documentation', exact: true });
    await nav.locator('summary').click();
    await nav.getByRole('link', { name: 'Browser support' }).click();
    await expect(page).toHaveURL(/#support$/);
    await page.getByText('What if my font fails to load?', { exact: true }).click();
    await expect(page.getByText('Check that the font path', { exact: false })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(external).toEqual([]);
  });
}

test('documentation workspace preserves links and hides enhancement-only controls when scripts are unavailable', async ({ page }) => {
  await page.route('**/*.js', (route) => route.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/examples/reference-compositions/documentation-workspace.html');
  await expect(page.getByRole('combobox', { name: 'Theme' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Copy' })).toBeHidden();
  await page.getByRole('link', { name: 'Copyable example' }).click();
  await expect(page).toHaveURL(/#example$/);
  await expect(page.locator('pre code')).toContainText('sitekit.css');
});

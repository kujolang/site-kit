import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const scenarios = JSON.parse(readFileSync(new URL('../../examples/reference-applications/reference-data.json', import.meta.url)));

test('all twelve reference applications load from copied local assets', async ({ page, baseURL }) => {
  const origin = new URL(baseURL).origin;
  const external = new Set();
  page.on('request', (request) => {
    if (request.url().startsWith('http') && new URL(request.url()).origin !== origin) external.add(request.url());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const scenario of scenarios) {
    const response = await page.goto(`/examples/reference-applications/${scenario.id}.html`);
    expect(response.status(), scenario.id).toBe(200);
    await expect(page.getByRole('heading', { name: scenario.title, exact: true })).toBeVisible();
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('[data-sk-reference]')).toHaveCount(scenario.components.length);
    const duplicates = await page.locator('[id]').evaluateAll((nodes) => {
      const seen = new Set();
      return nodes.map((node) => node.id).filter((id) => seen.size === seen.add(id).size);
    });
    expect(duplicates, scenario.id).toEqual([]);
  }
  expect([...external]).toEqual([]);
});

test('collaboration reference sends one offline fixture message to the rendered thread', async ({ page }) => {
  await page.goto('/examples/reference-applications/collaboration.html');
  await page.getByRole('textbox', { name: 'Write a reply' }).fill('The new work item is ready.');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.locator('.sk-message-thread')).toContainText('The new work item is ready.');
});

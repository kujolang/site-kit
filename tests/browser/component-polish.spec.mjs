import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

async function render(page, components, modules, width = 390) {
  await page.setViewportSize({ width, height: 844 });
  await page.goto('/health');
  const examples = components.map((id) => readFileSync(new URL(`../../components/${id}/example.html`, import.meta.url), 'utf8'));
  await page.setContent(`<!doctype html><html data-theme="kujo-light" lang="en"><head><title>Responsive components</title>
    <meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/dist/sitekit.css"></head>
    <body><main style="padding:var(--sk-space-6)">${examples.join('')}</main></body></html>`);
  for (const id of modules) await page.addScriptTag({ url: `/dist/modules/${id}.js` });
  await page.evaluate((names) => {
    for (const id of names) window.SiteKitModules?.[id]?.(document.querySelector('.sk-' + id));
  }, components);
}

test('workspace controls keep readable labels and a compact two-row status', async ({ page }) => {
  await render(page, ['toolbar', 'bottom-navigation', 'status-bar'], []);
  await page.getByText('More actions').click();
  const link = page.getByRole('link', { name: 'Read report notes' });
  await expect(link).toBeVisible();
  const lines = await link.evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return range.getClientRects().length;
  });
  expect(lines).toEqual(1);
  const status = await page.locator('.sk-status-bar').boundingBox();
  expect(status.height).toBeLessThan(125);
  const labels = await page.locator('.sk-bottom-navigation__link > span').evaluateAll((items) => items.map((item) => item.getBoundingClientRect().y));
  expect(Math.abs(labels[0] - labels[1])).toBeLessThan(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('three board lanes and the transfer columns align at tablet landscape size', async ({ page }) => {
  await render(page, ['kanban-board', 'transfer-list'], ['sortable-list', 'transfer-list'], 960);
  for (const selector of ['.sk-kanban-board__lane', '[data-transfer-search]', '[data-transfer-view]']) {
    const offsets = await page.locator(selector).evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)));
    expect(new Set(offsets).size).toBe(1);
  }
});

test('compact business and developer surfaces preserve values and disclosure access', async ({ page }) => {
  await render(page, ['shopping-cart', 'comparison-matrix', 'log-viewer', 'json-viewer', 'terminal-viewer', 'verification-gate'], ['log-viewer', 'verification-gate']);
  await expect(page.locator('.sk-comparison-matrix__plan').first()).toBeVisible();
  await expect(page.locator('[data-sk-log-message]').first()).toHaveText('Received three source records.');
  await expect(page.locator('[data-sk-log-source]').first()).toHaveText('import');
  await expect(page.locator('[data-sk-json-source]')).toBeHidden();
  await page.locator('.sk-json-viewer .sk-disclosure-trigger').click();
  await expect(page.locator('[data-sk-json-source]')).toBeVisible();
  await expect(page.locator('[data-sk-check]').first()).toHaveAttribute('data-status', 'blocked');
  expect((await page.locator('[data-sk-cart-quantity]').first().boundingBox()).width).toBeLessThanOrEqual(100);
  expect((await page.locator('[data-sk-terminal-copy]').boundingBox()).width).toBeLessThan(180);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('nested form actions use one gutter and a single row gap', async ({ page }) => {
  await render(page, ['tag-input', 'multi-select'], ['tag-input', 'multi-select']);
  for (const form of await page.locator('.sk-form').all()) {
    const input = await form.locator('[data-sk-tag-entry], [data-sk-multi-query]').first().boundingBox();
    const reset = await form.locator('[type="reset"]').boundingBox();
    expect(input.x).toBe(reset.x);
    for (const button of await form.locator('button:visible').all()) await expect(button).toHaveCSS('margin-top', '0px');
  }
});

test('compact panels align navigation, editor blocks and chart captions', async ({ page }) => {
  await render(page, ['bottom-navigation', 'block-editor', 'gantt-chart', 'status-bar'], ['block-editor']);
  const edges = async (selector, edge) => page.locator(selector).evaluateAll((nodes, key) =>
    nodes.map((node) => Math.round(node.getBoundingClientRect()[key])), edge);
  for (const [selector, edge] of [
    ['.sk-bottom-navigation__example h2', 'left'],
    ['.sk-status-bar__items .sk-badge', 'right'],
    ['.sk-block-editor > h2, .sk-block-editor__blocks > li', 'left'],
  ]) {
    const positions = await edges(selector, edge);
    expect(positions.length).toBeGreaterThan(1);
    expect(new Set(positions).size).toBe(1);
  }
  const viewport = await page.locator('.sk-gantt-chart__data').boundingBox();
  const caption = await page.locator('.sk-gantt-chart caption').boundingBox();
  expect(caption.width).toBeLessThanOrEqual(viewport.width);
});

test('toolbar menu stays inside a narrow pane with different action counts and directions', async ({ page }) => {
  await render(page, ['toolbar'], []);
  await page.locator('summary').click();
  const toolbar = page.locator('.sk-toolbar');
  const actions = page.locator('.sk-toolbar__actions');
  for (const direction of ['ltr', 'rtl']) {
    await toolbar.evaluate((node, dir) => node.dir = dir, direction);
    for (const count of [1, 2, 3]) {
      await actions.evaluate((row, size) => {
        const menu = row.querySelector('details');
        row.replaceChildren(menu);
        for (let i = 1; i < size; i++) {
          const button = document.createElement('button');
          button.textContent = 'Action';
          row.prepend(button);
        }
      }, count);
      const pane = await toolbar.boundingBox();
      const menu = await page.locator('.sk-toolbar__overflow-list').boundingBox();
      expect(menu.x).toBeGreaterThanOrEqual(pane.x);
      expect(menu.x + menu.width).toBeLessThanOrEqual(pane.x + pane.width);
    }
  }
});

for (const width of [320, 390, 1440]) {
  test(`choice controls and agent identity keep their geometry at ${width}px`, async ({ page }) => {
    await render(page, ['wizard', 'appointment-scheduler', 'agent-card', 'message-composer', 'calculator-panel'], [], width);
    const choices = page.locator('.sk-checkbox__input, .sk-radio-button__input');
    await expect(choices).toHaveCount(4);
    for (const choice of await choices.all()) {
      const box = await choice.boundingBox();
      expect(box.width).toBe(box.height);
      expect(box.width).toBeGreaterThanOrEqual(20);
    }
    await choices.first().check();
    await choices.nth(1).check();
    await expect(choices.last()).toBeDisabled();
    const avatar = await page.locator('.sk-agent-card .sk-avatar').boundingBox();
    const name = await page.locator('.sk-agent-card h2').boundingBox();
    expect(name.x - avatar.x - avatar.width).toBeCloseTo(12, 0);
    const calculator = page.locator('.sk-calculator-panel');
    expect((await calculator.locator('input').first().boundingBox()).x).toBe((await calculator.locator('h2').boundingBox()).x);
    const send = await page.locator('.sk-message-composer button').boundingBox();
    const help = await page.locator('.sk-message-composer fieldset p').boundingBox();
    expect(help.y - send.y - send.height).toBeGreaterThanOrEqual(8);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('wider fallback text keeps attached actions together without clipping', async ({ page }) => {
  await render(page, ['button-group'], [], 360);
  await page.addStyleTag({ content: '.sk-button-group > .sk-button { font: 15px monospace; }' });
  const actions = await page.locator('.sk-button-group > .sk-button').evaluateAll(buttons =>
    buttons.map(button => [button.offsetTop, button.scrollWidth - button.clientWidth]));
  expect(actions).toHaveLength(3);
  for (const [top, overflow] of actions) {
    expect(top).toBe(actions[0][0]);
    expect(overflow).toBeLessThanOrEqual(1);
  }
});

for (const width of [320, 360, 390, 768, 1440]) {
  test(`attached actions and reviewer disclosure stay aligned at ${width}px`, async ({ page }) => {
    await render(page, ['button-group', 'avatar-group', 'collapsible', 'scroll-area', 'toolbar'], [], width);
    const group = page.locator('.sk-button-group');
    const bounds = await group.boundingBox();
    const rows = await group.locator(':scope > .sk-button').evaluateAll((buttons) => {
      const lines = new Map();
      for (const button of buttons) {
        const { top, left, right } = button.getBoundingClientRect();
        if (!lines.has(top)) lines.set(top, [left, right]);
        lines.get(top)[1] = right;
      }
      return [...lines.values()];
    });
    if (width >= 360) expect(rows).toHaveLength(1);
    for (const [left, right] of rows) {
      expect(left).toBeCloseTo(bounds.x, 0);
      expect(right).toBeCloseTo(bounds.x + bounds.width, 0);
    }
    const more = page.locator('.sk-avatar-group__overflow summary');
    const avatar = await page.locator('.sk-avatar-group .sk-avatar').first().boundingBox();
    const closed = await more.boundingBox();
    expect(closed.height).toBe(avatar.height);
    expect(closed.y).toBe(avatar.y);
    await more.press('Enter');
    await expect(page.getByText('Mika Solberg')).toBeVisible();
    expect(await more.boundingBox()).toEqual(closed);
    const sticky = await page.locator('.sk-scroll-area__sticky').boundingBox();
    const area = await page.locator('.sk-scroll-area').boundingBox();
    expect(sticky.x - area.x).toBeLessThanOrEqual(1);
    const disclosure = page.locator('.sk-collapsible summary').first();
    await disclosure.press('Space');
    await expect(page.getByText(/Leave parcels/)).toBeVisible();
    await page.locator('.sk-toolbar summary').click();
    const menu = await page.locator('.sk-toolbar__overflow-list').boundingBox();
    const actions = await page.locator('.sk-toolbar__actions').boundingBox();
    if (width <= 390) {
      expect(menu.x).toBeCloseTo(actions.x, 0);
      expect(menu.width).toBeCloseTo(actions.width, 0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('workspace markers fit above the action row on small phones', async ({ page }) => {
  await render(page, ['workspace-tabs'], ['workspace-tabs'], 320);
  const strip = page.locator('.sk-workspace-tabs__strip');
  await expect(strip.getByRole('tab')).toHaveCount(3);
  expect(await strip.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
});

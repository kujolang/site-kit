import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

async function display(page, slug, example = 'example.html', enhanced = true) {
  const markup = readFileSync(new URL(`../../components/${slug}/${example}`, import.meta.url), 'utf8');
  await page.goto('/health');
  await page.setContent(`<!doctype html><html lang="en" data-theme="kujo-light"><head>
    <title>Data management</title><meta name="viewport" content="width=device-width">
    <link rel="stylesheet" href="/dist/sitekit.css"></head>
    <body><main><h1>Data management</h1>${markup}</main></body></html>`);
  if (enhanced) {
    await page.addScriptTag({ url: `/dist/modules/${slug}.js` });
    await page.evaluate((id) => {
      window.fixtureRoot = document.querySelector('.sk-' + id);
      window.fixture = window.SiteKitModules[id](window.fixtureRoot);
    }, slug);
  }
}

test('Data Table sorts numeric values, preserves selection and filters columns and rows', async ({ page }) => {
  await display(page, 'data-table');
  const table = page.getByRole('table', { name: 'Open project assignments' });
  const visibleRows = table.locator('tbody tr:visible');
  await expect(visibleRows).toHaveCount(2);
  await page.getByRole('button', { name: 'Sort by estimate' }).press('Enter');
  await expect(table.getByRole('columnheader', { name: /Estimate/ })).toHaveAttribute('aria-sort', 'ascending');
  await expect(visibleRows.first()).toContainText('Inventory checks');
  await visibleRows.first().getByRole('checkbox').check();
  await expect(page.getByRole('status')).toContainText('1 selected');
  await expect(page.getByRole('checkbox', { name: 'Select the visible assignments' })).toHaveJSProperty('indeterminate', true);
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(visibleRows).toHaveCount(1);
  await expect(visibleRows.first()).toContainText('Form review');
  await page.getByRole('button', { name: 'Clear selection' }).click();
  await expect(page.getByRole('status')).toContainText('0 selected');
  await page.getByRole('searchbox', { name: 'Filter assignments' }).fill('Design');
  await expect(visibleRows).toHaveCount(2);
  await page.getByText('Visible columns', { exact: true }).click();
  await page.getByRole('checkbox', { name: 'Owner', exact: true }).uncheck();
  await expect(table.getByRole('columnheader', { name: /Owner/ })).toHaveCount(0);
  await page.getByRole('searchbox', { name: 'Filter assignments' }).fill('unmatched fixture');
  await expect(page.getByRole('status')).toHaveText('No rows match the current filter.');
  await page.evaluate(() => window.fixture());
  await expect(visibleRows).toHaveCount(3);
  await expect(page.getByRole('searchbox')).toHaveCount(0);
});

test('Data Table emits external requests and keeps authority with the consumer', async ({ page }) => {
  await display(page, 'data-table', 'example-external.html');
  await page.evaluate(() => {
    window.requests = [];
    window.fixtureRoot.addEventListener('sk:data-table:change', ({ detail }) => window.requests.push(detail));
  });
  await page.getByRole('button', { name: 'Next' }).click();
  const request = await page.evaluate(() => window.requests[0]);
  expect(request.reason).toBe('page');
  expect(request.state).toMatchObject({ mode: 'external', total: 3, page: 2 });
  await page.evaluate(() => window.fixture.update({ busy: true }));
  await expect(page.getByRole('table')).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByRole('status')).toHaveText('Loading rows…');
  await page.evaluate(() => {
    const rows = window.fixtureRoot.querySelector('tbody').rows;
    rows[0].remove();
    window.fixture.update({ total: 3, page: 2, busy: false });
  });
  await expect(page.getByRole('table')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('tbody tr:visible')).toHaveCount(1);
  expect(await page.evaluate(() => window.requests.length)).toBe(1);
});

test('Filter Builder edits nested groups, validates typed values and emits plain data', async ({ page }) => {
  await display(page, 'filter-builder', 'example-empty.html');
  const apply = page.getByRole('button', { name: 'Apply filters' });
  await page.getByRole('button', { name: 'Add group', exact: true }).click();
  const nested = page.getByRole('group', { name: 'Filter group', exact: true });
  await nested.getByRole('combobox', { name: 'Match' }).selectOption('or');
  await nested.getByRole('button', { name: 'Add condition' }).click();
  const condition = nested.getByRole('group', { name: 'Condition' });
  await condition.getByRole('combobox', { name: 'Field' }).selectOption('priority');
  const operand = condition.getByRole('spinbutton', { name: 'Value' });
  await apply.click();
  await expect(operand).toBeFocused();
  await expect(operand).toHaveAttribute('aria-invalid', 'true');
  await operand.fill('3.5');
  await page.evaluate(() => {
    window.fixtureRoot.addEventListener('sk:filter-builder:apply', ({ detail }) => { window.applied = detail.filter; });
  });
  await apply.click();
  expect(await page.evaluate(() => window.applied)).toEqual({
    kind: 'group', combinator: 'and', children: [{
      kind: 'group', combinator: 'or', children: [{
        kind: 'rule', field: 'priority', operator: 'equals', value: 3.5,
      }],
    }],
  });
  await nested.getByRole('button', { name: 'Remove group' }).click();
  await expect(page.getByRole('button', { name: 'Add condition' })).toBeFocused();
  await expect(nested).toHaveCount(0);
  await page.evaluate(() => window.fixture());
  await expect(apply).toHaveCount(0);
  await expect(page.getByText('No filter is currently selected.')).toBeVisible();
});

test('Filter Builder bounds depth and clears invalid output without evaluating text', async ({ page }) => {
  await display(page, 'filter-builder');
  const outcome = await page.evaluate(() => {
    const root = window.fixtureRoot;
    window.fixture();
    const editor = window.SiteKitModules['filter-builder'](root, { maxDepth: 1 });
    const before = editor.value();
    let error = '';
    try {
      editor.setValue({ kind: 'group', combinator: 'and', children: [
        { kind: 'group', combinator: 'or', children: [{ kind: 'group', combinator: 'and', children: [] }] },
      ] });
    } catch (failure) { error = failure.message; }
    editor.setValue({ kind: 'group', combinator: 'and', children: [
      { kind: 'rule', field: 'owner', operator: 'contains', value: '<b>Design & Studio</b>' },
    ] });
    return { before, after: editor.value(), error };
  });
  expect(outcome.error).toMatch(/group or item limit/);
  expect(outcome.before.children).toHaveLength(2);
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await page.getByText('Inspect applied filter', { exact: true }).click();
  await expect(page.locator('[data-sk-filter-output]')).toContainText('<b>Design & Studio</b>');
  await expect(page.locator('[data-sk-filter-output] b')).toHaveCount(0);
});

for (const slug of ['data-table', 'filter-builder']) {
  test(`${slug} has native fallback and enhanced mobile semantics`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await display(page, slug, 'example.html', false);
    if (slug === 'data-table') {
      await expect(page.locator('tbody tr:visible')).toHaveCount(3);
      await page.getByText('Form review', { exact: true }).click();
      await expect(page.getByText('Check labels before handoff.')).toBeVisible();
    } else {
      await expect(page.getByText('Owner contains Design', { exact: false })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Apply filters' })).toHaveCount(0);
    }
    await display(page, slug);
    for (const theme of ['kujo-light', 'kujo-dark', 'personal-dark']) {
      await page.locator('html').evaluate((element, next) => { element.dataset.theme = next; }, theme);
      expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
    }
  });
}

test('data management controllers dispose and initialize independently', async ({ page }) => {
  for (const slug of ['data-table', 'filter-builder']) {
    await display(page, slug, 'example.html', false);
    await page.addScriptTag({ url: `/dist/modules/${slug}.js` });
    const state = await page.evaluate((id) => {
      const first = document.querySelector('.sk-' + id);
      const second = first.cloneNode(true);
      first.after(second);
      const init = window.SiteKitModules[id];
      const disposeFirst = init(first);
      const disposeSecond = init(second);
      if (id === 'data-table') {
        const query = first.querySelector('[data-sk-table-query]');
        query.value = 'no matching rows';
        query.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        disposeFirst.setValue({ kind: 'group', combinator: 'and', children: [] });
      }
      const firstState = id === 'data-table' ? disposeFirst.state().total : disposeFirst.value().children.length;
      const secondState = id === 'data-table' ? disposeSecond.state().total : disposeSecond.value().children.length;
      const same = disposeSecond === init(second);
      disposeFirst();
      disposeFirst();
      const live = id === 'data-table' ? disposeSecond.state().total : disposeSecond.value().children.length;
      disposeSecond();
      return { firstState, secondState, same, live };
    }, slug);
    expect(state.firstState).toBe(0);
    expect(state.secondState).toBeGreaterThan(0);
    expect(state.live).toBe(state.secondState);
    expect(state.same).toBe(true);
  }
});

test.describe('data management with JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('authored rows, native details and filter summary remain available', async ({ page }) => {
    await display(page, 'data-table', 'example.html', false);
    await expect(page.getByRole('table')).toBeVisible();
    await expect(page.locator('tbody tr:visible')).toHaveCount(3);
    await page.getByText('Form review', { exact: true }).click();
    await expect(page.getByText('Check labels before handoff.')).toBeVisible();
    await display(page, 'filter-builder', 'example.html', false);
    await expect(page.getByText('Owner contains Design', { exact: false })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Apply filters' })).toHaveCount(0);
  });
});

test('Table controls stay aligned when column options expand', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await display(page, 'data-table');
  const controls = page.locator('.sk-data-table__controls');
  const search = controls.locator('input[type="search"]');
  const summary = controls.locator('summary');
  const clear = controls.getByRole('button', { name: 'Clear selection' });
  for (const expanded of [false, true]) {
    if (expanded) await summary.click();
    const top = (await search.boundingBox()).y;
    for (const item of [summary, clear]) expect((await item.boundingBox()).y).toBeCloseTo(top, 0);
  }
  await page.setViewportSize({ width: 360, height: 800 });
  expect((await search.boundingBox()).width).toBeCloseTo((await summary.boundingBox()).width, 0);
  await expect(controls.locator('details label').first()).toHaveCSS('display', 'flex');
});

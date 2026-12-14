'use strict';

if (window.SiteKitModules?.['data-table']) {
  const root = document.querySelector('.sk-data-table');
  const body = root.querySelector('tbody');
  const controller = window.SiteKitModules['data-table'](root);
  const records = [
    { id: 'forms', assignment: 'Form review', owner: 'Design', estimate: 12 },
    { id: 'inventory', assignment: 'Inventory checks', owner: 'Operations', estimate: 2 },
    { id: 'docs', assignment: 'Documentation updates', owner: 'Design', estimate: 6 },
  ];
  const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
  let pending;

  function row(record) {
    const element = document.createElement('tr');
    element.dataset.skTableRow = record.id;
    const selection = element.insertCell();
    selection.hidden = true;
    selection.dataset.skTableControls = '';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'sk-checkbox__input';
    checkbox.dataset.skTableSelectRow = '';
    checkbox.setAttribute('aria-label', 'Select ' + record.assignment);
    selection.append(checkbox);
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.dataset.skTableColumn = 'assignment';
    heading.textContent = record.assignment;
    element.append(heading);
    for (const column of ['owner', 'estimate']) {
      const cell = element.insertCell();
      cell.dataset.skTableColumn = column;
      cell.textContent = record[column] + (column === 'estimate' ? ' hours' : '');
      if (column === 'estimate') cell.dataset.align = 'end';
    }
    return element;
  }

  root.addEventListener('sk:data-table:change', ({ detail }) => {
    if (!['sort', 'filter', 'page'].includes(detail.reason)) return;
    const { query, sort, page, pageSize } = detail.state;
    window.clearTimeout(pending);
    controller.update({ busy: true });
    pending = window.setTimeout(() => {
      const needle = query.trim().toLowerCase();
      const matches = records.filter((record) =>
        [record.assignment, record.owner, String(record.estimate)].some((value) => value.toLowerCase().includes(needle)));
      if (sort) matches.sort((a, b) => collator.compare(String(a[sort.key]), String(b[sort.key])) *
        (sort.direction === 'ascending' ? 1 : -1));
      const start = (page - 1) * pageSize;
      body.replaceChildren(...matches.slice(start, start + pageSize).map(row));
      controller.update({ total: matches.length, page, busy: false });
    }, 120);
  });
}

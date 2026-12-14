(function (window) {
  'use strict';

  const instances = new WeakMap();
  const selector = '[data-sk-table-row]';
  function initialize(root) {
    if (instances.has(root)) return instances.get(root);
    const table = root.querySelector('table');
    const body = table?.tBodies[0];
    const status = root.querySelector('[data-sk-table-status]');
    if (!body || !status || !table.caption || !table.tHead) return () => {};

    const abort = new AbortController();
    const controls = Array.from(root.querySelectorAll('[data-sk-table-controls]'));
    const headers = new Map(Array.from(table.tHead.querySelectorAll('[data-sk-table-column]'),
      (header) => [header.dataset.skTableColumn, header]));
    const original = new Map();
    const initialOrder = Array.from(body.rows);
    const external = root.dataset.mode === 'external';
    const configuredSize = Number(root.dataset.pageSize);
    const pageSize = Number.isSafeInteger(configuredSize) && configuredSize > 0 ? configuredSize : 20;
    const search = root.querySelector('[data-sk-table-query]');
    const initialSearch = search?.value;
    const bulk = root.querySelectorAll('[data-sk-table-bulk]');
    const pageSelect = root.querySelector('[data-sk-table-select-page]');
    const pageButtons = root.querySelectorAll('[data-sk-table-page]');
    const columnControls = Array.from(root.querySelectorAll('[data-sk-table-column-toggle]'));
    const selected = new Set();
    const hiddenColumns = new Set();
    const initiallyBusy = table.getAttribute('aria-busy');
    const initialStatus = status.textContent;
    let page = 1;
    let total = external ? integer(root.dataset.total, initialOrder.length) : initialOrder.length;
    let sorting = null;
    let query = search?.value || '';
    let busy = initiallyBusy === 'true';
    let visible = [];

    let collator;
    try {
      collator = new Intl.Collator(root.closest('[lang]')?.lang || undefined, { numeric: true, sensitivity: 'base' });
    } catch {
      collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
    }

    function integer(value, fallback) {
      const number = Number(value);
      return (typeof value === 'number' || (typeof value === 'string' && value.trim())) && Number.isSafeInteger(number) && number >= 0 ? number : fallback;
    }

    function remember(element) {
      if (!original.has(element)) original.set(element, {
        hidden: element.hidden,
        checked: element.checked,
        indeterminate: element.indeterminate,
        disabled: element.disabled,
        sort: element.getAttribute('aria-sort'),
      });
    }

    const rowId = (row) => row.dataset.skTableRow;
    function rows() {
      const seen = new Set();
      return Array.from(body.rows).filter((row) => {
        if (!row.matches(selector) || !rowId(row) || seen.has(rowId(row))) return false;
        seen.add(rowId(row));
        return true;
      });
    }
    const checkbox = (row) => row.querySelector('[data-sk-table-select-row]');
    const cellText = (cell) => cell?.dataset.sortValue ?? cell?.textContent.trim() ?? '';
    function matches(row, term) {
      return Array.from(row.cells).some((cell) => cell.hasAttribute('data-sk-table-column')
        && cell.textContent.toLocaleLowerCase().includes(term));
    }
    function compareRows(left, right) {
      const { key, direction } = sorting;
      const findCell = (row) => Array.from(row.cells).find((cell) => cell.dataset.skTableColumn === key);
      let a = cellText(findCell(left));
      let b = cellText(findCell(right));
      const numeric = headers.get(key)?.dataset.sortType === 'number';
      if (numeric) {
        a = a === '' ? null : Number(a);
        b = b === '' ? null : Number(b);
        if (!Number.isFinite(a) || !Number.isFinite(b)) return Number(Number.isFinite(b)) - Number(Number.isFinite(a));
      } else if (!a || !b) {
        return Number(Boolean(b)) - Number(Boolean(a));
      }
      return (numeric ? a - b : collator.compare(a, b)) * (direction === 'ascending' ? 1 : -1);
    }
    function pageCount() { return Math.max(1, Math.ceil(total / pageSize)); }
    function state() {
      return {
        mode: external ? 'external' : 'client', query, page, pageSize, total, busy,
        sort: sorting && { ...sorting },
        selected: [...selected],
        visibleColumns: [...headers.keys()].filter((column) => !hiddenColumns.has(column)),
      };
    }

    function render(reorder = false) {
      const loaded = rows();
      const ordered = !external && sorting && reorder ? [...loaded].sort(compareRows) : loaded;
      if (ordered.some((row, index) => row !== loaded[index])) for (const row of ordered) body.append(row);
      const term = query.trim().toLocaleLowerCase();
      const matching = external || !term ? ordered : ordered.filter((row) => matches(row, term));
      if (!external) total = matching.length;
      page = Math.min(page, pageCount());
      visible = external ? matching : matching.slice((page - 1) * pageSize, page * pageSize);
      const visibleSet = new Set(visible);
      for (const row of loaded) {
        remember(row);
        row.hidden = !visibleSet.has(row);
        const input = checkbox(row);
        if (input) {
          remember(input);
          if (input.disabled) selected.delete(rowId(row));
          input.checked = selected.has(rowId(row));
        }
      }

      for (const cell of table.querySelectorAll('[data-sk-table-column]')) {
        remember(cell);
        const key = cell.dataset.skTableColumn;
        cell.hidden = hiddenColumns.has(key);
        if (headers.get(key) !== cell) continue;
        if (sorting?.key === key) cell.setAttribute('aria-sort', sorting.direction);
        else cell.removeAttribute('aria-sort');
      }
      const selectable = visible.filter((row) => checkbox(row) && !checkbox(row).disabled);
      const checked = selectable.filter((row) => selected.has(rowId(row))).length;
      if (pageSelect) {
        remember(pageSelect);
        pageSelect.checked = selectable.length > 0 && checked === selectable.length;
        pageSelect.indeterminate = checked > 0 && checked < selectable.length;
        pageSelect.disabled = !selectable.length;
      }
      for (const button of pageButtons) {
        remember(button);
        button.disabled = Number(button.dataset.skTablePage) < 0 ? page <= 1 : page >= pageCount();
      }

      for (const button of bulk) {
        remember(button);
        button.disabled = original.get(button).disabled || selected.size === 0;
      }
      table.setAttribute('aria-busy', String(busy));
      status.textContent = busy ? 'Loading rows…' : !total ? (query.trim() ? 'No rows match the current filter.' : 'No rows to display.')
        : `${total} rows. Page ${page} of ${pageCount()}. ${selected.size} selected.`;
    }

    function changed(reason) {
      render(reason === 'sort');
      root.dispatchEvent(new CustomEvent('sk:data-table:change', { bubbles: true, detail: { reason, state: state() } }));
    }

    for (const control of controls) {
      remember(control);
      control.hidden = false;
    }
    remember(status);
    status.hidden = false;
    for (const toggle of columnControls) {
      remember(toggle);
      if (!toggle.checked && headers.has(toggle.dataset.skTableColumnToggle)) hiddenColumns.add(toggle.dataset.skTableColumnToggle);
    }
    for (const row of rows()) if (checkbox(row)?.checked && !checkbox(row).disabled) selected.add(rowId(row));

    root.addEventListener('input', (event) => {
      if (event.target !== search) return;
      query = search.value;
      page = 1;
      changed('filter');
    }, { signal: abort.signal });

    root.addEventListener('change', (event) => {
      const control = event.target;
      if (control === pageSelect) {
        for (const row of visible) if (checkbox(row) && !checkbox(row).disabled) {
          if (control.checked) selected.add(rowId(row));
          else selected.delete(rowId(row));
        }
        changed('selection');
      } else if (control.matches('[data-sk-table-select-row]') && body.contains(control)) {
        const row = control.closest(selector);
        if (!row || !visible.includes(row) || control.disabled) return;
        if (control.checked) selected.add(rowId(row));
        else selected.delete(rowId(row));
        changed('selection');
      } else if (columnControls.includes(control)) {
        const key = control.dataset.skTableColumnToggle;
        if (!headers.has(key)) return;
        if (control.checked) hiddenColumns.delete(key);
        else hiddenColumns.add(key);
        changed('columns');
      }
    }, { signal: abort.signal });

    root.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button || button.disabled || !root.contains(button)) return;
      if (button.hasAttribute('data-sk-table-sort') && table.tHead.contains(button)) {
        const key = button.closest('[data-sk-table-column]')?.dataset.skTableColumn;
        if (!headers.has(key)) return;
        const direction = sorting?.key === key && sorting.direction === 'ascending' ? 'descending' : 'ascending';
        sorting = { key, direction };
        page = 1;
        changed('sort');
      } else if (button.hasAttribute('data-sk-table-page')) {
        const increment = Number(button.dataset.skTablePage);
        if (increment !== -1 && increment !== 1) return;
        page = Math.max(1, Math.min(pageCount(), page + increment));
        const focused = document.activeElement === button;
        changed('page');
        if (focused && button.disabled) status.focus();
      } else if (button.hasAttribute('data-sk-table-bulk')) {
        const action = button.dataset.skTableBulk;
        if (action === 'clear') {
          const focused = document.activeElement === button;
          selected.clear();
          changed('selection');
          if (focused && button.disabled) status.focus();
        } else {
          root.dispatchEvent(new CustomEvent('sk:data-table:bulk', { bubbles: true, detail: { action, state: state() } }));
        }
      }
    }, { signal: abort.signal });

    const dispose = () => {
      if (abort.signal.aborted) return;
      abort.abort();
      if (!external) for (const row of initialOrder) if (row.parentElement === body) body.append(row);
      for (const [element, previous] of original) {
        element.hidden = previous.hidden;
        if (previous.checked !== undefined) element.checked = previous.checked;
        if (previous.indeterminate !== undefined) element.indeterminate = previous.indeterminate;
        if (previous.disabled !== undefined) element.disabled = previous.disabled;
        if (previous.sort === null) element.removeAttribute('aria-sort');
        else element.setAttribute('aria-sort', previous.sort);
      }
      if (initiallyBusy === null) table.removeAttribute('aria-busy');
      else table.setAttribute('aria-busy', initiallyBusy);
      status.textContent = initialStatus;
      if (search) search.value = initialSearch;
      instances.delete(root);
    };
    dispose.state = state;
    dispose.update = (options = {}) => {
      if (abort.signal.aborted) return;
      if (external) {
        total = integer(options.total, total);
        page = Math.max(1, integer(options.page, page));
      }
      if (typeof options.busy === 'boolean') busy = options.busy;
      for (const control of root.querySelectorAll('[data-sk-table-controls]')) {
        remember(control);
        control.hidden = false;
      }
      for (const element of original.keys()) if (!root.contains(element)) original.delete(element);
      render(true);
    };
    instances.set(root, dispose);
    render();
    return dispose;
  }

  const modules = window.SiteKitModules ||= Object.create(null);
  modules['data-table'] = initialize;
})(window);

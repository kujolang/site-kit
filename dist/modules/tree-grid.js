(function (window, document) {
  'use strict';

  const instances = new WeakMap();

  function initialize(root) {
    if (instances.has(root)) return instances.get(root);
    const grid = root.querySelector('table');
    const body = grid?.tBodies[0];
    const status = root.querySelector('[data-sk-tree-status]');
    if (!body || !grid.caption || !grid.tHead || !status) return () => {};

    const records = [];
    const recordById = new Map();
    const recordByRow = new Map();
    const roots = [];
    const ancestors = [];
    const selectable = root.hasAttribute('data-selectable');
    for (const row of body.rows) {
      const id = row.dataset.treeId;
      const parentId = row.dataset.treeParent;
      const parent = parentId ? recordById.get(parentId) : null;
      if (!id || recordById.has(id) || (parentId && !parent)) throw new Error('Tree Grid uses unique row IDs and parents before children.');
      while (ancestors.length && ancestors.at(-1) !== parent) ancestors.pop();
      if (parent && ancestors.at(-1) !== parent) throw new Error('Tree Grid descendants must follow their parent in depth-first order.');
      const entry = {
        id, row, parent, depth: ancestors.length, children: [], open: row.hasAttribute('data-tree-open'),
        toggle: row.querySelector('[data-sk-tree-toggle]'), select: row.querySelector('[data-sk-tree-select]'),
        label: row.dataset.treeLabel || row.querySelector('th')?.textContent.trim() || id,
      };
      (parent ? parent.children : roots).push(entry);
      recordById.set(id, entry);
      recordByRow.set(row, entry);
      records.push(entry);
      ancestors.push(entry);
    }

    const abort = new AbortController();
    const restore = [];
    const selected = new Set(records.filter((entry) => selectable && entry.select?.checked && !entry.select.disabled).map(({ id }) => id));
    let visible = [];
    let current = records[0] || null;

    function attribute(element, name, value) {
      const old = element.getAttribute(name);
      restore.push(() => {
        if (old === null) element.removeAttribute(name);
        else element.setAttribute(name, old);
      });
      element.setAttribute(name, value);
    }

    function reveal(element) {
      const previous = element.hidden;
      restore.push(() => { element.hidden = previous; });
      element.hidden = false;
    }

    function setCurrent(entry, focus = false) {
      if (!entry || !visible.includes(entry)) return;
      if (current) current.row.tabIndex = -1;
      current = entry;
      entry.row.tabIndex = 0;
      if (focus) entry.row.focus();
    }

    function render() {
      const shown = new Set();
      for (const entry of records) {
        if (!entry.parent || (shown.has(entry.parent) && entry.parent.open)) shown.add(entry);
        entry.row.hidden = !shown.has(entry);
        if (entry.children.length) {
          entry.row.setAttribute('aria-expanded', String(entry.open));
          if (entry.toggle) {
            entry.toggle.setAttribute('aria-expanded', String(entry.open));
            entry.toggle.setAttribute('aria-label', (entry.open ? 'Collapse ' : 'Expand ') + entry.label);
            entry.toggle.textContent = entry.open ? '−' : '+';
          }
        }
        if (selectable && entry.select) {
          if (!entry.select.disabled) entry.row.setAttribute('aria-selected', String(selected.has(entry.id)));
          entry.select.checked = selected.has(entry.id);
        }
      }
      visible = [...shown];
      if (current) {
        let focus = current;
        while (focus && !shown.has(focus)) focus = focus.parent;
        setCurrent(focus || visible[0]);
      }
    }

    function toggle(entry) {
      if (!entry.children.length) return;
      entry.open = !entry.open;
      render();
      status.textContent = `${entry.label} ${entry.open ? 'expanded' : 'collapsed'}.`;
      root.dispatchEvent(new CustomEvent('sk:tree-grid:toggle', { bubbles: true, detail: { id: entry.id, expanded: entry.open } }));
    }

    function select(entry) {
      if (!selectable || !entry.select || entry.select.disabled) return;
      if (selected.has(entry.id)) selected.delete(entry.id);
      else selected.add(entry.id);
      render();
      status.textContent = `${selected.size} selected.`;
      root.dispatchEvent(new CustomEvent('sk:tree-grid:selection', { bubbles: true, detail: { selected: [...selected] } }));
    }

    attribute(grid, 'role', 'treegrid');
    if (!grid.hasAttribute('aria-label') && !grid.hasAttribute('aria-labelledby')) attribute(grid, 'aria-label', grid.caption.textContent.trim());
    if (selectable) attribute(grid, 'aria-multiselectable', 'true');
    const initialStatus = status.textContent;
    restore.push(() => { status.textContent = initialStatus; });
    reveal(status);
    for (const element of root.querySelectorAll('[data-sk-tree-grid-controls]')) {
      if (element.closest('[data-sk-tree-grid]') === root &&
          (selectable || !element.closest('[data-sk-tree-grid-selection]'))) reveal(element);
    }
    const groupPositions = new Map();
    for (const group of [roots, ...records.map((entry) => entry.children)]) {
      group.forEach((entry, index) => groupPositions.set(entry, [index + 1, group.length]));
    }
    for (const entry of records) {
      const { row, depth } = entry;
      const initialHidden = row.hidden;
      const initialDepth = row.style.getPropertyValue('--sitekit-tree-grid-depth');
      restore.push(() => {
        row.hidden = initialHidden;
        if (initialDepth) row.style.setProperty('--sitekit-tree-grid-depth', initialDepth);
        else row.style.removeProperty('--sitekit-tree-grid-depth');
      });
      row.style.setProperty('--sitekit-tree-grid-depth', String(depth));
      attribute(row, 'role', 'row');
      for (const cell of row.cells) attribute(cell, 'role', cell.scope === 'row' ? 'rowheader' : 'gridcell');
      attribute(row, 'tabindex', '-1');
      attribute(row, 'aria-level', String(depth + 1));
      attribute(row, 'aria-posinset', String(groupPositions.get(entry)[0]));
      attribute(row, 'aria-setsize', String(groupPositions.get(entry)[1]));
      if (selectable && entry.select && !entry.select.disabled) attribute(row, 'aria-selected', 'false');
      if (entry.children.length) attribute(row, 'aria-expanded', String(entry.open));
      if (entry.toggle) {
        attribute(entry.toggle, 'tabindex', '-1');
        attribute(entry.toggle, 'aria-expanded', String(entry.open));
        attribute(entry.toggle, 'aria-label', entry.toggle.getAttribute('aria-label') || entry.label);
        const label = entry.toggle.textContent;
        restore.push(() => { entry.toggle.textContent = label; });
      }
      if (entry.select) {
        attribute(entry.select, 'tabindex', '-1');
        const initial = entry.select.checked;
        restore.push(() => { entry.select.checked = initial; });
      }
    }

    root.addEventListener('focusin', (event) => {
      const entry = recordByRow.get(event.target.closest('tr'));
      if (entry) setCurrent(entry);
    }, { signal: abort.signal });
    root.addEventListener('click', (event) => {
      const entry = recordByRow.get(event.target.closest('tr'));
      if (!entry) return;
      if (event.target.closest('[data-sk-tree-toggle]') === entry.toggle && entry.toggle) {
        toggle(entry);
        setCurrent(entry, true);
      }
    }, { signal: abort.signal });
    root.addEventListener('change', (event) => {
      const entry = recordByRow.get(event.target.closest('tr'));
      if (entry && entry.select === event.target) {
        select(entry);
        setCurrent(entry, true);
      }
    }, { signal: abort.signal });
    root.addEventListener('keydown', (event) => {
      const entry = recordByRow.get(event.target);
      if (!entry || event.altKey || event.ctrlKey || event.metaKey) return;
      const index = visible.indexOf(entry);
      const rtl = window.getComputedStyle(grid).direction === 'rtl';
      const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
      const back = rtl ? 'ArrowRight' : 'ArrowLeft';
      if (event.key === 'ArrowDown') setCurrent(visible[index + 1], true);
      else if (event.key === 'ArrowUp') setCurrent(visible[index - 1], true);
      else if (event.key === 'Home') setCurrent(visible[0], true);
      else if (event.key === 'End') setCurrent(visible.at(-1), true);
      else if (event.key === ' ' && selectable) select(entry);
      else if (event.key === 'Enter') toggle(entry);
      else if (event.key === forward) {
        if (entry.children.length && !entry.open) toggle(entry);
        else if (entry.children.length) setCurrent(entry.children[0], true);
      } else if (event.key === back) {
        if (entry.children.length && entry.open) toggle(entry);
        else if (entry.parent) setCurrent(entry.parent, true);
      } else return;
      event.preventDefault();
    }, { signal: abort.signal });

    const dispose = () => {
      if (abort.signal.aborted) return;
      abort.abort();
      restore.reverse().forEach((callback) => callback());
      instances.delete(root);
    };
    dispose.state = () => ({ expanded: records.filter((entry) => entry.children.length && entry.open).map(({ id }) => id), selected: [...selected] });
    instances.set(root, dispose);
    render();
    return dispose;
  }

  const modules = window.SiteKitModules ||= Object.create(null);
  modules['tree-grid'] = initialize;
})(window, document);

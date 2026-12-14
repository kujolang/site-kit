(function (window, document) {
  'use strict';

  const mounted = new WeakMap();
  let sequence = 0;
  const defaults = [
    { id: 'avery', label: 'Avery Morgan', token: '@avery' },
    { id: 'jordan', label: 'Jordan Reed', token: '@jordan' },
    { id: 'proof', label: 'Document reviewer', token: '@document-reviewer' },
  ];

  (window.SiteKitModules ||= Object.create(null))['mention-picker'] = function initialize(root, options = {}) {
    if (mounted.has(root)) return mounted.get(root);
    const enhancement = root.querySelector('[data-sk-mention-enhancement]');
    const fallback = root.querySelector('[data-sk-mention-fallback]');
    const draft = root.querySelector('[data-sk-mention-draft]');
    const input = root.querySelector('[data-sk-mention-query]');
    const list = root.querySelector('[data-sk-mention-list]');
    const status = root.querySelector('[data-sk-mention-status]');
    if (!enhancement || !draft || !input || !list || !status) return () => {};
    const controller = new AbortController();
    let request;
    let results = [];
    let active = -1;
    let cursor = draft.value.length;
    const prefix = 'sk-mention-option-' + ++sequence + '-';
    const originalControls = input.getAttribute('aria-controls');
    const originalId = list.getAttribute('id');
    if (!list.id) list.id = prefix + 'list';
    input.setAttribute('aria-controls', list.id);
    enhancement.hidden = false;
    if (fallback) fallback.hidden = true;

    function select(index) {
      active = index;
      if (index < 0 || !list.children[index]) input.removeAttribute('aria-activedescendant');
      else {
        input.setAttribute('aria-activedescendant', list.children[index].id);
        list.children[index].scrollIntoView({ block: 'nearest' });
      }
      Array.from(list.children).forEach((item, position) => item.setAttribute('aria-selected', String(position === active)));
    }

    function close() {
      request?.abort();
      list.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      select(-1);
    }

    async function search() {
      request?.abort();
      request = new AbortController();
      const current = request;
      const query = input.value.trim().toLowerCase().slice(0, 100);
      closeResults();
      status.textContent = 'Finding mentions…';
      try {
        const values = typeof options.search === 'function'
          ? await options.search(query, { signal: current.signal })
          : (Array.isArray(options.entities) ? options.entities : defaults).slice(0, 1000)
            .filter((item) => typeof item?.label === 'string' && item.label.toLowerCase().includes(query));
        if (current.signal.aborted || controller.signal.aborted) return;
        results = Array.isArray(values) ? values.slice(0, 30).filter((item) =>
          typeof item?.id === 'string' && typeof item.label === 'string' && typeof item.token === 'string') : [];
        list.replaceChildren(...results.map((item, index) => {
          const row = document.createElement('li');
          row.setAttribute('role', 'option');
          row.id = prefix + index;
          row.textContent = item.label.slice(0, 100);
          return row;
        }));
        list.hidden = !results.length;
        input.setAttribute('aria-expanded', String(results.length > 0));
        select(-1);
        status.textContent = results.length ? `${results.length} suggestions` : 'No matching entities.';
      } catch (_) {
        if (!current.signal.aborted && !controller.signal.aborted) status.textContent = 'Mentions are unavailable.';
      }
    }

    function closeResults() {
      list.hidden = true;
      results = [];
      input.setAttribute('aria-expanded', 'false');
      select(-1);
    }

    function insert(index) {
      const item = results[index];
      if (!item) return;
      const token = item.token.slice(0, 120);
      const before = draft.value.slice(0, cursor);
      const partial = /(?:^|\s)@[\p{L}\p{N}_-]*$/u.exec(before);
      const start = partial ? before.lastIndexOf('@') : cursor;
      draft.setRangeText(token + ' ', start, cursor, 'end');
      close();
      input.value = '';
      status.textContent = 'Inserted ' + item.label.slice(0, 100) + '.';
      draft.focus();
      draft.dispatchEvent(new Event('input', { bubbles: true }));
      root.dispatchEvent(new CustomEvent('sk:mention-selected', { bubbles: true, detail: { id: item.id, token } }));
    }

    const signal = controller.signal;
    for (const event of ['input', 'keyup', 'click', 'focusout']) {
      draft.addEventListener(event, () => { cursor = draft.selectionEnd; }, { signal });
    }
    input.addEventListener('focus', search, { signal });
    input.addEventListener('input', (event) => { if (!event.isComposing) search(); }, { signal });
    input.addEventListener('keydown', (event) => {
      if (event.isComposing) return;
      if (event.key === 'Escape') { event.preventDefault(); close(); }
      if (event.key === 'Tab') close();
      if (results.length && !list.hidden && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        select(active === -1 ? (step === 1 ? 0 : results.length - 1) : (active + results.length + step) % results.length);
      }
      if (event.key === 'Enter' && active >= 0 && !list.hidden) { event.preventDefault(); insert(active); }
    }, { signal });
    list.addEventListener('pointerdown', (event) => { event.preventDefault(); }, { signal });
    list.addEventListener('click', (event) => {
      const option = event.target.closest('[role=option]');
      if (option) insert(Array.from(list.children).indexOf(option));
    }, { signal });
    enhancement.addEventListener('focusout', (event) => {
      if (event.relatedTarget && !enhancement.contains(event.relatedTarget)) close();
    }, { signal });

    const cleanup = () => {
      if (mounted.get(root) !== cleanup) return;
      close();
      controller.abort();
      enhancement.hidden = true;
      if (fallback) fallback.hidden = false;
      originalControls === null ? input.removeAttribute('aria-controls') : input.setAttribute('aria-controls', originalControls);
      originalId === null ? list.removeAttribute('id') : list.setAttribute('id', originalId);
      list.replaceChildren();
      status.textContent = '';
      mounted.delete(root);
    };
    mounted.set(root, cleanup);
    return cleanup;
  };
})(window, document);

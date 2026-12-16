(function (window, document) {
  'use strict';

  const instances = new WeakMap();
  const shorten = (value, length = 2000) => typeof value === 'string' ? value.slice(0, length) : '';
  const modules = window.SiteKitModules ||= Object.create(null);

  function mount(root, setup) {
    if (instances.has(root)) return instances.get(root);
    const controller = new AbortController();
    const listen = (node, event, handler) => node?.addEventListener(event, handler, { signal: controller.signal });
    const restore = setup(listen, controller.signal);
    const cleanup = () => {
      if (instances.get(root) !== cleanup) return;
      controller.abort();
      restore?.();
      instances.delete(root);
    };
    instances.set(root, cleanup);
    return cleanup;
  }

  function copyText(text, status, signal) {
    return async () => {
      try {
        await window.navigator.clipboard.writeText(text());
        if (!signal.aborted) status.textContent = 'Copied.';
      } catch (_) {
        if (!signal.aborted) status.textContent = 'Select the visible text to copy it.';
      }
    };
  }

  modules['diff-viewer'] = (root) => mount(root, (listen, signal) => {
    const tools = root.querySelector('[data-sk-diff-tools]');
    const status = root.querySelector('[data-sk-diff-status]');
    if (!tools || !status) return;
    const whitespace = tools.querySelector('[data-sk-diff-whitespace]');
    const lines = Array.from(root.querySelectorAll('[data-sk-diff-text]'), (line) => [line, line.textContent]);
    tools.hidden = false;
    listen(whitespace, 'change', () => {
      for (const [node, original] of lines) node.textContent = whitespace.checked
        ? original.replace(/ /g, '·').replace(/\t/g, '→\t') : original;
    });
    listen(tools.querySelector('[data-sk-diff-copy]'), 'click', copyText(() => lines.map(([node, original]) => {
      const change = node.closest('[data-change]')?.dataset.change;
      return (change === 'added' ? '+' : change === 'removed' ? '-' : ' ') + original;
    }).join('\n'), status, signal));
    return () => {
      for (const [node, original] of lines) node.textContent = original;
      tools.hidden = true;
      whitespace.checked = false;
      status.textContent = '';
    };
  });

  modules['log-viewer'] = (root, options = {}) => mount(root, (listen) => {
    const list = root.querySelector('[data-sk-log-records]');
    const tools = root.querySelector('[data-sk-log-tools]');
    const status = root.querySelector('[data-sk-log-status]');
    if (!list || !tools || !status) return;
    const search = tools.querySelector('[data-sk-log-search]');
    const level = tools.querySelector('[data-sk-log-level]');
    const follow = tools.querySelector('[data-sk-log-follow]');
    const more = tools.querySelector('[data-sk-log-more]');
    const original = Array.from(list.childNodes);
    const records = [];
    const viewport = list.parentElement;
    let limit = 80;

    function render() {
      const query = search.value.trim().toLowerCase();
      const found = records.filter((record) => (!level.value || level.value.toLowerCase() === record.level.toLowerCase()) &&
        [record.time, record.level, record.source, record.text].some((text) => text.toLowerCase().includes(query)));
      const shown = follow.checked ? found.slice(-limit) : found.slice(0, limit);
      list.replaceChildren(...shown.map((record) => {
        const item = document.createElement('li');
        const time = document.createElement('time');
        const severity = document.createElement('strong');
        time.textContent = record.time;
        if (Number.isFinite(Date.parse(record.time))) time.dateTime = record.time;
        severity.textContent = record.level;
        const source = document.createElement('span');
        source.dataset.skLogSource = '';
        source.textContent = record.source;
        const message = document.createElement('span');
        message.dataset.skLogMessage = '';
        message.textContent = record.text;
        item.append(time, ' ', severity, ' ', source, ' ', message);
        if (record.details) {
          const details = document.createElement('details');
          const summary = document.createElement('summary');
          summary.textContent = 'Record details';
          details.append(summary, record.details);
          item.append(details);
        }
        return item;
      }));
      more.disabled = shown.length >= found.length || shown.length >= 480;
      status.textContent = found.length ? `Showing ${shown.length} of ${found.length} records` : 'No matching records.';
      if (follow.checked) viewport.scrollTop = viewport.scrollHeight;
    }

    function append(input) {
      for (const entry of input.slice(-5000)) {
        if (!entry || typeof entry.text !== 'string') continue;
        records.push({
          text: shorten(entry.text), details: shorten(entry.details, 5000),
          level: shorten(entry.level, 24) || 'Unknown', source: shorten(entry.source, 80), time: shorten(entry.time, 64),
        });
      }
      if (records.length > 5000) records.splice(0, records.length - 5000);
      render();
    }

    listen(search, 'input', () => { limit = 80; render(); });
    listen(level, 'change', () => { limit = 80; render(); });
    listen(follow, 'change', render);
    listen(more, 'click', () => { limit = Math.min(480, limit + 80); render(); });
    listen(root, 'sk:log-records', (event) => {
      if (event.target === root && Array.isArray(event.detail)) append(event.detail);
    });
    tools.hidden = false;
    append(Array.isArray(options.records) ? options.records : Array.from(list.children, (item) => ({
      time: item.querySelector('time')?.dateTime, level: item.querySelector('strong')?.textContent, source: item.dataset.source || 'Local',
      text: item.querySelector('[data-sk-log-message]')?.textContent || item.textContent,
    })));
    return () => {
      list.replaceChildren(...original);
      tools.hidden = true;
      status.textContent = '';
    };
  });

  const palette = { 31: 'danger', 32: 'success', 33: 'warning', 37: 'normal', 39: 'normal' };
  const escapes = /(?:\x1b\]|\x9d)[\s\S]*?(?:\x07|\x1b\\|\x9c|$)|(?:\x1b[PX^_]|[\x90\x98\x9e\x9f])[\s\S]*?(?:\x1b\\|\x9c|$)|(?:\x1b\[|\x9b)[0-?]*[ -/]*[@-~]|\x1b[ -/]*[0-~]|[\x00-\x08\x0b-\x1f\x7f-\x9f]/g;

  modules['terminal-viewer'] = (root, options = {}) => mount(root, (listen, signal) => {
    const output = root.querySelector('[data-sk-terminal-output]');
    const copy = root.querySelector('[data-sk-terminal-copy]');
    const status = root.querySelector('[data-sk-terminal-status]');
    if (!output || !copy || !status) return;
    const raw = output.textContent;
    let source = (typeof options.text === 'string' ? options.text : raw).slice(-32000);
    function render() {
      const fragment = document.createDocumentFragment();
      let tone = 'normal';
      let from = 0;
      function append(text) {
        if (!text) return;
        const span = document.createElement('span');
        span.dataset.ansiTone = tone;
        span.textContent = text;
        fragment.append(span);
      }
      for (const match of source.matchAll(escapes)) {
        append(source.slice(from, match.index));
        if (/^\x1b\[[\d;]*m$/.test(match[0])) {
          for (const code of match[0].slice(2, -1).split(';').map(Number)) {
            if (code === 0) tone = 'normal';
            else if (Object.hasOwn(palette, code)) tone = palette[code];
          }
        }
        from = match.index + match[0].length;
      }
      append(source.slice(from));
      output.replaceChildren(fragment);
    }
    listen(root, 'sk:terminal-output', (event) => {
      if (event.target !== root || typeof event.detail !== 'string') return;
      source = (source + event.detail.slice(-32000)).slice(-32000);
      render();
    });
    listen(copy, 'click', copyText(() => output.textContent, status, signal));
    copy.hidden = false;
    render();
    return () => {
      output.textContent = raw;
      copy.hidden = true;
      status.textContent = '';
    };
  });

  modules['json-viewer'] = (root, options = {}) => mount(root, (listen, signal) => {
    const source = root.querySelector('[data-sk-json-source]');
    const tree = root.querySelector('[data-sk-json-tree]');
    const filter = root.querySelector('[data-sk-json-search]');
    const tools = root.querySelector('[data-sk-json-tools]');
    const status = root.querySelector('[data-sk-json-status]');
    const depth = Number.isInteger(options.maxDepth) ? Math.max(1, Math.min(16, options.maxDepth)) : 8;
    if (!source || !tree || !filter || !tools || !status) return;
    const records = [];
    let data;
    try {
      const raw = source.textContent;
      if (raw.length > 100000) throw new Error('Source too large');
      data = JSON.parse(raw);
    } catch (_) {
      status.textContent = 'Structured preview is unavailable. Read the original text.';
      return () => { status.textContent = ''; };
    }

    function makeList() {
      const list = document.createElement('ul');
      list.setAttribute('role', 'list');
      return list;
    }

    function entry(key, value, level, parent) {
      const row = document.createElement('li');
      const label = document.createElement('strong');
      label.textContent = String(key);
      const item = { row, key: String(key).toLowerCase(), parent };
      records.push(item);
      if (value && typeof value === 'object') {
        const nested = document.createElement('details');
        const summary = document.createElement('summary');
        const keys = Object.keys(value);
        label.append(' · ' + (Array.isArray(value) ? `Array (${keys.length})` : `Object (${keys.length})`));
        summary.append(label);
        nested.append(summary);
        row.append(nested);
        item.disclosure = nested;
        nested.open = level === 0;
        if (level < depth) {
          const children = makeList();
          for (const field of keys) {
            if (records.length >= 500) break;
            children.append(entry(field, value[field], level + 1, item));
          }
          nested.append(children);
          if (keys.length > children.children.length) nested.append('Additional values are available in the raw source.');
        } else nested.append('Depth limit reached. Read the raw source for additional values.');
      } else {
        const code = document.createElement('code');
        code.textContent = JSON.stringify(value);
        const copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'sk-button';
        copy.dataset.variant = 'ghost';
        copy.textContent = 'Copy';
        copy.setAttribute('aria-label', 'Copy ' + String(key));
        listen(copy, 'click', copyText(() => code.textContent, status, signal));
        const kind = value === null ? 'null' : typeof value;
        const valueLabel = document.createElement('span');
        valueLabel.append(label, ' · ' + kind + ' ', code);
        row.append(valueLabel, copy);
      }
      return row;
    }

    const list = makeList();
    list.append(entry('Root', data, 0, null));
    tree.append(list);
    tools.hidden = false;
    listen(filter, 'input', () => {
      const query = filter.value.trim().toLowerCase();
      const matches = new Set();
      for (const record of records) {
        if (!query || record.key.includes(query)) {
          for (let ancestor = record; ancestor; ancestor = ancestor.parent) matches.add(ancestor);
        }
      }
      for (const record of records) {
        record.row.hidden = !matches.has(record);
        if (query && matches.has(record) && record.disclosure) record.disclosure.open = true;
      }
      status.textContent = matches.size ? 'Showing matching keys and their paths.' : 'No matching keys.';
    });
    return () => {
      list.remove();
      tools.hidden = true;
      status.textContent = '';
    };
  });
})(window, document);

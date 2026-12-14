(function () {
  'use strict';
  const modules = window.SiteKitModules ||= {};
  const instances = new WeakMap();

  modules['transfer-list'] = function (root) {
    if (instances.has(root)) return instances.get(root);
    const source = root.querySelector('[data-transfer-source]');
    const fallback = root.querySelector('[data-transfer-fallback]');
    const enhancement = root.querySelector('[data-transfer-enhancement]');
    const status = root.querySelector('[data-transfer-status]');
    const keys = ['available', 'chosen'];
    const views = Object.fromEntries(keys.map(key => [key, {
      select: root.querySelector(`[data-transfer-view="${key}"]`),
      search: root.querySelector(`[data-transfer-search="${key}"]`),
      count: root.querySelector(`[data-transfer-count="${key}"]`),
    }]));
    if (!source?.multiple || !fallback || !enhancement || !status ||
        Object.values(views).some(view => !view.select?.multiple || !view.search || !view.count)) {
      throw new TypeError('Transfer List needs a fallback select, two multiple-choice views, searches, counts and status.');
    }
    const options = [...source.options];
    if (options.length > 1000 || new Set(options.map(option => option.value)).size !== options.length) {
      throw new RangeError('Transfer List requires up to 1000 unique option values.');
    }

    const lifetime = new AbortController();
    const listen = (element, event, handler) => element?.addEventListener(event, handler, { signal: lifetime.signal });
    const buttons = [...enhancement.querySelectorAll('[data-transfer-from]')];
    const authored = {
      fallback: fallback.hidden, enhancement: enhancement.hidden, status: status.textContent,
      views: Object.values(views).map(({ select, count, search }) => [Array.from(select.childNodes), count.textContent, search.value]),
      buttons: buttons.map(button => button.disabled),
    };
    function candidate(key, option) {
      const view = views[key];
      const selected = key === 'chosen';
      return option.selected === selected && (option.label || option.text).toLocaleLowerCase().includes(view.search.value.toLocaleLowerCase().trim());
    }
    function visibleEnabled(key) {
      return [...views[key].select.options].filter(option => !option.disabled);
    }
    function syncButtons() {
      buttons.forEach((button, index) => {
        const key = button.dataset.transferFrom;
        const all = button.hasAttribute('data-transfer-all');
        button.disabled = authored.buttons[index] || source.matches(':disabled') || !views[key] ||
          !visibleEnabled(key).some(option => all || option.selected);
      });
    }
    function update() {
      for (const key of keys) {
        const view = views[key];
        const highlighted = new Set([...view.select.selectedOptions].map(option => option.value));
        const optionsInView = options.filter(option => candidate(key, option));
        const nodes = optionsInView.map(option => {
          const item = new Option(option.label || option.text, option.value, false, highlighted.has(option.value));
          item.disabled = option.matches(':disabled');
          return item;
        });
        view.select.replaceChildren(...nodes);
        const total = options.filter(option => option.selected === (key === 'chosen')).length;
        view.count.textContent = optionsInView.length + ' of ' + total + ' shown';
      }
      syncButtons();
    }
    for (const { select, search } of Object.values(views)) {
      listen(search, 'input', update);
      listen(select, 'change', syncButtons);
    }
    buttons.forEach(button => listen(button, 'click', () => {
      const key = button.dataset.transferFrom;
      if (button.disabled || !views[key]) return;
      const all = button.hasAttribute('data-transfer-all');
      const moving = new Set(visibleEnabled(key).filter(option => all || option.selected).map(option => option.value));
      for (const option of options) if (moving.has(option.value)) option.selected = key === 'available';
      update();
      if (button.disabled) views[key].select.focus();
      status.textContent = moving.size + (key === 'available' ? ' added' : ' removed');
      const values = options.filter(option => option.selected).map(option => option.value);
      root.dispatchEvent(new CustomEvent('sitekit:transferchange', { bubbles: true, detail: { values } }));
    }));
    listen(source, 'invalid', event => {
      event.preventDefault();
      status.textContent = 'Choose at least one item.';
      views.available.select.focus();
    });
    listen(source.form, 'reset', () => {
      queueMicrotask(() => {
        if (!lifetime.signal.aborted) { status.textContent = ''; update(); }
      });
    });

    fallback.hidden = true;
    enhancement.hidden = false;
    update();
    function dispose() {
      if (instances.get(root) !== dispose) return;
      instances.delete(root);
      lifetime.abort();
      Object.values(views).forEach(({ select, count, search }, index) => {
        const [nodes, text, query] = authored.views[index];
        select.replaceChildren(...nodes);
        count.textContent = text;
        search.value = query;
      });
      buttons.forEach((button, index) => { button.disabled = authored.buttons[index]; });
      status.textContent = authored.status;
      fallback.hidden = authored.fallback;
      enhancement.hidden = authored.enhancement;
    }
    instances.set(root, dispose);
    return dispose;
  };
})();

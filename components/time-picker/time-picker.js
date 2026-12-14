(function () {
  'use strict';
  const modules = window.SiteKitModules ||= {};
  const instances = new WeakMap();
  modules['time-picker'] = function (root) {
    if (instances.has(root)) return instances.get(root);
    const input = root.querySelector('input[type=time]');
    const output = root.querySelector('[data-time-display]');
    if (!input || !output) throw new TypeError('Time Picker requires native time input and display output.');
    const options = {
      timeZone: 'UTC', hour: '2-digit', minute: '2-digit',
      hourCycle: root.dataset.format === '12' ? 'h12' : 'h23',
    };
    const format = extra => {
      try { return new Intl.DateTimeFormat(root.dataset.locale, { ...options, ...extra }); }
      catch (error) {
        if (!(error instanceof RangeError)) throw error;
        return new Intl.DateTimeFormat(undefined, { ...options, ...extra });
      }
    };
    const withMinutes = format({});
    const withSeconds = format({ second: '2-digit' });
    const lifetime = new AbortController();
    const initial = [output.hidden, output.textContent];
    function update() {
      const valid = Number.isFinite(input.valueAsNumber) && input.validity.valid;
      output.hidden = !valid;
      output.textContent = valid
        ? (input.value.length > 5 ? withSeconds : withMinutes).format(input.valueAsNumber)
        : '';
    }
    update();
    input.addEventListener('input', update, { signal: lifetime.signal });
    input.addEventListener('change', update, { signal: lifetime.signal });
    input.form?.addEventListener('reset', () => {
      queueMicrotask(() => { if (!lifetime.signal.aborted) update(); });
    }, { signal: lifetime.signal });

    function dispose() {
      if (instances.get(root) !== dispose) return;
      instances.delete(root);
      lifetime.abort();
      [output.hidden, output.textContent] = initial;
    }
    instances.set(root, dispose);
    return dispose;
  };
})();

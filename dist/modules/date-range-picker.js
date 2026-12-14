(function () {
  'use strict';
  const modules = window.SiteKitModules ||= {};
  const instances = new WeakMap();

  modules['date-range-picker'] = function (root, { disabledDates = [] } = {}) {
    if (instances.has(root)) return instances.get(root);
    const start = root.querySelector('[data-date-range-start]');
    const end = root.querySelector('[data-date-range-end]');
    const summary = root.querySelector('[data-date-range-summary]');
    const error = root.querySelector('[data-date-range-error]');
    const presets = root.querySelector('[data-date-range-presets]');
    if (start?.type !== 'date' || end?.type !== 'date' || !summary || !error) {
      throw new TypeError('Date Range Picker requires named start and end native date controls, status and summary.');
    }
    const probe = document.createElement('input');
    probe.type = 'date';
    const parse = value => {
      if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
      probe.value = value;
      return probe.valueAsNumber;
    };
    if (!Array.isArray(disabledDates) || disabledDates.length > 3660) {
      throw new RangeError('Date Range Picker accepts at most 3660 explicit disabled dates.');
    }
    const blocked = disabledDates.map(parse);
    if (blocked.some(value => !Number.isFinite(value))) throw new RangeError('Invalid disabled date.');
    const formatOptions = { dateStyle: 'medium', timeZone: 'UTC' };
    let format;
    try { format = new Intl.DateTimeFormat(root.dataset.locale, formatOptions); }
    catch { format = new Intl.DateTimeFormat(undefined, formatOptions); }

    const lifetime = new AbortController();
    const before = { summary: summary.textContent, summaryHidden: summary.hidden, error: error.textContent, presetsHidden: presets?.hidden };
    const originalError = end.validity.customError ? end.validationMessage : '';
    function compare(first, last) {
      if (!Number.isFinite(first) || !Number.isFinite(last)) return '';
      if (last < first) return 'The end date must be on or after the start date.';
      if (blocked.some(value => value >= first && value <= last)) return 'The selected period includes an unavailable date.';
      return '';
    }
    function check() {
      const first = start.valueAsNumber;
      const last = end.valueAsNumber;
      const message = compare(first, last);
      end.setCustomValidity(message || originalError);
      if (error.textContent !== message) error.textContent = message;
      summary.hidden = Boolean(message) || !Number.isFinite(first) || !Number.isFinite(last) || !start.validity.valid || !end.validity.valid;
      summary.textContent = summary.hidden ? '' : format.formatRange(first, last);
    }
    function emit() {
      if (!summary.hidden) {
        root.dispatchEvent(new CustomEvent('sitekit:daterangechange', {
          bubbles: true, detail: { start: start.value, end: end.value },
        }));
      }
    }
    for (const input of [start, end]) {
      input.addEventListener('input', check, { signal: lifetime.signal });
      input.addEventListener('change', () => { check(); emit(); }, { signal: lifetime.signal });
    }
    for (const button of presets?.querySelectorAll('[data-date-from][data-date-to]') || []) {
      button.addEventListener('click', () => {
        if ([start, end].some(input => input.matches(':disabled') || input.readOnly)) return;
        const values = [button.dataset.dateFrom, button.dataset.dateTo];
        const dates = values.map(parse);
        const invalid = dates.some(value => !Number.isFinite(value)) || compare(...dates);
        if (invalid) {
          error.textContent = typeof invalid === 'string' ? invalid : 'This preset has an invalid date.';
          return;
        }
        for (const [index, input] of [start, end].entries()) {
          probe.min = input.min;
          probe.max = input.max;
          probe.step = input.step;
          probe.value = values[index];
          if (!probe.validity.valid) {
            error.textContent = 'This preset is outside the allowed period.';
            return;
          }
        }
        [start.value, end.value] = values;
        check();
        emit();
      }, { signal: lifetime.signal });
    }
    if (presets) presets.hidden = false;
    start.form?.addEventListener('reset', () => {
      queueMicrotask(() => { if (!lifetime.signal.aborted) check(); });
    }, { signal: lifetime.signal });
    check();
    function dispose() {
      if (instances.get(root) !== dispose) return;
      instances.delete(root);
      lifetime.abort();
      end.setCustomValidity(originalError);
      summary.textContent = before.summary;
      summary.hidden = before.summaryHidden;
      error.textContent = before.error;
      if (presets) presets.hidden = before.presetsHidden;
    }
    instances.set(root, dispose);
    return dispose;
  };
})();

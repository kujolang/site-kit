(function () {
  'use strict';
  const modules = window.SiteKitModules ||= {};
  const instances = new WeakMap();

  modules['range-slider'] = function (root) {
    if (instances.has(root)) return instances.get(root);
    const phases = ['minimum', 'maximum'].map(name => ({
      number: root.querySelector(`[data-range-number="${name}"]`),
      slider: root.querySelector(`[data-range-handle="${name}"]`),
    }));
    const [lower, upper] = phases;
    const track = root.querySelector('[data-range-track]');
    const error = root.querySelector('[data-range-error]');
    if (!track || !error || phases.some(({ number, slider }) => number?.type !== 'number' || slider?.type !== 'range')) {
      throw new TypeError('Range Slider requires two number fields, two slider controls and a validation message.');
    }
    const minimum = Number(lower.number.min);
    const maximum = Number(lower.number.max);
    if (!lower.number.min || !lower.number.max || !Number.isFinite(minimum) || !Number.isFinite(maximum) ||
        minimum >= maximum || lower.number.min !== upper.number.min || lower.number.max !== upper.number.max ||
        lower.number.step !== upper.number.step) throw new RangeError('Range Slider requires matching min, max and step attributes.');

    const life = new AbortController();
    const sliderState = phases.map(({ slider }) => ['min', 'max', 'step', 'value', 'disabled'].map(name => [name, slider.getAttribute(name)]));
    const validity = upper.number.validity.customError ? upper.number.validationMessage : '';
    const authored = {
      trackHidden: track.hidden, style: track.getAttribute('style'),
      errorHidden: error.hidden, errorText: error.textContent,
    };
    const initialValues = phases.map(({ number }) => number.valueAsNumber);
    if (initialValues.some(value => !Number.isFinite(value)) || initialValues[0] > initialValues[1] || phases.some(({ number }) => !number.validity.valid)) {
      throw new RangeError('Range Slider requires ordered numeric initial values.');
    }

    const listen = (element, event, handler) => element?.addEventListener(event, handler, { signal: life.signal });
    const message = 'The maximum must be at least the minimum.';
    const percent = value => ((value - minimum) / (maximum - minimum)) * 100;
    let selected = initialValues;
    function draw() {
      track.style.setProperty('--sitekit-range-start', percent(selected[0]) + '%');
      track.style.setProperty('--sitekit-range-width', (percent(selected[1]) - percent(selected[0])) + '%');
    }
    function readNumbers() {
      const values = phases.map(({ number }) => number.valueAsNumber);
      const unordered = values.every(Number.isFinite) && values[0] > values[1];
      upper.number.setCustomValidity(unordered ? message : validity);
      error.hidden = !unordered;
      error.textContent = unordered ? message : '';
      if (!unordered && values.every(Number.isFinite) && phases.every(({ number }) => number.validity.valid)) {
        selected = values;
        phases.forEach(({ slider }, index) => { slider.value = String(values[index]); });
        draw();
      }
    }
    function emit() {
      if (phases.some(({ number }) => !number.validity.valid)) return;
      root.dispatchEvent(new CustomEvent('sitekit:rangechange', {
        bubbles: true, detail: { minimum: selected[0], maximum: selected[1] },
      }));
    }
    phases.forEach(({ number, slider }, index) => {
      slider.min = number.min;
      slider.max = number.max;
      slider.step = number.step;
      const syncDisabled = () => { slider.disabled = number.matches(':disabled') || number.readOnly; };
      syncDisabled();
      const observer = new MutationObserver(syncDisabled);
      observer.observe(number, { attributes: true, attributeFilter: ['disabled', 'readonly'] });
      life.signal.addEventListener('abort', () => observer.disconnect(), { once: true });
      listen(slider, 'input', () => {
        if (number.matches(':disabled') || number.readOnly) {
          slider.value = String(selected[index]);
          return;
        }
        const target = index === 0 ? Math.min(slider.valueAsNumber, selected[1]) : Math.max(slider.valueAsNumber, selected[0]);
        // Preserve the last coherent pair even if a numeric field currently contains a draft.
        phases.forEach(({ number: field, slider: handle }, position) => {
          const value = position === index ? target : selected[position];
          handle.value = String(value);
          if (!field.matches(':disabled') && !field.readOnly) field.value = String(value);
        });
        readNumbers();
      });
      listen(slider, 'change', emit);
      listen(number, 'input', readNumbers);
      listen(number, 'change', () => { readNumbers(); emit(); });
    });
    track.hidden = false;
    readNumbers();
    listen(lower.number.form, 'reset', () => {
      queueMicrotask(() => { if (!life.signal.aborted) readNumbers(); });
    });

    function dispose() {
      if (instances.get(root) !== dispose) return;
      instances.delete(root);
      life.abort();
      upper.number.setCustomValidity(validity);
      for (const [index, { slider }] of phases.entries()) {
        for (const [name, value] of sliderState[index]) {
          if (value === null) slider.removeAttribute(name);
          else slider.setAttribute(name, value);
        }
      }
      track.hidden = authored.trackHidden;
      if (authored.style === null) track.removeAttribute('style');
      else track.setAttribute('style', authored.style);
      error.hidden = authored.errorHidden;
      error.textContent = authored.errorText;
    }
    instances.set(root, dispose);
    return dispose;
  };
})();

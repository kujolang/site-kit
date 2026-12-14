(function () {
  'use strict';

  const instances = new WeakMap();
  const modules = window.SiteKitModules ||= {};

  modules['resizable-panel'] = function (root, { storageKey } = {}) {
    if (instances.has(root)) return instances.get(root);

    const split = root.querySelector(':scope > .sk-resizable-panel__split');
    const first = split?.querySelector(':scope > [data-panel-first]');
    const second = split?.querySelector(':scope > [data-panel-second]');
    const separator = split?.querySelector(':scope > [data-panel-separator]');
    const controls = root.querySelector(':scope > [data-panel-controls]');
    if (!first?.id || !second || !separator) throw new TypeError('Resizable Panel requires two panes and an identified primary pane.');

    function size(name, fallback) {
      const raw = root.dataset[name];
      const value = raw?.trim() ? Number(raw) : fallback;
      if (!Number.isFinite(value) || value < 0 || value > 100) throw new RangeError('Invalid panel size: ' + name);
      return value;
    }

    const minimum = size('panelMin', 20);
    const maximum = size('panelMax', 80);
    const initial = size('panelDefault', 50);
    if (!(0 < minimum && minimum <= initial && initial <= maximum && maximum < 100)) {
      throw new RangeError('Resizable Panel requires 0 < minimum ≤ default ≤ maximum < 100.');
    }

    const vertical = root.dataset.orientation === 'vertical';
    const firstControl = controls?.querySelector('[data-panel-collapse="first"]');
    const secondControl = controls?.querySelector('[data-panel-collapse="second"]');
    const lower = firstControl ? 0 : minimum;
    const upper = secondControl ? 100 : maximum;
    const life = new AbortController();
    const attributes = [root, first, second, separator, controls, firstControl, secondControl].filter(Boolean).map(element => ({
      element,
      values: ['hidden', 'data-panel-ready', 'aria-pressed', 'aria-controls', 'aria-orientation', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext'].map(name => [name, element.getAttribute(name)]),
    }));
    const previousFirst = split.style.getPropertyValue('--sitekit-panel-first');
    const previousSecond = split.style.getPropertyValue('--sitekit-panel-second');
    const clamp = value => Math.min(maximum, Math.max(minimum, value));
    let current = initial;
    let expanded = initial;
    let pointer;

    function render(value) {
      current = Math.round(value * 100) / 100;
      if (current > 0 && current < 100) expanded = current;
      if ((current === 0 && first.contains(document.activeElement)) ||
          (current === 100 && second.contains(document.activeElement))) separator.focus();
      first.hidden = current === 0;
      second.hidden = current === 100;
      split.style.setProperty('--sitekit-panel-first', current + 'fr');
      split.style.setProperty('--sitekit-panel-second', (100 - current) + 'fr');
      separator.setAttribute('aria-valuenow', String(current));
      separator.setAttribute('aria-valuetext', current + '%');
      firstControl?.setAttribute('aria-pressed', String(first.hidden));
      secondControl?.setAttribute('aria-pressed', String(second.hidden));
    }

    function commit() {
      if (storageKey) {
        try { localStorage.setItem(storageKey, String(current)); } catch { /* Storage can be unavailable. */ }
      }
      root.dispatchEvent(new CustomEvent('sitekit:panelresize', {
        bubbles: true, detail: { first: current, second: 100 - current },
      }));
    }

    if (storageKey) {
      try {
        const saved = localStorage.getItem(storageKey);
        const value = saved === null || saved.trim() === '' ? NaN : Number(saved);
        if ((value === lower && lower === 0) || (value === upper && upper === 100) ||
            (value >= minimum && value <= maximum)) current = value;
      } catch { /* Keep authored size if storage is unavailable. */ }
    }

    const listen = (element, event, handler) => element?.addEventListener(event, handler, { signal: life.signal });
    const rtl = () => !vertical && getComputedStyle(split).direction === 'rtl';
    const position = event => vertical ? event.clientY : event.clientX;
    separator.setAttribute('aria-controls', first.id);
    separator.setAttribute('aria-orientation', vertical ? 'horizontal' : 'vertical');
    separator.setAttribute('aria-valuemin', String(lower));
    separator.setAttribute('aria-valuemax', String(upper));
    root.setAttribute('data-panel-ready', '');
    separator.hidden = false;
    if (controls) controls.hidden = false;
    render(current);

    listen(separator, 'keydown', event => {
      const decrease = vertical ? 'ArrowUp' : rtl() ? 'ArrowRight' : 'ArrowLeft';
      const increase = vertical ? 'ArrowDown' : rtl() ? 'ArrowLeft' : 'ArrowRight';
      const step = event.shiftKey ? 10 : 2;
      let next;
      switch (event.key) {
        case decrease: next = current === 0 ? current : clamp(current - step); break;
        case increase: next = current === 100 ? current : clamp(current + step); break;
        case 'Home': next = lower; break;
        case 'End': next = upper; break;
        case 'Enter':
          if (!firstControl) return;
          next = current === 0 ? expanded : 0;
          break;
        default: return;
      }
      event.preventDefault();
      if (next !== current) { render(next); commit(); }
    });

    listen(separator, 'pointerdown', event => {
      if (pointer || !event.isPrimary || event.button !== 0) return;
      const box = split.getBoundingClientRect();
      const handle = separator.getBoundingClientRect();
      const available = vertical ? box.height - handle.height : box.width - handle.width;
      if (available <= 0) return;
      separator.focus({ preventScroll: true });
      separator.setPointerCapture(event.pointerId);
      pointer = { id: event.pointerId, start: position(event), value: current, available, sign: rtl() ? -1 : 1 };
    });
    listen(separator, 'pointermove', event => {
      if (event.pointerId !== pointer?.id) return;
      const delta = ((position(event) - pointer.start) * 100 * pointer.sign) / pointer.available;
      if (delta !== 0) render(clamp(pointer.value + delta));
    });
    function finish(event) {
      if (event.pointerId !== pointer?.id) return;
      const previous = pointer.value;
      pointer = undefined;
      if (current !== previous) commit();
    }
    listen(separator, 'pointerup', finish);
    listen(separator, 'pointercancel', finish);
    listen(separator, 'lostpointercapture', finish);

    function select(value) {
      if (value !== current) { render(value); commit(); }
    }
    listen(firstControl, 'click', () => select(first.hidden ? expanded : 0));
    listen(secondControl, 'click', () => select(second.hidden ? expanded : 100));
    listen(controls?.querySelector('[data-panel-reset]'), 'click', () => {
      expanded = initial;
      select(initial);
    });

    function dispose() {
      if (instances.get(root) !== dispose) return;
      instances.delete(root);
      life.abort();
      if (pointer && separator.hasPointerCapture(pointer.id)) separator.releasePointerCapture(pointer.id);
      for (const { element, values } of attributes) {
        for (const [name, value] of values) {
          if (value === null) element.removeAttribute(name);
          else element.setAttribute(name, value);
        }
      }
      split.style.setProperty('--sitekit-panel-first', previousFirst);
      split.style.setProperty('--sitekit-panel-second', previousSecond);
    }
    instances.set(root, dispose);
    return dispose;
  };
})();

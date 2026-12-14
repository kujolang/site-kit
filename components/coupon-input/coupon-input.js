(function (window) {
  'use strict';

  const instances = new WeakMap();

  (window.SiteKitModules ||= Object.create(null))['coupon-input'] = function initialize(form, options = {}) {
    if (instances.has(form)) return instances.get(form);
    const input = form.querySelector('input[name="coupon"]');
    const result = form.querySelector('[data-sk-coupon-result]');
    const controls = form.querySelector('[data-sk-coupon-controls]');
    if (!input || !result || !controls || typeof options.change !== 'function') return () => {};
    const initial = controls.disabled;
    controls.disabled = false;
    const controller = new AbortController();
    let inFlight = false;

    async function submit(event) {
      event.preventDefault();
      if (inFlight) return;
      const action = event.submitter?.value === 'remove' ? 'remove' : 'apply';
      const code = input.value.trim();
      input.setCustomValidity(action === 'apply' && !code ? 'Enter a discount code.' : '');
      if (!form.reportValidity()) return;
      inFlight = true;
      form.setAttribute('aria-busy', 'true');
      result.textContent = 'Checking discount…';
      try {
        const response = await options.change({ action, code, signal: controller.signal });
        if (controller.signal.aborted) return;
        if (response?.state === 'removed') input.value = '';
        const message = typeof response?.message === 'string' ? response.message.slice(0, 240) : '';
        result.textContent = message || 'No discount result was supplied.';
        input.setAttribute('aria-invalid', String(response?.state === 'invalid'));
      } catch (_) {
        if (!controller.signal.aborted) result.textContent = 'The checkout could not update this code.';
      } finally {
        if (!controller.signal.aborted) {
          inFlight = false;
          form.removeAttribute('aria-busy');
        }
      }
    }

    form.addEventListener('submit', submit, { signal: controller.signal });
    input.addEventListener('input', () => {
      input.setCustomValidity('');
      input.removeAttribute('aria-invalid');
    }, { signal: controller.signal });

    const cleanup = () => {
      if (instances.get(form) !== cleanup) return;
      controller.abort();
      controls.disabled = initial;
      form.removeAttribute('aria-busy');
      input.removeAttribute('aria-invalid');
      input.setCustomValidity('');
      result.textContent = '';
      instances.delete(form);
    };
    instances.set(form, cleanup);
    return cleanup;
  };
})(window);

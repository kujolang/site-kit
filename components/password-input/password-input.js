(function () {
  'use strict';
  const modules = window.SiteKitModules ||= {};
  const instances = new WeakMap();

  function estimate(value) {
    if (!value) return 0;
    const diverse = [/\p{Ll}/u, /\p{Lu}/u, /\p{N}/u, /[^\p{L}\p{N}]/u].filter(pattern => pattern.test(value)).length;
    if (value.length < 8) return 1;
    if (value.length < 12) return 2;
    return diverse > 2 || value.length >= 18 ? 4 : 3;
  }

  modules['password-input'] = function (root, { score = estimate } = {}) {
    if (instances.has(root)) return instances.get(root);
    const input = root.querySelector('input[type=password]');
    const toggle = root.querySelector('[data-password-toggle]');
    const feedback = root.querySelector('[data-password-feedback]');
    const meter = feedback?.querySelector('meter');
    const output = feedback?.querySelector('[data-password-score]');
    if (!input || !toggle) throw new TypeError('Password Input requires a password input and visibility toggle.');
    const lifetime = new AbortController();
    const authored = [toggle.hidden, toggle.getAttribute('aria-pressed'), feedback?.hidden, meter?.value, output?.textContent, toggle.disabled];

    function update() {
      if (!meter || !output) return;
      const value = score(input.value);
      const normalized = Number.isInteger(value) && value >= 0 && value <= 4 ? value : 0;
      meter.value = normalized;
      output.textContent = ['No estimate', 'Very weak', 'Weak', 'Moderate', 'Strong'][normalized];
    }

    update();
    toggle.hidden = false;
    const syncDisabled = () => { toggle.disabled = authored[5] || input.disabled; };
    syncDisabled();
    const observer = new MutationObserver(syncDisabled);
    observer.observe(input, { attributes: true, attributeFilter: ['disabled'] });
    lifetime.signal.addEventListener('abort', () => observer.disconnect(), { once: true });
    if (meter && output) feedback.hidden = false;
    const plaintext = () => input.type === 'text';
    function mask() {
      input.type = 'password';
      toggle.setAttribute('aria-pressed', 'false');
    }
    toggle.addEventListener('click', () => {
      if (input.matches(':disabled')) return;
      const start = input.selectionStart;
      const end = input.selectionEnd;
      const direction = input.selectionDirection;
      if (plaintext()) mask();
      else {
        input.type = 'text';
        toggle.setAttribute('aria-pressed', 'true');
      }
      input.setSelectionRange(start, end, direction);
    }, { signal: lifetime.signal });
    input.addEventListener('input', update, { signal: lifetime.signal });
    input.form?.addEventListener('reset', () => {
      mask();
      queueMicrotask(() => { if (!lifetime.signal.aborted) update(); });
    }, { signal: lifetime.signal });
    function dispose() {
      if (instances.get(root) !== dispose) return;
      instances.delete(root);
      lifetime.abort();
      input.type = 'password';
      toggle.hidden = authored[0];
      toggle.disabled = authored[5];
      if (authored[1] === null) toggle.removeAttribute('aria-pressed');
      else toggle.setAttribute('aria-pressed', authored[1]);
      if (feedback) feedback.hidden = authored[2];
      if (meter) meter.value = authored[3];
      if (output) output.textContent = authored[4];
    }
    instances.set(root, dispose);
    return dispose;
  };
})();

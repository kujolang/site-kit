(function () {
  'use strict';
  const modules = window.SiteKitModules ||= {};
  const instances = new WeakMap();
  modules['otp-input'] = function (root) {
    if (instances.has(root)) return instances.get(root);
    const input = root.querySelector('input[type=text]');
    if (!input || input.maxLength < 1) throw new TypeError('OTP Input requires a text input with maxlength.');
    const characters = root.dataset.mode === 'alphanumeric' ? /[^A-Za-z0-9]/g : /[^0-9]/g;
    const clean = text => text.replace(characters, '');
    const lifetime = new AbortController();
    const listen = (name, handler) => input.addEventListener(name, handler, { signal: lifetime.signal });
    const editable = () => !input.readOnly && !input.matches(':disabled');

    function normalize(event) {
      if (!editable() || event.isComposing) return;
      const value = clean(input.value).slice(0, input.maxLength);
      if (value === input.value) return;
      const start = clean(input.value.slice(0, input.selectionStart)).length;
      const end = clean(input.value.slice(0, input.selectionEnd)).length;
      input.value = value;
      input.setSelectionRange(start, end);
    }

    listen('input', normalize);
    listen('compositionend', normalize);
    listen('paste', event => {
      if (!event.clipboardData || !editable()) return;
      const start = input.selectionStart;
      const end = input.selectionEnd;
      const available = input.maxLength - (input.value.length - (end - start));
      const value = clean(event.clipboardData.getData('text')).slice(0, Math.max(0, available));
      event.preventDefault();
      if (!value) return;
      input.setRangeText(value, start, end, 'end');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    function dispose() {
      if (instances.get(root) !== dispose) return;
      instances.delete(root);
      lifetime.abort();
    }
    instances.set(root, dispose);
    return dispose;
  };
})();

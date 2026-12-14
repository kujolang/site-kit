(function () {
  'use strict';
  const modules = window.SiteKitModules ||= {};
  const instances = new WeakMap();

  modules['currency-input'] = function (root) {
    if (instances.has(root)) return instances.get(root);
    const input = root.querySelector('input[type=text][name]');
    const error = root.querySelector('[data-currency-error]');
    if (!input?.name || !error) throw new TypeError('Currency Input needs one named text field and a validation status.');
    const currency = root.dataset.currency || 'USD';
    const locale = root.dataset.locale;
    const allowNegative = root.dataset.negative === 'allow';
    const resolved = new Intl.NumberFormat(locale, { style: 'currency', currency }).resolvedOptions();
    const precision = Number(root.dataset.precision ?? resolved.maximumFractionDigits);
    if (!Number.isInteger(precision) || precision < 0 || precision > 12) throw new RangeError('Currency precision must be an integer from 0 to 12.');

    const formatted = new Intl.NumberFormat(locale, {
      style: 'currency', currency, minimumFractionDigits: precision, maximumFractionDigits: precision,
    });
    const plain = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 0 });
    const grouped = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
    const decimal = new Intl.NumberFormat(locale).formatToParts(1.1).find(part => part.type === 'decimal').value;
    const group = grouped.formatToParts(100000).find(part => part.type === 'group')?.value;
    const minus = plain.formatToParts(-1).find(part => part.type === 'minusSign').value;
    const symbol = formatted.formatToParts(1).find(part => part.type === 'currency').value;
    const local = Array.from({ length: 10 }, (_, index) => plain.format(index));
    const digits = new Map(local.map((value, index) => [value, String(index)]));
    const ascii = text => Array.from(text, character => digits.get(character) || character).join('');

    function canonical(sign, integer, fraction) {
      if (!/^\d{1,30}$/.test(integer) || !/^\d*$/.test(fraction) || fraction.length > precision) return null;
      if (sign && !allowNegative) return null;
      const whole = BigInt(integer).toString();
      const trailing = fraction.padEnd(precision, '0');
      const prefix = sign && (whole !== '0' || /[1-9]/.test(trailing)) ? '-' : '';
      return prefix + whole + (precision ? '.' + trailing : '');
    }

    function parse(text, fallback = false) {
      let value = text.trim().replace(/[\u061c\u200e\u200f]/g, '');
      if (!value) return '';
      const negative = value.startsWith(minus) || value.startsWith('-');
      if (negative) value = Array.from(value).slice(1).join('').trim();
      if (!fallback) {
        if (value.startsWith(symbol)) value = value.slice(symbol.length).trim();
        else if (value.endsWith(symbol)) value = value.slice(0, -symbol.length).trim();
      }
      const parts = ascii(value).split(fallback ? '.' : decimal);
      if (parts.length > 2 || (parts.length === 2 && (!precision || !parts[1]))) return null;
      const [originalWhole, fraction = ''] = parts;
      let whole = originalWhole;
      if (!fallback && group && whole.includes(group)) {
        whole = originalWhole.split(group).join('');
        if (!/^\d{1,30}$/.test(whole) || ascii(grouped.format(BigInt(whole))) !== originalWhole) return null;
      }
      return canonical(negative, whole, fraction);
    }

    function display(value, editable) {
      const [whole, fraction = ''] = value.split('.');
      const negative = whole.startsWith('-');
      const absolute = whole.replace('-', '');
      const localizedFraction = Array.from(fraction, digit => local[Number(digit)]).join('');
      if (editable) {
        const sign = negative ? minus : '';
        return sign + plain.format(BigInt(absolute)) + (precision ? decimal + localizedFraction : '');
      }
      const zero = negative && absolute === '0';
      const number = BigInt(zero ? '-1' : whole);
      return formatted.formatToParts(number).map(part => {
        if (part.type === 'fraction') return localizedFraction;
        if (zero && part.type === 'integer') return local[0];
        return part.value;
      }).join('');
    }

    const authored = {
      name: input.name, pattern: input.getAttribute('pattern'), error: error.textContent,
      invalid: input.validity.customError ? input.validationMessage : '',
    };
    const value = document.createElement('input');
    value.type = 'hidden';
    value.name = authored.name;
    if (input.hasAttribute('form')) value.setAttribute('form', input.getAttribute('form'));
    input.removeAttribute('name');
    input.removeAttribute('pattern');
    root.append(value);

    const life = new AbortController();
    const listen = (element, event, handler) => element?.addEventListener(event, handler, { signal: life.signal });
    let presentation;
    function update(mode, fallback = false) {
      const canonical = input.value === presentation ? value.value : parse(input.value, fallback);
      value.value = canonical ?? '';
      const message = canonical === null ? 'Enter a valid amount for this currency.' : '';
      input.setCustomValidity(message || authored.invalid);
      if (error.textContent !== message) error.textContent = message;
      value.disabled = input.matches(':disabled');
      if (canonical && mode) {
        presentation = display(canonical, mode === 'editable');
        input.value = presentation;
      } else presentation = undefined;
    }
    const observer = new MutationObserver(() => { value.disabled = input.matches(':disabled'); });
    observer.observe(input, { attributes: true, attributeFilter: ['disabled'] });
    update('formatted', true);
    listen(input, 'focus', () => update('editable'));
    listen(input, 'input', event => { if (!event.isComposing) update(); });
    listen(input, 'compositionend', () => update());
    listen(input, 'blur', () => update('formatted'));
    listen(input.form, 'reset', () => {
      queueMicrotask(() => {
        if (life.signal.aborted) return;
        presentation = undefined;
        update('formatted', true);
      });
    });
    function dispose() {
      if (instances.get(root) !== dispose) return;
      instances.delete(root);
      life.abort();
      observer.disconnect();
      if (value.value) input.value = value.value;
      value.remove();
      input.name = authored.name;
      if (authored.pattern !== null) input.setAttribute('pattern', authored.pattern);
      input.setCustomValidity(authored.invalid);
      error.textContent = authored.error;
    }
    instances.set(root, dispose);
    return dispose;
  };
})();

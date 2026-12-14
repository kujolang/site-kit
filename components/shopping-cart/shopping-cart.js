(function (window) {
  'use strict';

  const instances = new WeakMap();

  (window.SiteKitModules ||= Object.create(null))['shopping-cart'] = function initialize(root, options = {}) {
    if (instances.has(root)) return instances.get(root);
    const form = root.querySelector('form');
    const total = root.querySelector('[data-sk-cart-total]');
    const status = root.querySelector('[data-sk-cart-status]');
    const empty = root.querySelector('[data-sk-cart-empty]');
    const checkout = root.querySelector('[data-sk-cart-checkout]');
    const discountOutput = root.querySelector('[data-sk-cart-discount]');
    if (!form || !total || !status || !empty || !checkout) return () => {};
    const format = new Intl.NumberFormat(options.locale, { style: 'currency', currency: options.currency ?? 'USD' });
    const fraction = format.resolvedOptions().maximumFractionDigits;
    const scale = 10n ** BigInt(fraction);
    const asCurrency = (minor) => {
      const whole = minor / scale;
      const decimal = minor % scale;
      return format.formatToParts(whole).map(({ type, value }) => type === 'fraction' ? String(decimal).padStart(fraction, '0') : value).join('');
    };
    const lines = Array.from(form.querySelectorAll('[data-sk-cart-line]')).slice(0, 250).flatMap((line) => {
      const quantity = line.querySelector('[data-sk-cart-quantity]');
      const amount = line.querySelector('[data-sk-cart-line-total]');
      const remove = line.querySelector('[data-sk-cart-remove]');
      if (!quantity || !amount || !remove || !/^\d{1,14}$/.test(line.dataset.unitMinor || '')) return [];
      return [{
        line, quantity, amount, remove, minor: BigInt(line.dataset.unitMinor),
        original: { hidden: line.hidden, disabled: quantity.disabled, amount: amount.textContent },
      }];
    });
    const originals = { empty: empty.hidden, checkout: checkout.disabled, total: total.textContent, status: status.textContent, discount: discountOutput?.textContent };
    const requestedDiscount = /^\d{1,14}$/.test(String(options.discountMinor)) ? BigInt(options.discountMinor) : 0n;

    function update(notify = false) {
      let sum = 0n;
      let count = 0;
      let valid = true;
      const items = [];
      for (const { line, quantity, minor, amount } of lines) {
        if (line.hidden) continue;
        const units = quantity.valueAsNumber;
        if (!quantity.validity.valid || !Number.isSafeInteger(units) || units < 1 || units > 1000) {
          valid = false;
          amount.textContent = 'Unavailable';
          continue;
        }
        const value = minor * BigInt(units);
        sum += value;
        count += units;
        amount.textContent = asCurrency(value);
        items.push({ id: quantity.name, quantity: units, subtotalMinor: value.toString() });
      }
      empty.hidden = lines.some(({ line }) => !line.hidden);
      const discount = sum > requestedDiscount ? requestedDiscount : sum;
      const afterDiscount = sum - discount;
      if (discountOutput) discountOutput.textContent = asCurrency(discount);
      total.textContent = valid ? asCurrency(afterDiscount) : 'Unavailable';
      checkout.disabled = originals.checkout || empty.hidden === false || !valid;
      status.textContent = valid ? count + (count === 1 ? ' item' : ' items') : 'Correct the highlighted quantities.';
      if (notify) root.dispatchEvent(new CustomEvent('sk:cart-change', {
        bubbles: true, detail: { valid, items, subtotalMinor: valid ? afterDiscount.toString() : null, discountMinor: discount.toString() },
      }));
    }

    function input(event) {
      if (event.target.matches('[data-sk-cart-quantity]')) update(true);
    }

    function submit(event) {
      const record = lines.find(({ remove }) => remove === event.submitter);
      if (!record) return;
      event.preventDefault();
      const index = lines.indexOf(record);
      record.line.hidden = true;
      record.quantity.disabled = true;
      update(true);
      const active = lines.slice(index + 1).concat(lines.slice(0, index)).find(({ line }) => !line.hidden);
      if (active) active.quantity.focus();
      else {
        empty.tabIndex = -1;
        empty.focus();
      }
    }

    form.addEventListener('input', input);
    form.addEventListener('submit', submit);
    update();

    const cleanup = () => {
      if (instances.get(root) !== cleanup) return;
      form.removeEventListener('input', input);
      form.removeEventListener('submit', submit);
      for (const { line, quantity, amount, original } of lines) {
        line.hidden = original.hidden;
        quantity.disabled = original.disabled;
        amount.textContent = original.amount;
      }
      empty.hidden = originals.empty;
      empty.removeAttribute('tabindex');
      checkout.disabled = originals.checkout;
      total.textContent = originals.total;
      if (discountOutput) discountOutput.textContent = originals.discount;
      status.textContent = originals.status;
      instances.delete(root);
    };
    instances.set(root, cleanup);
    return cleanup;
  };
})(window);

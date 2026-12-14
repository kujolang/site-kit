(function (window) {
  "use strict";

  const controllers = new WeakMap();
  const operations = {
    sum: values => values.reduce((total, number) => total + number, 0),
    product: values => values.reduce((total, number) => total * number, 1),
  };

  function initialise(root, options = {}, model) {
    if (controllers.has(root)) return controllers.get(root);
    const form = root.querySelector("[data-sk-calculator-form]");
    const output = root.querySelector("[data-sk-calculator-result]");
    const breakdown = root.querySelector("[data-sk-calculator-breakdown]");
    const feedback = root.querySelector("[data-sk-calculator-feedback]");
    if (!form || !output || !breakdown || !feedback) throw new TypeError("Calculator requires a form, result, breakdown and feedback.");
    const document = root.ownerDocument;
    const lifecycle = new AbortController();
    const initial = {
      result: output.textContent,
      feedback: feedback.textContent,
      breakdown: [...breakdown.childNodes],
    };
    const errorMessage = options.error || "Enter supported values and try again.";
    const number = new Intl.NumberFormat(options.locale, { maximumFractionDigits: 6 });
    const format = value => typeof value === "number" && Number.isFinite(value) ? number.format(value) :
      typeof value === "string" ? value.slice(0, 240) : "";

    function result() {
      if (model) return model(form, options);
      const fields = form.querySelectorAll("input[data-sk-calculator-value][type=number]");
      if (fields.length > 32) throw new TypeError("Numeric field limit exceeded.");
      const entries = [...fields].map(input => [input.name, input.valueAsNumber]);
      if (!entries.length || entries.some(([name, value]) => !/^[a-zA-Z][a-zA-Z0-9_.-]{0,63}$/.test(name) ||
          !Number.isFinite(value)) || new Set(entries.map(([name]) => name)).size !== entries.length) {
        throw new TypeError("Invalid numeric fields.");
      }
      const method = form.dataset.operation || "sum";
      const calculate = options.calculate;
      if (typeof calculate === "function") return calculate(Object.freeze(Object.fromEntries(entries)));
      if (!Object.hasOwn(operations, method)) throw new TypeError("Unknown operation.");
      return { value: operations[method](entries.map(([, value]) => value)) };
    }

    function update(event) {
      event?.preventDefault();
      try {
        const raw = result();
        const response = typeof raw === "string" || typeof raw === "number" ? { value: raw } : raw;
        const value = format(response?.value);
        if (!value) throw new TypeError("Missing result.");
        const items = Array.isArray(response.items) ? response.items.slice(0, 24).flatMap(item => {
          const label = format(item?.label), cell = format(item?.value);
          if (!label || !cell) return [];
          const row = document.createElement("div");
          const term = document.createElement("dt");
          const description = document.createElement("dd");
          term.textContent = label;
          description.textContent = cell;
          row.append(term, description);
          return [row];
        }) : [];
        output.textContent = value;
        feedback.textContent = "";
        breakdown.replaceChildren(...items);
        if (event) root.dispatchEvent(new CustomEvent("sk:calculation", {
          bubbles: true,
          detail: { value, ...(response.amountMinor !== undefined && { amountMinor: response.amountMinor, currency: response.currency, period: response.period }) },
        }));
      } catch {
        output.textContent = "";
        breakdown.replaceChildren();
        feedback.textContent = errorMessage;
      }
    }

    form.addEventListener("submit", update, { signal: lifecycle.signal });
    let resetTimer;
    form.addEventListener("reset", event => {
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        if (!event.defaultPrevented) update();
      }, 0);
    }, { signal: lifecycle.signal });
    if (options.initial !== false) update();

    function dispose() {
      lifecycle.abort();
      window.clearTimeout(resetTimer);
      output.textContent = initial.result;
      feedback.textContent = initial.feedback;
      breakdown.replaceChildren(...initial.breakdown);
      controllers.delete(root);
    }
    controllers.set(root, dispose);
    return dispose;
  }

  function pricing(form, options) {
    const plan = form.querySelector("[data-sk-pricing-plan]")?.selectedOptions[0];
    const quantity = form.querySelector("[data-sk-pricing-quantity]")?.valueAsNumber;
    const period = form.querySelector("[data-sk-pricing-period]")?.value;
    const discount = form.querySelector("[data-sk-pricing-discount]")?.selectedOptions[0];
    const currency = options.currency || form.dataset.currency;
    if (!plan || !Number.isInteger(quantity) || quantity < 1 || quantity > 10000 ||
        !["monthly", "yearly"].includes(period) || !/^[A-Z]{3}$/.test(currency || "")) throw new TypeError("Invalid pricing fields.");
    const formatter = new Intl.NumberFormat(options.locale, { style: "currency", currency });
    const digits = formatter.resolvedOptions().maximumFractionDigits;
    const divisor = 10n ** BigInt(digits);
    const fractional = new Intl.NumberFormat(options.locale, { useGrouping: false, minimumIntegerDigits: Math.max(1, digits) });
    const money = amount => formatter.formatToParts(amount / divisor).map(part =>
      part.type === "fraction" ? fractional.format(amount % divisor) : part.value).join("");
    const amount = item => {
      const value = item.dataset[period === "yearly" ? "yearlyMinor" : "monthlyMinor"];
      if (!/^\d{1,12}$/.test(value || "")) throw new TypeError("Invalid minor-unit amount.");
      return BigInt(value);
    };

    let subtotal = amount(plan) * BigInt(quantity);
    const items = [{ label: plan.label + " × " + quantity, value: money(subtotal) }];
    const extras = form.querySelectorAll("[data-sk-pricing-extra]:checked:not(:disabled)");
    if (extras.length > 20) throw new TypeError("Add-on limit exceeded.");
    for (const extra of extras) {
      const value = amount(extra) * BigInt(extra.hasAttribute("data-per-unit") ? quantity : 1);
      subtotal += value;
      items.push({ label: extra.dataset.label || extra.labels[0]?.textContent.trim() || "Add-on", value: money(value) });
    }
    const basis = discount?.dataset.discountBps ?? "0";
    if (!/^\d{1,5}$/.test(basis) || Number(basis) > 10000) throw new TypeError("Invalid discount.");
    const reduction = (subtotal * BigInt(basis) + 5000n) / 10000n;
    if (reduction) items.push({ label: options.discountLabel || "Discount", value: money(reduction) });
    const total = subtotal - reduction;
    return { value: money(total), items, amountMinor: String(total), currency, period };
  }

  window.SiteKitModules = window.SiteKitModules || {};
  window.SiteKitModules["calculator-panel"] = (root, options) => initialise(root, options);
  window.SiteKitModules["pricing-calculator"] = (root, options) => initialise(root, options, pricing);
})(window);

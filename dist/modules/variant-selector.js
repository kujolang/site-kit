(function (window) {
  'use strict';

  const instances = new WeakMap();
  (window.SiteKitModules ||= Object.create(null))['variant-selector'] = function initialize(root, options = {}) {
    if (instances.has(root)) return instances.get(root);
    const axes = Array.from(root.querySelectorAll('select[data-sk-variant-axis]'));
    const status = root.querySelector('[data-sk-variant-status]');
    if (!axes.length || !status || !Array.isArray(options.variants)) return () => {};
    const catalog = options.variants.slice(0, 500).filter((variant) => variant && typeof variant.id === 'string' &&
      variant.attributes && axes.every((axis) => typeof variant.attributes[axis.dataset.skVariantAxis] === 'string'));
    const initial = new Map(axes.flatMap((axis) => Array.from(axis.options, (option) => [option, option.disabled])));
    const initialStatus = status.textContent;

    function update(notify) {
      const selection = Object.fromEntries(axes.map((axis) => [axis.dataset.skVariantAxis, axis.value]));
      const matches = (variant, skip) => Object.entries(selection).every(([key, selected]) => key === skip || !selected || variant.attributes[key] === selected);
      for (const axis of axes) {
        const name = axis.dataset.skVariantAxis;
        for (const option of axis.options) {
          if (!option.value || option.selected) continue;
          option.disabled = initial.get(option) || !catalog.some((variant) =>
            variant.available === true && variant.attributes[name] === option.value && matches(variant, name));
        }
      }
      const complete = axes.every((axis) => axis.value);
      const selected = complete ? catalog.find((variant) => matches(variant) && variant.available === true) : null;
      const state = selected ? 'Selected combination available.' : complete ? 'Selected combination unavailable.' : 'Choose an option for each product attribute.';
      status.textContent = state;
      for (const axis of axes) axis.setCustomValidity(complete && !selected ? state : '');
      if (notify) root.dispatchEvent(new CustomEvent('sk:variant-change', {
        bubbles: true, detail: { selection, variantId: selected?.id ?? null, available: Boolean(selected) },
      }));
    }
    const change = () => update(true);
    root.addEventListener('change', change);
    update(false);
    const cleanup = () => {
      if (instances.get(root) !== cleanup) return;
      root.removeEventListener('change', change);
      for (const [option, disabled] of initial) option.disabled = disabled;
      for (const axis of axes) axis.setCustomValidity('');
      status.textContent = initialStatus;
      instances.delete(root);
    };
    instances.set(root, cleanup);
    return cleanup;
  };
})(window);

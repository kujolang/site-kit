(function (window) {
  'use strict';

  const defaultCountries = {
    CA: { region: { label: 'Province or territory', required: true }, postal: { label: 'Postal code', required: true } },
    GB: { region: { label: 'County', required: false }, postal: { label: 'Postcode', required: true } },
    US: { region: { label: 'State or territory', required: true }, postal: { label: 'ZIP code', required: true } },
  };
  const instances = new WeakMap();

  (window.SiteKitModules ||= Object.create(null))['address-form'] = function initialize(root, options = {}) {
    if (instances.has(root)) return instances.get(root);
    const country = root.querySelector('[data-sk-address-country]');
    const status = root.querySelector('[data-sk-address-status]');
    if (!country || !status) return () => {};
    const configurations = options.countries ?? defaultCountries;
    const rows = Array.from(root.querySelectorAll('[data-sk-address-row]')).flatMap((row) => {
      const label = row.querySelector('label');
      const input = row.querySelector('input');
      if (!label || !input) return [];
      return [{ row, label, input, original: { hidden: row.hidden, text: label.textContent, required: input.required, disabled: input.disabled } }];
    });

    function update(announce = true) {
      const config = Object.hasOwn(configurations, country.value) ? configurations[country.value] : {};
      for (const { row, label, input, original } of rows) {
        const definition = config[row.dataset.skAddressRow];
        const hidden = original.hidden || definition === false;
        label.textContent = typeof definition?.label === 'string' ? definition.label : original.text;
        input.required = !hidden && (definition?.required ?? original.required);
        input.disabled = hidden || original.disabled;
        row.hidden = hidden;
      }
      if (announce) status.textContent = country.value ? 'Address fields updated for ' + country.selectedOptions[0].text + '.' : '';
    }
    country.addEventListener('change', update);
    update(false);

    const cleanup = () => {
      if (instances.get(root) !== cleanup) return;
      country.removeEventListener('change', update);
      for (const { row, label, input, original } of rows) {
        row.hidden = original.hidden;
        label.textContent = original.text;
        input.required = original.required;
        input.disabled = original.disabled;
      }
      status.textContent = '';
      instances.delete(root);
    };
    instances.set(root, cleanup);
    return cleanup;
  };
})(window);

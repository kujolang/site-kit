(function () {
  'use strict';
  const modules = window.SiteKitModules ||= {};
  const instances = new WeakMap();

  modules['permission-matrix'] = function (root) {
    if (instances.has(root)) return instances.get(root);
    const status = root.querySelector('[data-permission-status]');
    const controls = [...root.querySelectorAll('[data-permission-edit] input[type=checkbox][data-role][data-capability]')];
    const life = new AbortController();
    const originalStatus = status?.textContent;
    const restore = controls.map(input => {
      const wrapper = input.closest('[data-permission-edit]');
      const label = wrapper.parentElement.querySelector('[data-permission-label]');
      const previous = [wrapper.hidden, label?.hidden, input.checked, input.indeterminate];

      function sync() {
        const state = input.dataset.permissionState;
        const known = ['allowed', 'denied', 'mixed'].includes(state);
        wrapper.hidden = !known;
        if (label) label.hidden = known;
        input.checked = state === 'allowed';
        input.indeterminate = state === 'mixed';
      }
      sync();
      const observer = new MutationObserver(sync);
      observer.observe(input, { attributes: true, attributeFilter: ['data-permission-state'] });
      input.addEventListener('change', () => {
        if (input.matches(':disabled') || wrapper.hidden) { sync(); return; }
        const detail = { role: input.dataset.role, capability: input.dataset.capability, allowed: input.checked };
        sync();
        if (status) status.textContent = 'Permission change requested.';
        root.dispatchEvent(new CustomEvent('sitekit:permissionrequest', { bubbles: true, detail }));
      }, { signal: life.signal });

      return () => {
        observer.disconnect();
        wrapper.hidden = previous[0];
        if (label) label.hidden = previous[1];
        input.checked = previous[2];
        input.indeterminate = previous[3];
      };
    });
    function dispose() {
      if (instances.get(root) !== dispose) return;
      instances.delete(root);
      life.abort();
      restore.forEach(reset => reset());
      if (status) status.textContent = originalStatus;
    }
    instances.set(root, dispose);
    return dispose;
  };
})();

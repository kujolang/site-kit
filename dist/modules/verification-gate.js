(function (window) {
  'use strict';

  const instances = new WeakMap();
  const labels = new Map([
    ['passed', 'Passed'], ['failed', 'Failed'], ['pending', 'Pending'], ['running', 'Running'],
    ['skipped', 'Skipped'], ['blocked', 'Blocked'], ['unknown', 'Unknown'],
  ]);

  function evaluate(root, required, allowSkipped, hasManifest) {
    const checks = new Map();
    for (const node of root.querySelectorAll('[data-sk-check]')) {
      if (node.closest('[data-sk-verification]') !== root) continue;
      const id = node.dataset.skCheck?.trim();
      if (!id || checks.has(id)) return 'unknown';
      const status = labels.has(node.dataset.status) ? node.dataset.status : 'unknown';
      const statusText = node.querySelector('[data-sk-check-status]');
      if (statusText?.closest('[data-sk-check]') === node && statusText.textContent !== labels.get(status)) {
        statusText.textContent = labels.get(status);
      }
      checks.set(id, status);
      if (node.hasAttribute('data-required')) required.add(id);
    }
    if (!required.size) return 'unknown';
    const outcomes = [...required].map((id) => {
      const current = checks.get(id) || 'unknown';
      if (current === 'skipped' && typeof allowSkipped === 'function' && allowSkipped(id) === true) return 'passed';
      return current;
    });
    return ['failed', 'blocked', 'running', 'pending', 'unknown', 'skipped']
      .find((state) => outcomes.includes(state)) || (hasManifest ? 'passed' : 'unknown');
  }

  (window.SiteKitModules ||= Object.create(null))['verification-gate'] = function initialize(root, options = {}) {
    if (instances.has(root)) return instances.get(root);
    const target = root.querySelector('[data-sk-gate-result]');
    if (!target || target.closest('[data-sk-verification]') !== root) return () => {};
    const last = root.getAttribute('data-gate-outcome');
    const previous = target.textContent;
    const list = options.requiredIds === undefined ? [] : options.requiredIds;
    const validIds = Array.isArray(list) && list.every((id) => typeof id === 'string' && id.trim());
    const required = new Set(validIds ? list.map((id) => id.trim()) : []);

    function refresh() {
      let status;
      try { status = validIds ? evaluate(root, required, options.allowSkipped, list.length > 0) : 'unknown'; }
      catch (_) { status = 'unknown'; }
      if (target.textContent !== labels.get(status)) target.textContent = labels.get(status);
      if (root.dataset.gateOutcome !== status) root.dataset.gateOutcome = status;
    }

    const observer = new MutationObserver(refresh);
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-status', 'data-required', 'data-sk-check'],
    });
    refresh();

    const cleanup = () => {
      if (instances.get(root) !== cleanup) return;
      observer.disconnect();
      target.textContent = previous;
      if (last === null) root.removeAttribute('data-gate-outcome');
      else root.setAttribute('data-gate-outcome', last);
      instances.delete(root);
    };
    instances.set(root, cleanup);
    return cleanup;
  };
})(window);

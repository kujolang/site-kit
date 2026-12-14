(function (window) {
  'use strict';

  const instances = new WeakMap();
  const labels = new Map([
    ['passed', 'Passed'], ['failed', 'Failed'], ['pending', 'Pending'], ['running', 'Running'],
    ['skipped', 'Skipped'], ['blocked', 'Blocked'], ['unknown', 'Unknown'],
  ]);

  function evaluate(root, options) {
    const checks = new Map();
    for (const node of root.querySelectorAll('[data-sk-check]')) {
      if (node.closest('[data-sk-verification]') !== root) continue;
      const id = node.dataset.skCheck?.trim();
      if (!id || checks.has(id)) return 'unknown';
      const status = node.dataset.status;
      checks.set(id, { status: labels.has(status) ? status : 'unknown', required: node.hasAttribute('data-required') });
    }
    if (options.requiredIds !== undefined && (!Array.isArray(options.requiredIds) || options.requiredIds.some((id) => typeof id !== 'string' || !id.trim()))) return 'unknown';
    const required = new Set(options.requiredIds || []);
    for (const [id, check] of checks) {
      if (check.required) required.add(id);
    }
    if (!required.size) return 'unknown';
    const outcomes = [...required].map((id) => {
      const current = checks.get(id)?.status || 'unknown';
      if (current === 'skipped' && typeof options.allowSkipped === 'function' && options.allowSkipped(id) === true) return 'passed';
      return current;
    });
    return ['failed', 'blocked', 'running', 'pending', 'unknown', 'skipped']
      .find((state) => outcomes.includes(state)) || 'passed';
  }

  (window.SiteKitModules ||= Object.create(null))['verification-gate'] = function initialize(root, options = {}) {
    if (instances.has(root)) return instances.get(root);
    const target = root.querySelector('[data-sk-gate-result]');
    if (!target || target.closest('[data-sk-verification]') !== root) return () => {};
    const last = root.getAttribute('data-gate-outcome');
    const previous = target.textContent;

    function refresh() {
      let status;
      try { status = evaluate(root, options); }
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

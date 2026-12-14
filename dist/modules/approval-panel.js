(function (window) {
  'use strict';

  const instances = new WeakMap();
  const outcomes = new Map([
    ['pending', ['Decision pending', 'neutral', 'Decision pending.']],
    ['approved', ['Approved', 'success', 'Approved by the application.']],
    ['rejected', ['Rejected', 'danger', 'Rejected by the application.']],
  ]);
  (window.SiteKitModules ||= Object.create(null))['approval-panel'] = function initialize(root, options = {}) {
    if (instances.has(root)) return instances.get(root);
    const form = root.querySelector('form');
    const notice = root.querySelector('[data-sk-approval-status]');
    const badge = root.querySelector('[data-sk-approval-badge]');
    const controls = form?.querySelector('[data-sk-approval-controls]');
    if (!form || !notice || !controls || options.canDecide !== true || typeof options.decide !== 'function') return () => {};
    const controller = new AbortController();
    const disabled = controls.disabled;
    const initial = notice.textContent;
    let locked = root.dataset.state !== 'pending' || root.dataset.decisionPending === 'true';
    controls.disabled = locked;

    function display(state) {
      const label = outcomes.get(state);
      if (!label) return;
      notice.textContent = label[2];
      if (badge) {
        badge.textContent = label[0];
        badge.dataset.variant = label[1];
      }
    }

    if (locked) display(root.dataset.state);
    else notice.textContent = 'Ready for a decision.';

    async function submit(event) {
      const button = event.target.closest('button[type="button"][name="decision"]');
      if (!button || !controls.contains(button) || locked || root.dataset.state !== 'pending' || !form.reportValidity()) return;
      const decision = button.value;
      if (decision !== 'approve' && decision !== 'reject') return;
      const reason = String(new FormData(form).get('reason') ?? '');
      locked = true;
      controls.disabled = true;
      form.setAttribute('aria-busy', 'true');
      notice.textContent = 'Submitting decision…';
      try {
        const result = await options.decide({ decision, reason, signal: controller.signal });
        if (controller.signal.aborted) return;
        if (!outcomes.has(result?.state)) {
          notice.textContent = 'The application returned no confirmed decision.';
          locked = false;
          return;
        }
        root.dataset.state = result.state;
        if (result.state === 'pending') root.dataset.decisionPending = 'true';
        else delete root.dataset.decisionPending;
        display(result.state);
      } catch (_) {
        if (!controller.signal.aborted) {
          notice.textContent = 'The application could not accept the decision.';
          locked = false;
        }
      } finally {
        if (!controller.signal.aborted) {
          controls.disabled = locked;
          form.removeAttribute('aria-busy');
        }
      }
    }

    form.addEventListener('submit', (event) => event.preventDefault(), { signal: controller.signal });
    controls.addEventListener('click', submit, { signal: controller.signal });
    const cleanup = () => {
      if (instances.get(root) !== cleanup) return;
      controller.abort();
      form.removeAttribute('aria-busy');
      controls.disabled = disabled;
      if (root.dataset.state !== 'pending' || root.dataset.decisionPending === 'true') display(root.dataset.state);
      else notice.textContent = initial;
      instances.delete(root);
    };
    instances.set(root, cleanup);
    return cleanup;
  };
})(window);

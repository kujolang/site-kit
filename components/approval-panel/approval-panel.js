(function (window) {
  'use strict';

  const instances = new WeakMap();
  (window.SiteKitModules ||= Object.create(null))['approval-panel'] = function initialize(root, options = {}) {
    if (instances.has(root)) return instances.get(root);
    const form = root.querySelector('form');
    const notice = root.querySelector('[data-sk-approval-status]');
    const controls = form?.querySelector('[data-sk-approval-controls]');
    if (!form || !notice || !controls || typeof options.decide !== 'function') return () => {};
    const controller = new AbortController();
    const disabled = controls.disabled;
    const initial = notice.textContent;
    let pending = false;
    controls.disabled = root.dataset.state !== 'pending';
    if (!controls.disabled) notice.textContent = 'Ready for a decision.';

    async function submit(event) {
      event.preventDefault();
      if (pending || root.dataset.state !== 'pending' || !form.reportValidity()) return;
      const decision = event.submitter?.value;
      if (decision !== 'approve' && decision !== 'reject') return;
      const reason = String(new FormData(form).get('reason') ?? '');
      pending = true;
      form.setAttribute('aria-busy', 'true');
      notice.textContent = 'Submitting decision…';
      try {
        const result = await options.decide({ decision, reason, signal: controller.signal });
        if (controller.signal.aborted) return;
        if (result?.state !== 'approved' && result?.state !== 'rejected' && result?.state !== 'pending') {
          notice.textContent = 'The application returned no confirmed decision.';
          return;
        }
        root.dataset.state = result.state;
        controls.disabled = result.state !== 'pending';
        notice.textContent = result.state === 'pending' ? 'Decision pending.' : result.state === 'approved' ? 'Approved by the application.' : 'Rejected by the application.';
      } catch (_) {
        if (!controller.signal.aborted) notice.textContent = 'The application could not accept the decision.';
      } finally {
        if (!controller.signal.aborted) {
          pending = false;
          form.removeAttribute('aria-busy');
        }
      }
    }

    form.addEventListener('submit', submit, { signal: controller.signal });
    const cleanup = () => {
      if (instances.get(root) !== cleanup) return;
      controller.abort();
      form.removeAttribute('aria-busy');
      controls.disabled = disabled;
      notice.textContent = initial;
      instances.delete(root);
    };
    instances.set(root, cleanup);
    return cleanup;
  };
})(window);

'use strict';

const fixtures = {
  'approval-panel': { canDecide: true, decide: async ({ decision }) => ({ state: decision === 'approve' ? 'approved' : 'rejected' }) },
  'coupon-input': { change: async ({ action, code }) => action === 'remove'
    ? { state: 'removed', message: 'Preview discount removed.' }
    : code === 'FIELDWORK' ? { state: 'applied', message: 'Fixture code recognized.' } : { state: 'invalid', message: 'Try the local fixture code FIELDWORK.' } },
  'variant-selector': { variants: [
    { id: 'journal-small', attributes: { size: 'small', cover: 'paper' }, available: true },
    { id: 'journal-large', attributes: { size: 'large', cover: 'linen' }, available: true },
  ] },
  'shopping-cart': { locale: 'en-US', currency: 'USD' },
  'message-composer': { send: async ({ body }) => {
    document.querySelector('.sk-message-thread')?.dispatchEvent(new CustomEvent('sk:thread-messages', { detail: [
      { author: 'Local preview', body, delivery: 'Accepted by fixture' },
    ] }));
    return { accepted: true };
  } },
  'comment-thread': { submit: async (input) => ({
    accepted: true, resolved: input.resolved, body: input.body,
    comment: { author: 'Local preview', body: input.body, delivery: 'Accepted by fixture' },
  }) },
};

document.querySelectorAll('[data-sk-reference-module]').forEach((section) => {
  const id = section.dataset.skReference;
  const root = section.querySelector('.sk-' + id);
  const initialize = window.SiteKitModules?.[id];
  if (root && typeof initialize === 'function') initialize(root, fixtures[id]);
});

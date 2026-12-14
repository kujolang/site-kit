(function (window, document) {
  'use strict';

  const live = new WeakMap();
  const modules = window.SiteKitModules ||= Object.create(null);

  function initialize(root, setup) {
    if (live.has(root)) return live.get(root);
    const abort = new AbortController();
    const listen = (element, event, handler) => element?.addEventListener(event, handler, { signal: abort.signal });
    const restore = setup(listen, abort.signal);
    const cleanup = () => {
      if (live.get(root) !== cleanup) return;
      abort.abort();
      restore?.();
      live.delete(root);
    };
    live.set(root, cleanup);
    return cleanup;
  }

  function record(item) {
    const li = document.createElement('li');
    const article = document.createElement('article');
    const heading = document.createElement('h3');
    const text = document.createElement('p');
    heading.textContent = typeof item?.author === 'string' ? item.author.slice(0, 100) : 'Unknown sender';
    text.textContent = typeof item?.body === 'string' ? item.body.slice(0, 8000) : '';
    article.append(heading);
    if (typeof item?.time === 'string') {
      const time = document.createElement('time');
      if (Number.isFinite(Date.parse(item.time))) time.dateTime = item.time;
      time.textContent = item.time.slice(0, 80);
      article.append(time);
    }
    article.append(text);
    if (typeof item?.delivery === 'string') {
      const state = document.createElement('p');
      state.textContent = item.delivery.slice(0, 80);
      article.append(state);
    }
    for (const attachment of Array.isArray(item?.attachments) ? item.attachments.slice(0, 12) : []) {
      if (typeof attachment?.url !== 'string' || typeof attachment?.label !== 'string') continue;
      let url;
      try { url = new URL(attachment.url, document.baseURI); }
      catch (_) { continue; }
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) continue;
      const link = document.createElement('a');
      link.href = url.href;
      link.textContent = attachment.label.slice(0, 120);
      article.append(link);
    }
    li.append(article);
    return li;
  }

  modules['message-thread'] = (root, options = {}) => initialize(root, (listen) => {
    const list = root.querySelector('[data-sk-message-list]');
    const status = root.querySelector('[data-sk-message-status]');
    if (!list || !status) return;
    const original = Array.from(list.childNodes);
    const max = Number.isInteger(options.limit) ? Math.max(10, Math.min(1000, options.limit)) : 200;
    function show(items) {
      const focus = document.activeElement;
      const current = list.children.length;
      const own = items.slice(-max).filter((item) => typeof item?.body === 'string');
      list.append(...own.map(record));
      let cut = current + own.length - max;
      while (cut-- > 0 && list.firstElementChild && !list.firstElementChild.contains(focus)) list.firstElementChild.remove();
      if (own.length) status.textContent = own.length + (own.length === 1 ? ' new message' : ' new messages');
    }
    listen(root, 'sk:thread-messages', (event) => {
      if (event.target === root && Array.isArray(event.detail)) show(event.detail);
    });
    if (Array.isArray(options.messages)) {
      list.replaceChildren();
      show(options.messages);
    }
    return () => {
      list.replaceChildren(...original);
      status.textContent = '';
    };
  });

  modules['message-composer'] = (form, options = {}) => initialize(form, (listen, signal) => {
    const controls = form.querySelector('[data-sk-composer-controls]');
    const text = form.querySelector('textarea[name=body]');
    const files = form.querySelector('input[type=file]');
    const status = form.querySelector('[data-sk-composer-status]');
    if (!controls || !text || !files || !status || typeof options.send !== 'function') return;
    controls.disabled = false;
    status.textContent = '';
    if (typeof options.draft === 'string') text.value = options.draft.slice(0, text.maxLength);
    let pending = false;
    listen(text, 'input', () => {
      text.setCustomValidity('');
      form.dispatchEvent(new CustomEvent('sk:composer-draft', { bubbles: true, detail: text.value }));
    });
    listen(text, 'keydown', (event) => {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing) {
        event.preventDefault();
        form.requestSubmit();
      }
    });
    listen(form, 'submit', async (event) => {
      event.preventDefault();
      if (pending) return;
      const body = text.value.trim();
      text.setCustomValidity(body ? '' : 'Write a message.');
      if (!form.reportValidity()) return;
      pending = true;
      form.setAttribute('aria-busy', 'true');
      status.textContent = 'Sending…';
      try {
        const result = await options.send({ body, attachments: Array.from(files.files || []).slice(0, 12), signal });
        if (signal.aborted) return;
        if (result?.accepted === true) {
          if (text.value.trim() === body) {
            form.reset();
            text.value = '';
          }
          status.textContent = 'Message accepted by the application.';
        } else status.textContent = 'The message has not been accepted.';
      } catch (_) {
        if (!signal.aborted) status.textContent = 'The message could not be sent.';
      } finally {
        if (!signal.aborted) {
          form.removeAttribute('aria-busy');
          pending = false;
        }
      }
    });
    return () => {
      controls.disabled = true;
      form.removeAttribute('aria-busy');
      status.textContent = 'Connect an application to send this message.';
    };
  });

  modules['comment-thread'] = (root, options = {}) => initialize(root, (listen, signal) => {
    if (typeof options.submit !== 'function') return;
    const list = root.querySelector('[data-sk-comment-list]');
    const form = root.querySelector('[data-sk-comment-form]');
    const text = form?.querySelector('textarea');
    const status = root.querySelector('[data-sk-comment-status]');
    const controls = Array.from(root.querySelectorAll('[data-sk-comment-reply],[data-sk-comment-edit],[data-sk-comment-resolve]'));
    if (!list || !form || !text || !status) return;
    let current = null;
    let mode = '';
    let invoker = null;
    let pending = false;
    for (const control of controls) control.hidden = false;
    function close() {
      form.hidden = true;
      text.value = '';
      invoker?.focus();
      current = null;
    }

    async function proposal(detail) {
      if (pending) return;
      pending = true;
      status.textContent = 'Submitting request…';
      try {
        const result = await options.submit({ ...detail, signal });
        if (signal.aborted) return;
        if (result?.accepted !== true) {
          status.textContent = 'The application did not accept the request.';
          return;
        }
        if (detail.action === 'resolve') {
          root.dataset.resolved = String(result.resolved === true);
          invoker.textContent = result.resolved === true ? 'Reopen discussion' : 'Resolve discussion';
        } else if (detail.action === 'edit' && current && typeof result.body === 'string') {
          const body = current.querySelector(':scope > p');
          if (body) body.textContent = result.body.slice(0, 8000);
          close();
        } else if (detail.action === 'reply' && current && typeof result.comment?.body === 'string') {
          let children = current.querySelector(':scope > ol[data-sk-added-replies]');
          if (!children) {
            children = document.createElement('ol');
            children.dataset.skAddedReplies = '';
            children.setAttribute('role', 'list');
            current.append(children);
          }
          children.append(record(result.comment));
          close();
        }
        status.textContent = 'Discussion updated.';
      } catch (_) {
        if (!signal.aborted) status.textContent = 'The discussion could not be updated.';
      } finally {
        if (!signal.aborted) pending = false;
      }
    }

    for (const button of controls) listen(button, 'click', () => {
      if (pending) return;
      invoker = button;
      if (button.hasAttribute('data-sk-comment-resolve')) {
        proposal({ action: 'resolve', resolved: root.dataset.resolved !== 'true' });
        return;
      }
      mode = button.hasAttribute('data-sk-comment-edit') ? 'edit' : 'reply';
      current = button.closest('[data-sk-comment-id]');
      if (!current) return;
      text.value = mode === 'edit' ? current.querySelector(':scope > p')?.textContent ?? '' : '';
      form.hidden = false;
      text.focus();
    });
    listen(form.querySelector('[data-sk-comment-cancel]'), 'click', () => { if (!pending) close(); });
    listen(form, 'submit', (event) => {
      event.preventDefault();
      if (current && text.value.trim() && form.reportValidity()) proposal({ action: mode, id: current.dataset.skCommentId, body: text.value.trim() });
    });
    return () => {
      for (const control of controls) control.hidden = true;
      form.hidden = true;
      status.textContent = '';
    };
  });
})(window, document);

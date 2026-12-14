(function (window, document) {
  'use strict';

  const instances = new WeakMap();
  const listSelector = '[data-sk-reorder-list]';
  const itemSelector = '[data-sk-reorder-item]';
  const handleSelector = '[data-sk-reorder-handle]';

  function initialize(root) {
    if (instances.has(root)) return instances.get(root);
    if (!root?.hasAttribute('data-sk-reorder')) return () => {};
    const owned = (element) => element?.closest('[data-sk-reorder]') === root;
    const status = Array.from(root.querySelectorAll('[data-sk-reorder-status]')).find(owned);
    if (!status) return () => {};
    const abort = new AbortController();
    const original = new Map();
    const initialStatus = status.textContent;
    let drag = null;
    let moving = false;

    const lists = () => Array.from(root.querySelectorAll(listSelector)).filter(owned);
    const children = (list) => Array.from(list.children).filter((item) => item.matches(itemSelector));
    const itemId = (item) => item.dataset.skReorderItem;
    const listId = (list) => list.dataset.skReorderList;
    const nameOf = (item) => item.dataset.reorderLabel || itemId(item);
    function listName(list) {
      const labels = (list.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
      return list.getAttribute('aria-label') || labels.map((id) => document.getElementById(id)?.textContent.trim()).filter(Boolean).join(' ') || listId(list);
    }
    const unlocked = (list) => !list?.hasAttribute('data-sk-reorder-locked');
    const movable = (item) => owned(item) && Boolean(itemId(item)) && !item.hasAttribute('data-sk-reorder-disabled');
    const handleOf = (item) => item.querySelector(handleSelector);

    function assertRecords() {
      const found = lists();
      const names = found.map(listId);
      const items = found.flatMap((list) => children(list).map(itemId));
      if (names.some((id) => !id) || new Set(names).size !== names.length ||
          items.some((id) => !id) || new Set(items).size !== items.length) {
        throw new Error('Reorderable lists require unique list and item IDs.');
      }
    }

    function state() {
      return lists().map((list) => ({ list: listId(list), items: children(list).map(itemId) }));
    }

    function remember(element) {
      if (!original.has(element)) original.set(element, { hidden: element.hidden, disabled: element.disabled });
    }

    function destination(item, action) {
      const list = item.parentElement;
      if (!list.matches(listSelector) || !unlocked(list) || !movable(item)) return null;
      const items = children(list);
      const index = items.indexOf(item);
      const lane = lists();
      const current = lane.indexOf(list);
      if (action === 'up' && index > 0) return { list, index: index - 1 };
      if (action === 'down' && index < items.length - 1) return { list, index: index + 1 };
      if (action !== 'previous' && action !== 'next') return null;
      const neighbor = lane[current + (action === 'next' ? 1 : -1)];
      if (!neighbor || !unlocked(neighbor)) return null;
      return { list: neighbor, index: children(neighbor).length };
    }

    function refresh() {
      assertRecords();
      for (const element of root.querySelectorAll('[data-sk-reorder-controls]')) if (owned(element)) {
        remember(element);
        element.hidden = false;
      }
      remember(status);
      status.hidden = false;
      for (const list of lists()) {
        const lane = list.closest('[data-sk-reorder-lane]');
        const items = children(list);
        const count = lane?.querySelector('[data-sk-reorder-count]');
        const empty = lane?.querySelector('[data-sk-reorder-empty]');
        if (count && owned(count)) count.textContent = String(items.length);
        if (empty && owned(empty)) empty.hidden = items.length !== 0;
        for (const item of items) {
          const handle = handleOf(item);
          if (owned(handle)) {
            remember(handle);
            handle.disabled = original.get(handle).disabled || !movable(item) || !unlocked(list);
          }
          for (const button of item.querySelectorAll('[data-sk-reorder-move]')) if (owned(button)) {
            remember(button);
            button.disabled = original.get(button).disabled || !destination(item, button.dataset.skReorderMove);
          }
        }
      }
      for (const element of original.keys()) if (!root.contains(element)) original.delete(element);
    }

    function move(item, target, source, focused) {
      if (moving || !target || !movable(item) || !owned(target.list) || !unlocked(target.list)) return;
      const from = item.parentElement;
      if (!owned(from) || !unlocked(from)) return;
      const before = children(from).indexOf(item);
      if (from === target.list && before === target.index) return;
      let remaining = children(target.list).filter((element) => element !== item);
      if (target.index < 0 || target.index > remaining.length) return;
      const detail = {
        id: itemId(item), source,
        from: { list: listId(from), index: before },
        to: { list: listId(target.list), index: target.index },
      };
      moving = true;
      let accepted;
      try {
        accepted = root.dispatchEvent(new CustomEvent('sk:reorder:beforemove', {
          bubbles: true, cancelable: true,
          detail: { ...detail, from: { ...detail.from }, to: { ...detail.to } },
        }));
      } finally { moving = false; }
      if (!accepted || abort.signal.aborted || item.parentElement !== from || !owned(target.list) ||
          children(from).indexOf(item) !== before || !movable(item) || !unlocked(from) || !unlocked(target.list)) return;
      remaining = children(target.list).filter((element) => element !== item);
      if (target.index > remaining.length) return;
      target.list.insertBefore(item, remaining[target.index] || null);
      refresh();
      if (focused) {
        const next = item.contains(focused) && !focused.disabled ? focused : handleOf(item);
        if (next && !next.disabled) next.focus();
      }
      const position = target.index + 1;
      const total = children(target.list).length;
      const label = listName(target.list);
      status.textContent = label
        ? `${nameOf(item)} moved to position ${position} of ${total} in ${label}.`
        : `${nameOf(item)} moved to position ${position} of ${total}.`;
      root.dispatchEvent(new CustomEvent('sk:reorder:move', { bubbles: true, detail: { ...detail, order: state() } }));
    }

    function clearMark() {
      if (!drag) return;
      drag.marker?.removeAttribute('data-sk-drop-target');
      drag.marker = null;
    }

    function hit(event) {
      const target = document.elementFromPoint(event.clientX, event.clientY);
      if (!owned(target)) return null;
      const list = target.closest(listSelector) ||
        target.closest('[data-sk-reorder-lane]')?.querySelector(listSelector);
      if (!list || !owned(list) || !unlocked(list)) return null;
      const targetItem = target.closest(itemSelector);
      const siblings = children(list).filter((item) => item !== drag.item);
      if (targetItem && targetItem.parentElement === list) {
        if (targetItem === drag.item) return null;
        const index = siblings.indexOf(targetItem);
        if (index === -1) return null;
        const box = targetItem.getBoundingClientRect();
        const after = event.clientY >= box.top + box.height / 2;
        return { list, index: index + Number(after), marker: targetItem, side: after ? 'after' : 'before' };
      }
      return { list, index: siblings.length, marker: list, side: 'empty' };
    }

    function finish(event, commit) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const result = commit && drag.moved ? hit(event) : null;
      const item = drag.item;
      const handle = drag.handle;
      clearMark();
      item.removeAttribute('data-sk-dragging');
      drag = null;
      if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
      if (result) move(item, result, 'pointer', handle);
    }

    refresh();

    root.addEventListener('click', (event) => {
      const button = event.target.closest('[data-sk-reorder-move]');
      const item = button?.closest(itemSelector);
      if (!item || !owned(button) || button.disabled) return;
      move(item, destination(item, button.dataset.skReorderMove), 'button', button);
    }, { signal: abort.signal });

    root.addEventListener('keydown', (event) => {
      if (drag && event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        finish({ pointerId: drag.pointerId }, false);
        return;
      }
      const handle = event.target.closest(handleSelector);
      const item = handle?.closest(itemSelector);
      if (!item || !owned(handle) || handle.disabled || !event.altKey || event.metaKey || event.ctrlKey) return;
      const rtl = window.getComputedStyle(root).direction === 'rtl';
      const actions = { ArrowUp: 'up', ArrowDown: 'down',
        ArrowLeft: rtl ? 'next' : 'previous', ArrowRight: rtl ? 'previous' : 'next' };
      const action = actions[event.key];
      if (!action) return;
      event.preventDefault();
      move(item, destination(item, action), 'keyboard', handle);
    }, { signal: abort.signal });

    root.addEventListener('pointerdown', (event) => {
      const handle = event.target.closest(handleSelector);
      const item = handle?.closest(itemSelector);
      if (!item || !owned(handle) || !movable(item) || !unlocked(item.parentElement) ||
          handle.disabled || !event.isPrimary || event.button !== 0 || drag) return;
      drag = { item, handle, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false, marker: null };
      handle.setPointerCapture(event.pointerId);
    }, { signal: abort.signal });

    root.addEventListener('pointermove', (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5) return;
      drag.moved = true;
      drag.item.setAttribute('data-sk-dragging', '');
      const candidate = hit(event);
      clearMark();
      if (candidate) {
        candidate.marker.setAttribute('data-sk-drop-target', candidate.side);
        drag.marker = candidate.marker;
      }
    }, { signal: abort.signal });

    root.addEventListener('pointerup', (event) => finish(event, true), { signal: abort.signal });
    root.addEventListener('pointercancel', (event) => finish(event, false), { signal: abort.signal });
    root.addEventListener('lostpointercapture', (event) => finish(event, false), { signal: abort.signal });

    const dispose = () => {
      if (abort.signal.aborted) return;
      if (drag) finish({ pointerId: drag.pointerId }, false);
      abort.abort();
      for (const [element, prior] of original) {
        element.hidden = prior.hidden;
        if (prior.disabled !== undefined) element.disabled = prior.disabled;
      }
      status.textContent = initialStatus;
      instances.delete(root);
    };
    dispose.state = state;
    dispose.refresh = () => { if (!abort.signal.aborted) refresh(); };
    instances.set(root, dispose);
    return dispose;
  }

  const modules = window.SiteKitModules ||= Object.create(null);
  modules['sortable-list'] = initialize;
  modules['kanban-board'] = initialize;
})(window, document);

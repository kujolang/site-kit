(function () {
  'use strict';
  const modules = window.SiteKitModules ||= {};
  const instances = new WeakMap();

  modules['notification-center'] = function (root) {
    if (instances.has(root)) return instances.get(root);
    const items = [...root.querySelectorAll('[data-notification-id]')];
    const controls = root.querySelector('[data-notification-controls]');
    const category = controls?.querySelector('[data-notification-category]');
    const unreadOnly = controls?.querySelector('[data-notification-unread]');
    const readAll = controls?.querySelector('[data-notification-read-all]');
    const count = root.querySelector('[data-notification-count]');
    const status = root.querySelector('[data-notification-status]');
    const empty = root.querySelector('[data-notification-empty]');
    if (!controls || !category || !unreadOnly || !readAll || !count || !status || !empty) {
      throw new TypeError('Notification Center requires category, unread and bulk controls plus count and status.');
    }
    if (items.length > 1000 || items.some(item => !item.dataset.notificationId) ||
        new Set(items.map(item => item.dataset.notificationId)).size !== items.length) {
      throw new RangeError('Notification Center requires up to 1000 uniquely identified items.');
    }

    const life = new AbortController();
    const listen = (element, event, handler) => element?.addEventListener(event, handler, { signal: life.signal });
    const authored = {
      controls: controls.hidden, status: status.textContent, empty: empty.hidden, readAll: readAll.disabled,
    };
    const records = new Map(items.map(item => {
      const label = item.querySelector('[data-notification-label]');
      const button = item.querySelector('[data-notification-read]');
      return [item, { label, button, hidden: item.hidden, buttonHidden: button?.hidden }];
    }));
    const unread = item => item.dataset.notificationState === 'unread';

    function render() {
      let unreadCount = 0;
      let visible = 0;
      for (const [item, record] of records) {
        if (unread(item)) unreadCount++;
        if (record.label) record.label.textContent = unread(item) ? 'Unread' : 'Read';
        if (record.button) record.button.hidden = !unread(item);
        item.hidden = record.hidden || (category.value !== '' && item.dataset.notificationKind !== category.value) ||
          (unreadOnly.checked && !unread(item));
        if (!item.hidden) visible++;
      }
      if (count.textContent !== unreadCount + ' unread') count.textContent = unreadCount + ' unread';
      readAll.disabled = authored.readAll || unreadCount === 0;
      empty.hidden = visible > 0;
    }

    function mark(changed) {
      const ids = changed.filter(unread).map(item => {
        item.dataset.notificationState = 'read';
        return item.dataset.notificationId;
      });
      if (!ids.length) return;
      const active = document.activeElement;
      render();
      if ((active === readAll && readAll.disabled) ||
          changed.some(item => item.contains(active) && (item.hidden || active.hidden))) {
        category.focus();
      }
      status.textContent = ids.length === 1 ? '1 notification marked as read.' : ids.length + ' notifications marked as read.';
      root.dispatchEvent(new CustomEvent('sitekit:notificationsread', { bubbles: true, detail: { ids } }));
    }

    listen(unreadOnly, 'change', render);
    listen(category, 'change', render);
    listen(readAll, 'click', () => mark(items));
    for (const [item, record] of records) listen(record.button, 'click', () => mark([item]));

    controls.hidden = false;
    render();
    function dispose() {
      if (instances.get(root) !== dispose) return;
      instances.delete(root);
      life.abort();
      for (const [item, record] of records) {
        item.hidden = record.hidden;
        if (record.button) record.button.hidden = record.buttonHidden;
      }
      controls.hidden = authored.controls;
      readAll.disabled = authored.readAll;
      status.textContent = authored.status;
      empty.hidden = authored.empty;
    }
    instances.set(root, dispose);
    return dispose;
  };
})();

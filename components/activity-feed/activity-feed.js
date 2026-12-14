(function (window) {
  'use strict';

  const instances = new WeakMap();
  (window.SiteKitModules ||= Object.create(null))['activity-feed'] = function enhance(root) {
    if (instances.has(root)) return instances.get(root);
    const owned = (selector) => Array.from(root.querySelectorAll(selector)).filter((element) => element.closest('.sk-activity-feed') === root);
    const controls = owned('[data-sk-activity-controls]')[0];
    const filter = controls?.querySelector('select');
    const empty = owned('[data-sk-activity-empty]')[0];
    const status = owned('[data-sk-activity-status]')[0];
    if (!filter || !empty || !status) return () => {};
    const groups = owned('[data-sk-activity-group]');
    const activities = owned('[data-sk-activity]');
    const visible = new Map([controls, empty, ...groups, ...activities].map((element) => [element, element.hidden]));
    const initialStatus = status.textContent;

    function update() {
      let count = 0;
      for (const row of activities) {
        row.hidden = visible.get(row) || Boolean(filter.value && row.dataset.skActivity !== filter.value);
        if (!row.hidden) count++;
      }
      for (const group of groups) {
        group.hidden = visible.get(group) || !activities.some((row) => group.contains(row) && !row.hidden);
      }
      empty.hidden = count !== 0;
      status.textContent = count === 1 ? '1 activity' : `${count} activities`;
    }

    filter.addEventListener('change', update);
    controls.hidden = false;
    update();

    const cleanup = () => {
      if (instances.get(root) !== cleanup) return;
      filter.removeEventListener('change', update);
      for (const [element, hidden] of visible) element.hidden = hidden;
      status.textContent = initialStatus;
      instances.delete(root);
    };
    instances.set(root, cleanup);
    return cleanup;
  };
})(window);

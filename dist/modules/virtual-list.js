(function (window, document) {
  'use strict';

  const mounted = new WeakMap();
  (window.SiteKitModules ||= Object.create(null))['virtual-list'] = function initialize(root, options = {}) {
    if (mounted.has(root)) return mounted.get(root);
    const viewport = root.querySelector('[data-sk-virtual-viewport]');
    const list = root.querySelector('[data-sk-virtual-items]');
    const controls = root.querySelector('[data-sk-virtual-controls]');
    const allButton = root.querySelector('[data-sk-virtual-all]');
    const status = root.querySelector('[data-sk-virtual-status]');
    if (!viewport || !list || !controls || !allButton || !status) return () => {};
    const original = Array.from(list.childNodes);
    const rows = Array.isArray(options.rows)
      ? options.rows.slice(0, 5000).filter((item) => typeof item === 'string').map((item) => item.slice(0, 500))
      : Array.from(list.children).slice(0, 5000).map((child) => child.textContent);
    const itemHeight = Number.isFinite(options.rowHeight) ? Math.max(32, Math.min(160, options.rowHeight)) : 48;
    const overscan = Number.isInteger(options.overscan) ? Math.max(1, Math.min(30, options.overscan)) : 6;
    let frame = 0;
    let all = false;
    let startVisible = -1;
    let endVisible = -1;

    function render() {
      frame = 0;
      const start = all ? 0 : Math.min(rows.length, Math.max(0, Math.floor(viewport.scrollTop / itemHeight) - overscan));
      const end = all ? rows.length : Math.min(rows.length, start + Math.ceil(viewport.clientHeight / itemHeight) + 2 * overscan);
      if (start === startVisible && end === endVisible) return;
      startVisible = start;
      endVisible = end;
      const visible = [];
      for (let index = start; index < end; index++) {
        const item = document.createElement('li');
        item.textContent = rows[index];
        item.setAttribute('aria-posinset', index + 1);
        item.setAttribute('aria-setsize', rows.length);
        if (!all) item.style.blockSize = itemHeight + 'px';
        visible.push(item);
      }
      list.style.paddingBlockStart = all ? '' : start * itemHeight + 'px';
      list.style.paddingBlockEnd = all ? '' : (rows.length - end) * itemHeight + 'px';
      list.replaceChildren(...visible);
      status.textContent = rows.length ? `Showing ${start + 1}–${end} of ${rows.length} items` : 'No items available.';
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(render);
    };
    const toggle = () => {
      all = !all;
      allButton.textContent = all ? 'Use windowed list' : 'Show all items';
      viewport.toggleAttribute('data-sk-virtual-all-visible', all);
      startVisible = endVisible = -1;
      render();
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(viewport);
    viewport.addEventListener('scroll', schedule, { passive: true });
    allButton.addEventListener('click', toggle);
    controls.hidden = false;
    render();
    const cleanup = () => {
      if (mounted.get(root) !== cleanup) return;
      resize.disconnect();
      window.cancelAnimationFrame(frame);
      viewport.removeEventListener('scroll', schedule);
      allButton.removeEventListener('click', toggle);
      viewport.removeAttribute('data-sk-virtual-all-visible');
      controls.hidden = true;
      list.removeAttribute('style');
      list.replaceChildren(...original);
      mounted.delete(root);
    };
    mounted.set(root, cleanup);
    return cleanup;
  };
})(window, document);

(function (window, document) {
  'use strict';

  const modules = window.SiteKitModules ||= Object.create(null);
  const instances = new WeakMap();
  const branchSelector = 'details[data-sk-menu-branch]';
  const itemSelector = 'a[href], button, summary';
  const topLevel = ':scope > li > :is(a[href],button), :scope > li > details > summary';

  function initialize(root) {
    if (instances.has(root)) return instances.get(root);
    const rootType = root?.dataset.skMenu;
    if (rootType !== 'context' && rootType !== 'menubar') return () => {};
    const bar = root.querySelector('[data-sk-menubar]');
    const target = root.querySelector('[data-sk-context-target]');
    const branches = Array.from(root.querySelectorAll(branchSelector))
      .filter((branch) => branch.closest('[data-sk-menu]') === root)
      .flatMap((branch) => {
        const trigger = branch.querySelector(':scope > summary');
        const menu = branch.querySelector(':scope > ul');
        return trigger && menu ? [{ branch, trigger, menu, initial: branch.open }] : [];
      });
    const isMenubar = rootType === 'menubar';
    const byTrigger = new Map(branches.map((record) => [record.trigger, record]));
    const byMenu = new Map(branches.map((record) => [record.menu, record]));
    const tops = branches.filter(({ branch }) => !branch.parentElement.closest(branchSelector));
    if (!tops.length || (isMenubar ? !bar : !target)) return () => {};
    const controller = new AbortController();
    const changed = [];
    const topButtons = tops.map(({ trigger }) => trigger);
    let invoker = null;
    let dismiss = null;

    function attribute(element, key, value) {
      const previous = element.getAttribute(key);
      changed.push(() => {
        if (previous === null) element.removeAttribute(key);
        else element.setAttribute(key, previous);
      });
      element.setAttribute(key, value);
    }

    function items(menu) {
      return Array.from(menu.querySelectorAll(topLevel))
        .filter((item) => !item.matches(':disabled,[aria-disabled="true"]') && !item.closest('[hidden],[inert]'));
    }

    function activateTop(item) {
      if (isMenubar && topButtons.includes(item)) {
        for (const button of topButtons) button.tabIndex = button === item ? 0 : -1;
      }
    }

    function close(record) {
      record.branch.open = false;
      record.trigger.setAttribute('aria-expanded', 'false');
      if (!isMenubar && record === tops[0]) {
        record.menu.removeAttribute('data-sk-context-positioned');
        record.menu.style.removeProperty('--sitekit-context-x');
        record.menu.style.removeProperty('--sitekit-context-y');
      }
      for (const child of branches) {
        if (child.branch !== record.branch && record.menu.contains(child.branch)) {
          child.branch.open = false;
          child.trigger.setAttribute('aria-expanded', 'false');
        }
      }
    }

    function closeAll(restoreFocus = false) {
      const activeTop = tops.find(({ branch }) => branch.open);
      for (const item of tops) close(item);
      dismiss?.abort();
      dismiss = null;
      if (restoreFocus) (isMenubar ? activeTop?.trigger : invoker || tops[0].trigger)?.focus();
      invoker = null;
    }

    function dismissOnOutside() {
      if (dismiss) return;
      dismiss = new AbortController();
      document.addEventListener('pointerdown', (event) => {
        if (!root.contains(event.target)) closeAll();
      }, { signal: dismiss.signal });
      window.addEventListener('resize', () => closeAll(root.contains(document.activeElement)), { signal: dismiss.signal });
    }

    function position(record, point) {
      const menu = record.menu;
      menu.setAttribute('data-sk-context-positioned', '');
      menu.style.setProperty('--sitekit-context-x', '0px');
      menu.style.setProperty('--sitekit-context-y', '0px');
      const bounds = menu.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const height = document.documentElement.clientHeight;
      const gutter = parseFloat(getComputedStyle(menu).fontSize) / 2;
      menu.style.setProperty('--sitekit-context-x', Math.max(gutter, Math.min(point.x, width - bounds.width - gutter)) + 'px');
      menu.style.setProperty('--sitekit-context-y', Math.max(gutter, Math.min(point.y, height - bounds.height - gutter)) + 'px');
    }

    function open(record, edge = 0, point) {
      if (record.trigger.matches('[aria-disabled="true"]')) return;
      const parent = record.branch.parentElement.closest(branchSelector);
      for (const sibling of branches) {
        if (sibling !== record && sibling.branch.parentElement.closest(branchSelector) === parent && sibling.branch.open) close(sibling);
      }
      record.branch.open = true;
      record.trigger.setAttribute('aria-expanded', 'true');
      activateTop(record.trigger);
      if (!isMenubar && record === tops[0]) {
        if (!invoker) invoker = record.trigger;
        const anchor = record.trigger.getBoundingClientRect();
        position(record, point || { x: anchor.left, y: anchor.bottom });
      }
      // A nested disclosure can increase the height after initial placement.
      if (!isMenubar && parent) {
        const { left, top } = tops[0].menu.getBoundingClientRect();
        position(tops[0], { x: left, y: top });
      }
      const candidates = items(record.menu);
      const item = edge < 0 ? candidates.at(-1) : candidates[0];
      if (edge) (item || record.trigger).focus();
      dismissOnOutside();
    }

    function moveTop(current, delta, openNext) {
      const options = topButtons.filter((button) => !button.matches('[aria-disabled="true"]'));
      const index = options.indexOf(current);
      const next = options[(index + delta + options.length) % options.length];
      if (!next) return;
      if (openNext) open(byTrigger.get(next), 1);
      else {
        activateTop(next);
        next.focus();
      }
    }

    function openContext(event) {
      event.preventDefault();
      const anchor = target.getBoundingClientRect();
      invoker = target;
      open(tops[0], 1, event.type === 'contextmenu' && (event.clientX || event.clientY)
        ? { x: event.clientX, y: event.clientY }
        : { x: anchor.left, y: anchor.bottom });
    }

    attribute(root, 'data-sk-menu-ready', '');
    if (isMenubar) attribute(bar, 'role', 'menubar');
    for (const { trigger, branch, menu } of branches) {
      const top = topButtons.includes(trigger);
      if (isMenubar || !top) attribute(trigger, 'role', 'menuitem');
      attribute(trigger, 'aria-haspopup', 'menu');
      attribute(trigger, 'aria-expanded', 'false');
      if (isMenubar || !top) attribute(trigger, 'tabindex', '-1');
      attribute(menu, 'role', 'menu');
      attribute(menu, 'aria-label', trigger.textContent.trim());
      for (const child of menu.querySelectorAll(':scope > li')) attribute(child, 'role', child.matches('[data-sk-menu-divider]') ? 'separator' : 'none');
      for (const item of menu.querySelectorAll(topLevel)) {
        if (byTrigger.has(item)) continue;
        attribute(item, 'role', 'menuitem');
        attribute(item, 'tabindex', '-1');
      }
      branch.open = false;
    }
    if (isMenubar) {
      for (const child of bar.querySelectorAll(':scope > li')) attribute(child, 'role', 'none');
      activateTop(topButtons.find((button) => !button.matches('[aria-disabled="true"]')));
    } else {
      target.addEventListener('contextmenu', openContext, { signal: controller.signal });
      target.addEventListener('keydown', (event) => {
        if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) openContext(event);
      }, { signal: controller.signal });
    }

    root.addEventListener('click', (event) => {
      const item = event.target.closest(itemSelector);
      if (!item || item.closest('[data-sk-menu]') !== root) return;
      if (item.matches('[aria-disabled="true"]')) {
        event.preventDefault();
        return;
      }
      const record = byTrigger.get(item);
      if (record) {
        event.preventDefault();
        if (record.branch.open && tops.includes(record)) closeAll(true);
        else if (record.branch.open) close(record);
        else open(record, 1);
      } else if (byMenu.has(item.closest('[role=menu]'))) {
        if (item.hasAttribute('data-sk-menu-action')) root.dispatchEvent(new CustomEvent('sk:menu-action', {
          bubbles: true,
          detail: { action: item.dataset.skMenuAction },
        }));
        closeAll(item.matches('button'));
      }
    }, { signal: controller.signal });

    root.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const item = event.target.closest(itemSelector);
      if (!item || item.closest('[data-sk-menu]') !== root) return;
      const record = byTrigger.get(item);
      const current = byMenu.get(item.closest('[role=menu]'));
      const top = topButtons.includes(item);
      const rtl = getComputedStyle(root).direction === 'rtl';
      const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
      const back = rtl ? 'ArrowRight' : 'ArrowLeft';
      const key = event.key;
      if (key === 'Tab') {
        const activeTop = tops.find(({ branch }) => branch.open);
        if (activeTop) (event.shiftKey && !isMenubar ? target : activeTop.trigger).focus();
        closeAll();
        return;
      }
      if (key === 'Escape' && current && !tops.includes(current)) {
        close(current);
        current.trigger.focus();
      } else if (key === 'Escape' && tops.some(({ branch }) => branch.open)) {
        closeAll(true);
      } else if (record && (key === 'Enter' || key === ' ' || (top && ['ArrowDown', 'ArrowUp'].includes(key)) || (!top && key === forward))) {
        open(record, key === 'ArrowUp' ? -1 : 1);
      } else if (isMenubar && top && [forward, back].includes(key)) {
        moveTop(item, key === forward ? 1 : -1, false);
      } else if (current && key === back && !tops.includes(current)) {
        close(current);
        current.trigger.focus();
      } else if (current && [forward, back].includes(key) && isMenubar) {
        const activeTop = tops.find(({ branch }) => branch.open);
        if (activeTop) moveTop(activeTop.trigger, key === forward ? 1 : -1, true);
      } else if (current && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
        const list = items(current.menu);
        const index = list.indexOf(item);
        const next = key === 'Home' ? 0 : key === 'End' ? list.length - 1
          : (index + (key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
        list[next]?.focus();
      } else {
        return;
      }
      event.preventDefault();
      if (key === 'Escape') event.stopPropagation();
    }, { signal: controller.signal });

    root.addEventListener('focusout', (event) => {
      // During pointer focus changes activeElement can still be the body.
      if (root.contains(event.relatedTarget)) return;
      queueMicrotask(() => {
        if (!controller.signal.aborted && !root.contains(document.activeElement)) closeAll();
      });
    }, { signal: controller.signal });

    const cleanup = () => {
      if (controller.signal.aborted) return;
      closeAll();
      controller.abort();
      changed.reverse().forEach((restore) => restore());
      for (const record of branches) record.branch.open = record.initial;
      instances.delete(root);
    };
    instances.set(root, cleanup);
    return cleanup;
  }

  modules['context-menu'] = initialize;
  modules.menubar = initialize;
})(window, document);

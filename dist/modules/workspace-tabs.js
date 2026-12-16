(function (window) {
  "use strict";

  const controllers = new WeakMap();
  const maximumDocuments = 100;
  const attrs = (element, names) => names.map(name => [name, element.getAttribute(name)]);

  function initialise(root, options = {}) {
    if (controllers.has(root)) return controllers.get(root);
    const strip = root.querySelector("[data-sk-workspace-tablist]");
    const panels = root.querySelector("[data-sk-workspace-panels]");
    const actions = root.querySelector("[data-sk-workspace-actions]");
    const status = root.querySelector("[data-sk-workspace-status]");
    const jump = actions?.querySelector("[data-sk-workspace-jump]");
    const pin = actions?.querySelector("[data-sk-workspace-pin]");
    const close = actions?.querySelector("[data-sk-workspace-close]");
    const previous = actions?.querySelector("[data-sk-workspace-previous]");
    const next = actions?.querySelector("[data-sk-workspace-next]");
    if (!strip || !panels || !status || !jump || !pin || !close || !previous || !next) {
      throw new TypeError("Workspace Tabs requires a tab strip, panels, status and workspace actions.");
    }

    const document = root.ownerDocument;
    const lifecycle = new AbortController();
    const listen = (target, type, handler) => target.addEventListener(type, handler, { signal: lifecycle.signal });
    const originals = new WeakMap();
    const roots = [root, strip, actions, jump, pin, close, previous, next];
    const originalJumpOptions = [...jump.childNodes];
    const originalStatus = status.textContent;
    const messages = {
      pinned: "Pinned",
      dirty: "Unsaved changes",
      pin: "Pin active document",
      empty: "No open documents.",
      closePrevented: "Document has unsaved changes or cannot be closed.",
      closed: name => "Closed " + name + ".",
      moved: name => "Moved " + name + ".",
      ...options.messages,
    };
    let active = typeof options.activeId === "string" ? options.activeId : null;
    let pairs = [];

    function remember(element, names) {
      if (!originals.has(element)) originals.set(element, attrs(element, names));
    }

    function restore(element) {
      for (const [name, value] of originals.get(element) ?? []) {
        if (value === null) element.removeAttribute(name);
        else element.setAttribute(name, value);
      }
      originals.delete(element);
    }

    remember(root, ["data-sk-workspace-enhanced"]);
    remember(strip, ["role", "aria-label"]);
    remember(actions, ["hidden"]);
    remember(jump, ["disabled"]);
    remember(pin, ["disabled", "aria-pressed", "aria-label"]);
    for (const button of [close, previous, next]) remember(button, ["disabled"]);

    function pairChanges(name, pair, cancelable = false) {
      return root.dispatchEvent(new CustomEvent("sk:workspace-" + name, {
        bubbles: true,
        cancelable,
        detail: { id: pair.panel.id, pinned: pair.pinned, dirty: pair.dirty },
      }));
    }

    function read() {
      const panelsById = new Map();
      for (const panel of panels.children) {
        if (panel.hasAttribute("data-sk-workspace-panel") && panel.id && !panelsById.has(panel.id)) {
          panelsById.set(panel.id, panel);
        }
      }
      const result = [];
      const used = new Set();
      for (const tab of strip.children) {
        if (!tab.matches("a[data-sk-workspace-tab][id]")) continue;
        const href = tab.getAttribute("href");
        if (!href?.startsWith("#")) continue;
        let id;
        try { id = decodeURIComponent(href.slice(1)); } catch { continue; }
        const panel = panelsById.get(id);
        if (!panel || used.has(panel)) continue;
        used.add(panel);
        const label = tab.querySelector("[data-sk-workspace-title]")?.textContent.trim() || tab.textContent.trim();
        const pinned = tab.hasAttribute("data-pinned");
        const dirty = tab.hasAttribute("data-dirty");
        result.push({ tab, panel, label, pinned, dirty });
        if (result.length === maximumDocuments) break;
      }
      return result;
    }

    function availableMove(index, direction) {
      const pair = pairs[index];
      const neighbor = pairs[index + direction];
      return pair && neighbor && pair.pinned === neighbor.pinned ? neighbor : null;
    }

    // Track native scrolling without moving the page when the chooser or the host changes tabs.
    const track = document.createElement("div");
    track.className = "sk-workspace-tabs__track";
    track.setAttribute("aria-hidden", "true");
    const thumb = document.createElement("span");
    track.append(thumb);
    strip.after(track);
    function showOverflow() {
      const total = strip.scrollWidth;
      track.hidden = total <= strip.clientWidth;
      if (track.hidden) return;
      thumb.style.inlineSize = (100 * strip.clientWidth / total) + "%";
      thumb.style.marginInlineStart = (100 * Math.min(Math.abs(strip.scrollLeft), total - strip.clientWidth) / total) + "%";
    }

    function revealActive() {
      const tab = selectedPair()?.tab;
      if (tab && strip.scrollWidth > strip.clientWidth) {
        const bounds = strip.getBoundingClientRect();
        const item = tab.getBoundingClientRect();
        const padding = parseFloat(window.getComputedStyle(strip).paddingInlineStart) || 0;
        const left = item.left - bounds.left - padding;
        const right = item.right - bounds.right + padding;
        if (left < 0 || right > 0) strip.scrollLeft += left < 0 ? left : right;
      }
      showOverflow();
    }

    function refresh() {
      const authored = read();
      const availableTabs = new Set(authored.map(pair => pair.tab));
      const availablePanels = new Set(authored.map(pair => pair.panel));
      for (const pair of pairs) {
        if (!availableTabs.has(pair.tab)) restore(pair.tab);
        if (!availablePanels.has(pair.panel)) restore(pair.panel);
      }
      pairs = [...authored].sort((left, right) => Number(right.pinned) - Number(left.pinned));
      if (pairs.some((pair, index) => pair.tab !== authored[index].tab)) {
        strip.append(...pairs.map(pair => pair.tab));
      }
      if (!pairs.some(pair => pair.panel.id === active)) active = pairs[0]?.panel.id ?? null;
      for (const pair of pairs) {
        const { tab, panel, pinned, dirty, label } = pair;
        remember(tab, ["role", "tabindex", "aria-selected", "aria-controls", "aria-label"]);
        remember(panel, ["role", "tabindex", "aria-labelledby", "hidden"]);
        const selected = panel.id === active;
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-controls", panel.id);
        tab.setAttribute("aria-selected", String(selected));
        tab.setAttribute("aria-label", [label, pinned && messages.pinned, dirty && messages.dirty].filter(Boolean).join(", "));
        tab.tabIndex = selected ? 0 : -1;
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", tab.id);
        if (!panel.hasAttribute("tabindex")) panel.tabIndex = 0;
        panel.hidden = !selected;
      }
      const index = pairs.findIndex(pair => pair.panel.id === active);
      const selected = pairs[index];
      jump.replaceChildren(...pairs.map(pair => {
        const item = document.createElement("option");
        item.value = pair.panel.id;
        item.textContent = pair.label;
        return item;
      }));
      if (selected) jump.value = active;
      jump.disabled = pairs.length < 2;
      pin.disabled = !selected;
      pin.setAttribute("aria-pressed", String(!!selected?.pinned));
      pin.setAttribute("aria-label", messages.pin);
      close.disabled = !selected || selected.pinned;
      previous.disabled = !availableMove(index, -1);
      next.disabled = !availableMove(index, 1);
      if (!selected) status.textContent = messages.empty;
      revealActive();
    }

    function activate(pair, focus) {
      if (!pair) return;
      const changed = active !== pair.panel.id;
      active = pair.panel.id;
      refresh();
      if (focus) {
        pair.tab.focus({ preventScroll: true });
        pair.tab.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
      if (changed) pairChanges("activate", pair);
    }

    function selectedPair() {
      return pairs.find(pair => pair.panel.id === active);
    }

    function closePair(pair) {
      if (!pair || pair.pinned || !pairChanges("before-close", pair, true) ||
          (pair.dirty && options.canClose?.({ id: pair.panel.id, dirty: true }) !== true)) {
        status.textContent = messages.closePrevented;
        return;
      }
      const index = pairs.indexOf(pair);
      const replacement = pairs[index + 1] ?? pairs[index - 1];
      const wasActive = active === pair.panel.id;
      pair.tab.remove();
      pair.panel.remove();
      if (wasActive) active = replacement?.panel.id ?? null;
      refresh();
      if (wasActive && replacement) {
        activate(replacement, true);
        pairChanges("activate", replacement);
      } else if (wasActive) {
        status.focus();
      }
      status.textContent = pairs.length ? messages.closed(pair.label) : messages.empty;
      pairChanges("close", pair);
    }

    function move(pair, direction) {
      if (!pair) return;
      const neighbor = availableMove(pairs.indexOf(pair), direction);
      if (!neighbor) return;
      if (direction < 0) neighbor.tab.before(pair.tab);
      else neighbor.tab.after(pair.tab);
      activate(pair, true);
      status.textContent = messages.moved(pair.label);
      pairChanges("reorder", pair);
    }

    listen(strip, "click", event => {
      const pair = pairs.find(candidate => candidate.tab === event.target.closest("[data-sk-workspace-tab]"));
      if (!pair || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      activate(pair, false);
    });
    listen(strip, "keydown", event => {
      const pair = pairs.find(candidate => candidate.tab === event.target);
      if (!pair || event.isComposing || event.ctrlKey || event.metaKey) return;
      const rtl = window.getComputedStyle(strip).direction === "rtl";
      const direction = event.key === "ArrowLeft" ? (rtl ? 1 : -1) :
        event.key === "ArrowRight" ? (rtl ? -1 : 1) : 0;
      if (event.altKey && event.shiftKey && direction) {
        event.preventDefault();
        move(pair, direction);
        return;
      }
      if (event.altKey || event.shiftKey) return;
      if (event.key === "Delete") {
        event.preventDefault();
        closePair(pair);
        return;
      }
      if (event.key === " ") {
        event.preventDefault();
        activate(pair, false);
        return;
      }
      if (!direction && !["Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const index = pairs.indexOf(pair);
      const target = direction ? pairs[(index + direction + pairs.length) % pairs.length] :
        (event.key === "Home" ? pairs[0] : pairs.at(-1));
      activate(target, true);
    });
    listen(jump, "change", () => activate(pairs.find(pair => pair.panel.id === jump.value), false));
    listen(pin, "click", () => {
      const pair = selectedPair();
      if (!pair) return;
      pair.tab.toggleAttribute("data-pinned", !pair.pinned);
      refresh();
      pairChanges("pin", selectedPair());
    });
    listen(close, "click", () => closePair(selectedPair()));
    listen(previous, "click", () => move(selectedPair(), -1));
    listen(next, "click", () => move(selectedPair(), 1));

    listen(strip, "scroll", showOverflow);
    const resize = new ResizeObserver(revealActive);
    resize.observe(strip);
    const observer = new MutationObserver(refresh);
    observer.observe(strip, { childList: true, subtree: true, characterData: true, attributes: true,
      attributeFilter: ["data-pinned", "data-dirty", "href", "id"] });
    observer.observe(panels, { childList: true });
    root.setAttribute("data-sk-workspace-enhanced", "");
    strip.setAttribute("role", "tablist");
    strip.setAttribute("aria-label", strip.dataset.label || "Open documents");
    actions.hidden = false;
    refresh();

    function dispose() {
      observer.disconnect();
      resize.disconnect();
      track.remove();
      lifecycle.abort();
      for (const pair of pairs) {
        restore(pair.tab);
        restore(pair.panel);
      }
      for (const element of roots) restore(element);
      jump.replaceChildren(...originalJumpOptions);
      status.textContent = originalStatus;
      controllers.delete(root);
    }
    controllers.set(root, dispose);
    return dispose;
  }

  window.SiteKitModules = window.SiteKitModules || {};
  window.SiteKitModules["workspace-tabs"] = initialise;
})(window);

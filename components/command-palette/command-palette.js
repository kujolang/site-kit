(function (window) {
  "use strict";

  const commandLimit = 200;
  const recentLimit = 5;
  const controllers = new WeakMap();
  const text = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";

  function command(source) {
    const id = text(source?.id, 128);
    const label = text(source?.label, 160);
    if (!/^[a-zA-Z0-9._:-]+$/.test(id) || !label) return null;
    return {
      id,
      label,
      category: text(source.category, 80),
      keywords: text(source.keywords, 300),
      shortcut: text(source.shortcut, 40),
      disabled: source.disabled === true,
      link: source.link,
    };
  }

  function initialise(root, options = {}) {
    if (controllers.has(root)) return controllers.get(root);
    const dialog = root.querySelector(":scope > dialog");
    const openButton = root.querySelector("[data-sk-palette-open]");
    const closeButton = dialog?.querySelector("[data-sk-palette-close]");
    const input = dialog?.querySelector("[data-sk-palette-input]");
    const list = dialog?.querySelector("[data-sk-palette-results]");
    const status = dialog?.querySelector("[data-sk-palette-status]");
    const fallback = root.querySelector("[data-sk-palette-fallback]");
    if (!dialog?.showModal || !openButton || !closeButton || !input || !list?.id || !status || !fallback) {
      throw new TypeError("Command palette requires a dialog, labeled launcher, search, results and static commands.");
    }

    const document = root.ownerDocument;
    const lifecycle = new AbortController();
    const listen = (target, type, handler) => target.addEventListener(type, handler, { signal: lifecycle.signal });
    const original = { openerHidden: openButton.hidden, fallbackHidden: fallback.hidden };
    const providers = (options.providers ?? []).slice(0, 5).filter(provider => typeof provider === "function");
    const launchKey = options.hotkey === null ? "" : text(options.hotkey, 1).toLowerCase() || "k";
    const shortcutTarget = options.shortcutTarget ?? root;
    const messages = {
      recent: "Recent commands",
      defaultCategory: "Commands",
      loading: "Searching additional commands…",
      empty: "No commands match.",
      unavailable: "Some command providers are unavailable.",
      count: count => count + (count === 1 ? " command" : " commands"),
      ...options.messages,
    };
    let recent = [...new Set((options.recent ?? []).slice(0, recentLimit))];
    let local = [];
    let external = [];
    let results = [];
    let resultNodes = [];
    let active = -1;
    let opener;
    let request;
    let debounce;
    let focusRestored = true;
    let loading = false;
    let failed = false;

    function readLocal() {
      return [...fallback.querySelectorAll("a[data-sk-command-id]")].slice(0, commandLimit).map(link => {
        let protocol;
        try { protocol = new URL(link.href, document.baseURI).protocol; } catch { return null; }
        return command({
          id: link.dataset.skCommandId,
          label: link.textContent,
          category: link.closest("[data-sk-command-category]")?.dataset.skCommandCategory,
          keywords: link.dataset.skCommandKeywords,
          shortcut: link.dataset.skCommandShortcut,
          disabled: link.getAttribute("aria-disabled") === "true" || !["http:", "https:", "file:"].includes(protocol),
          link,
        });
      }).filter(Boolean);
    }

    function focusResult(index) {
      active = index;
      resultNodes.forEach((node, position) => node.setAttribute("aria-selected", String(position === index)));
      if (index < 0) {
        input.removeAttribute("aria-activedescendant");
        return;
      }
      const selected = resultNodes[index];
      input.setAttribute("aria-activedescendant", selected.id);
      selected.scrollIntoView({ block: "nearest", inline: "nearest" });
    }

    function render() {
      const previous = results[active]?.id;
      const all = new Map();
      for (const item of [...local, ...external]) {
        if (!all.has(item.id)) all.set(item.id, item);
        if (all.size >= commandLimit) break;
      }
      const terms = text(input.value, 160).toLocaleLowerCase().split(/\s+/).filter(Boolean);
      const groups = new Map();
      for (const item of all.values()) {
        const search = [item.label, item.category, item.keywords, item.shortcut].join(" ").toLocaleLowerCase();
        if (!terms.every(term => search.includes(term))) continue;
        const category = item.category || messages.defaultCategory;
        if (!groups.has(category)) groups.set(category, []);
        groups.get(category).push(item);
      }
      if (!terms.length) {
        const recentItems = recent.map(id => all.get(id)).filter(item => item && !item.disabled);
        if (recentItems.length) groups.set(Symbol(messages.recent), recentItems);
      }
      const ordered = [...groups].sort(([left], [right]) => Number(typeof right === "symbol") - Number(typeof left === "symbol"));
      const used = new Set();
      results = [];
      resultNodes = [];
      const fragment = document.createDocumentFragment();
      for (const [category, items] of ordered) {
        const group = document.createElement("li");
        group.setAttribute("role", "group");
        const name = typeof category === "symbol" ? category.description : category;
        group.setAttribute("aria-label", name);
        const heading = document.createElement("span");
        heading.className = "sk-command-palette__group";
        heading.setAttribute("aria-hidden", "true");
        heading.textContent = name;
        const optionsList = document.createElement("ul");
        optionsList.setAttribute("role", "presentation");
        for (const item of items) {
          if (used.has(item.id)) continue;
          used.add(item.id);
          const node = document.createElement("li");
          node.setAttribute("role", "option");
          node.id = list.id + "-command-" + results.length;
          node.dataset.skPaletteResult = String(results.length);
          const label = document.createElement("span");
          label.textContent = item.label;
          node.append(label);
          if (item.shortcut) {
            const shortcut = document.createElement("kbd");
            shortcut.className = "sk-kbd";
            shortcut.textContent = item.shortcut;
            node.append(shortcut);
          }
          if (item.disabled) node.setAttribute("aria-disabled", "true");
          optionsList.append(node);
          results.push(item);
          resultNodes.push(node);
        }
        if (optionsList.childElementCount) {
          group.append(heading, optionsList);
          fragment.append(group);
        }
      }
      list.replaceChildren(fragment);
      const previousIndex = results.findIndex(item => item.id === previous && !item.disabled);
      focusResult(previousIndex < 0 ? results.findIndex(item => !item.disabled) : previousIndex);
      list.setAttribute("aria-busy", String(loading));
      const summary = results.length ? messages.count(results.length) : messages.empty;
      status.textContent = loading ? messages.loading : [summary, failed && messages.unavailable].filter(Boolean).join(" ");
    }

    function cancelRequest() {
      window.clearTimeout(debounce);
      request?.abort();
      request = undefined;
    }

    function search() {
      cancelRequest();
      failed = false;
      external = [];
      loading = providers.length > 0;
      render();
      if (!loading) return;
      const controller = new AbortController();
      request = controller;
      const query = text(input.value, 160);
      debounce = window.setTimeout(async () => {
        const responses = await Promise.allSettled(providers.map(provider =>
          Promise.resolve().then(() => provider(query, { signal: controller.signal }))));
        if (request !== controller || controller.signal.aborted) return;
        external = responses.flatMap(response => response.status === "fulfilled" && Array.isArray(response.value)
          ? response.value.slice(0, commandLimit).map(source => command({
            id: source?.id, label: source?.label, category: source?.category,
            keywords: source?.keywords, shortcut: source?.shortcut, disabled: source?.disabled,
          })).filter(Boolean) : []);
        failed = responses.some(response => response.status === "rejected" || !Array.isArray(response.value));
        loading = false;
        render();
      }, 120);
    }

    function open(trigger) {
      if (dialog.open || !root.isConnected) return;
      opener = trigger instanceof window.HTMLElement ? trigger : openButton;
      focusRestored = false;
      local = readLocal();
      input.value = "";
      dialog.showModal();
      input.focus();
      search();
    }

    function afterClose() {
      if (dialog.open) return;
      cancelRequest();
      openButton.setAttribute("aria-expanded", "false");
      if (focusRestored) return;
      focusRestored = true;
      (opener?.isConnected ? opener : openButton).focus();
    }

    function choose(index) {
      const selected = results[index];
      if (!selected || selected.disabled) return;
      const detail = { id: selected.id, label: selected.label, query: text(input.value, 160) };
      const proceed = root.dispatchEvent(new CustomEvent("sk:command", { bubbles: true, cancelable: true, detail }));
      if (!proceed) return;
      recent = [selected.id, ...recent.filter(id => id !== selected.id)].slice(0, recentLimit);
      dialog.close();
      afterClose();
      selected.link?.click();
    }

    listen(openButton, "click", () => {
      open(openButton);
      if (dialog.open) openButton.setAttribute("aria-expanded", "true");
    });
    listen(closeButton, "click", () => {
      dialog.close();
      afterClose();
    });
    listen(dialog, "close", afterClose);
    listen(input, "input", search);
    listen(input, "keydown", event => {
      if (event.isComposing) return;
      if (event.key === "Enter" && active >= 0) {
        event.preventDefault();
        choose(active);
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      const available = results.map((item, index) => item.disabled ? -1 : index).filter(index => index >= 0);
      if (!available.length) return;
      const current = available.indexOf(active);
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const next = current < 0 && direction < 0 ? available.length - 1 :
        (current + direction + available.length) % available.length;
      focusResult(available[next]);
    });
    listen(list, "mousedown", event => {
      if (event.target.closest("[data-sk-palette-result]")) event.preventDefault();
    });
    listen(list, "click", event => {
      const result = event.target.closest("[data-sk-palette-result]");
      if (result) choose(Number(result.dataset.skPaletteResult));
    });
    if (launchKey) listen(shortcutTarget, "keydown", event => {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey ||
          !(event.ctrlKey || event.metaKey) || event.key?.toLowerCase() !== launchKey) return;
      event.preventDefault();
      open(document.activeElement);
      if (dialog.open) openButton.setAttribute("aria-expanded", "true");
    });

    openButton.hidden = false;
    fallback.hidden = true;
    openButton.setAttribute("aria-expanded", "false");
    function dispose() {
      lifecycle.abort();
      cancelRequest();
      if (dialog.open) {
        dialog.close();
        afterClose();
      }
      input.removeAttribute("aria-activedescendant");
      list.removeAttribute("aria-busy");
      list.replaceChildren();
      status.textContent = "";
      openButton.removeAttribute("aria-expanded");
      openButton.hidden = original.openerHidden;
      fallback.hidden = original.fallbackHidden;
      controllers.delete(root);
    }
    controllers.set(root, dispose);
    return dispose;
  }

  window.SiteKitModules = window.SiteKitModules || {};
  window.SiteKitModules["command-palette"] = initialise;
})(window);

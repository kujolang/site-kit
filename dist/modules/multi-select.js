(function (window) {
  "use strict";

  const controllers = new WeakMap();

  function initialise(root, options = {}) {
    if (controllers.has(root)) return controllers.get(root);
    const fallback = root.querySelector("[data-sk-multi-fallback]");
    const source = fallback?.querySelector("select[multiple][name]");
    const editor = root.querySelector("[data-sk-multi-editor]");
    const query = editor?.querySelector("[data-sk-multi-query]");
    const list = editor?.querySelector("[data-sk-multi-options]");
    const selection = editor?.querySelector("[data-sk-multi-selection]");
    const selectAll = editor?.querySelector("[data-sk-multi-select-all]");
    const clear = editor?.querySelector("[data-sk-multi-clear]");
    const status = editor?.querySelector("[data-sk-multi-status]");
    if (!source || !query || !list || !selection || !selectAll || !clear || !status) {
      throw new TypeError("Multi Select requires a named native multiple select, search, selection and action controls.");
    }
    if (source.options.length > 200 || source.matches(":disabled")) return () => {};

    const document = root.ownerDocument;
    const lifecycle = new AbortController();
    const listen = (target, type, callback) =>
      target.addEventListener(type, callback, { signal: lifecycle.signal });
    const configuredLimit = Number(options.maximum ?? root.dataset.maxSelections);
    const maximum = Number.isInteger(configuredLimit) && configuredLimit > 0
      ? Math.min(configuredLimit, 200) : 200;
    const messages = {
      empty: "No options match.",
      limit: "The selection limit has been reached.",
      remove: label => "Remove " + label,
      unavailable: "Unavailable",
      summary: (count, visible) => count + " selected. " + visible + (visible === 1 ? " option" : " options") + " shown.",
      ...options.messages,
    };
    const original = {
      fallbackHidden: fallback.hidden,
      editorHidden: editor.hidden,
      status: status.textContent,
    };
    let resetTimer;
    let entries = [];
    let fieldsets = [];

    function unavailable(option) {
      return option.disabled || (option.parentElement?.tagName === "OPTGROUP" && option.parentElement.disabled);
    }

    function buildList() {
      const groupNodes = new Map();
      fieldsets = [];
      entries = [...source.options].map((option, index) => {
        const group = option.parentElement?.tagName === "OPTGROUP" ? option.parentElement : null;
        const control = document.createElement("input");
        control.type = "checkbox";
        control.className = "sk-checkbox__input";
        control.dataset.skMultiOption = String(index);
        const row = document.createElement("label");
        row.className = "sk-multi-select__option";
        const name = document.createElement("span");
        name.textContent = option.label;
        row.append(control, name);
        if (group) {
          if (!groupNodes.has(group)) {
            const fieldset = document.createElement("fieldset");
            const legend = document.createElement("legend");
            legend.textContent = group.label;
            fieldset.append(legend);
            groupNodes.set(group, fieldset);
            fieldsets.push(fieldset);
          }
          return { option, row, control, group: groupNodes.get(group) };
        }
        return { option, row, control, group: null };
      });
      const fragment = document.createDocumentFragment();
      for (const { row, group } of entries) {
        if (!group) fragment.append(row);
        else {
          if (!group.parentNode) fragment.append(group);
          group.append(row);
        }
      }
      list.replaceChildren(fragment);
    }

    function announcement(count, visible) {
      const feedback = [messages.summary(count, visible)];
      if (!visible) feedback.push(messages.empty);
      if (count >= maximum) feedback.push(messages.limit);
      status.textContent = feedback.join(" ");
    }

    function render() {
      const terms = query.value.trim().slice(0, 160).toLocaleLowerCase().split(/\s+/).filter(Boolean);
      const selectedCount = source.selectedOptions.length;
      const locked = source.matches(":disabled");
      let count = 0;
      let canSelect = false;
      for (const entry of entries) {
        const { option, row, control } = entry;
        const text = [option.label, option.parentElement?.label, option.dataset.keywords].filter(Boolean).join(" ").toLocaleLowerCase();
        row.hidden = !terms.every(term => text.includes(term));
        control.checked = option.selected;
        control.disabled = locked || unavailable(option) || (!option.selected && selectedCount >= maximum);
        if (!row.hidden) count++;
        if (!row.hidden && !option.selected && !control.disabled) canSelect = true;
      }
      for (const group of fieldsets) {
        group.hidden = ![...group.children].some(child => child.tagName === "LABEL" && !child.hidden);
      }

      const selectedItems = entries.flatMap(({ option }, index) => {
        if (!option.selected) return [];
        const item = document.createElement("li");
        const label = document.createElement("span");
        label.textContent = option.label;
        item.append(label);
        if (unavailable(option)) {
          const note = document.createElement("span");
          note.textContent = " (" + messages.unavailable + ")";
          item.append(note);
        } else {
          const remove = document.createElement("button");
          remove.type = "button";
          remove.className = "sk-button";
          remove.dataset.variant = "secondary";
          remove.dataset.skMultiRemove = String(index);
          remove.setAttribute("aria-label", messages.remove(option.label));
          remove.textContent = "Remove";
          remove.disabled = locked;
          item.append(remove);
        }
        return [item];
      });
      selection.replaceChildren(...selectedItems);
      selectAll.disabled = !canSelect;
      clear.disabled = locked || !entries.some(({ option }) => option.selected && !unavailable(option));
      query.disabled = locked;
      announcement(selectedCount, count);
    }

    function notify(reason) {
      source.dispatchEvent(new Event("input", { bubbles: true }));
      source.dispatchEvent(new Event("change", { bubbles: true }));
      root.dispatchEvent(new CustomEvent("sk:multi-select-change", {
        bubbles: true,
        detail: { values: [...source.selectedOptions].map(option => option.value), reason },
      }));
    }

    listen(query, "input", render);
    listen(source, "change", render);
    listen(source, "invalid", event => {
      event.preventDefault();
      query.focus();
      status.textContent = source.validationMessage;
    });
    listen(list, "change", event => {
      const control = event.target.closest("input[data-sk-multi-option]");
      const entry = control && entries[Number(control.dataset.skMultiOption)];
      if (!entry || control.disabled || source.matches(":disabled")) return;
      if (control.checked && !entry.option.selected && source.selectedOptions.length >= maximum) {
        render();
        return;
      }
      entry.option.selected = control.checked;
      notify("toggle");
    });
    listen(selection, "click", event => {
      const control = event.target.closest("button[data-sk-multi-remove]");
      const entry = control && entries[Number(control.dataset.skMultiRemove)];
      if (!entry || control.disabled || unavailable(entry.option) || source.matches(":disabled")) return;
      entry.option.selected = false;
      notify("remove");
      query.focus();
    });
    listen(selectAll, "click", () => {
      if (source.matches(":disabled")) return;
      let remaining = maximum - source.selectedOptions.length;
      for (const { option, row } of entries) {
        if (remaining <= 0) break;
        if (row.hidden || option.selected || unavailable(option)) continue;
        option.selected = true;
        remaining--;
      }
      notify("select-visible");
      if (selectAll.disabled) query.focus();
    });
    listen(clear, "click", () => {
      if (source.matches(":disabled")) return;
      for (const { option } of entries) if (!unavailable(option)) option.selected = false;
      notify("clear");
      query.focus();
    });
    if (source.form) listen(source.form, "reset", event => {
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        if (event.defaultPrevented) return;
        query.value = "";
        render();
        notify("reset");
      }, 0);
    });

    const observer = new MutationObserver(() => {
      if (source.options.length > 200) { dispose(); return; }
      buildList();
      render();
    });
    observer.observe(source, { subtree: true, childList: true, characterData: true, attributes: true,
      attributeFilter: ["disabled", "label", "value", "selected", "data-keywords"] });
    fallback.hidden = true;
    editor.hidden = false;
    buildList();
    render();

    function dispose() {
      lifecycle.abort();
      observer.disconnect();
      window.clearTimeout(resetTimer);
      fallback.hidden = original.fallbackHidden;
      editor.hidden = original.editorHidden;
      query.value = "";
      query.disabled = false;
      status.textContent = original.status;
      list.replaceChildren();
      selection.replaceChildren();
      controllers.delete(root);
    }
    controllers.set(root, dispose);
    return dispose;
  }

  window.SiteKitModules = window.SiteKitModules || {};
  window.SiteKitModules["multi-select"] = initialise;
})(window);

(function (window) {
  "use strict";

  const controllers = new WeakMap();

  function initialise(root, options = {}) {
    if (controllers.has(root)) return controllers.get(root);
    const fallback = root.querySelector("[data-sk-tag-fallback]");
    const source = fallback?.querySelector("textarea[name]");
    const editor = root.querySelector("[data-sk-tag-editor]");
    const entry = editor?.querySelector("[data-sk-tag-entry]");
    const add = editor?.querySelector("[data-sk-tag-add]");
    const list = editor?.querySelector("[data-sk-tag-list]");
    const fields = root.querySelector("[data-sk-tag-fields]");
    const status = editor?.querySelector("[data-sk-tag-status]");
    const suggestions = editor?.querySelector("datalist");
    if (!source || !entry || !add || !list || !fields || !status) {
      throw new TypeError("Tag Input requires a named textarea, editor, tag list and serialization target.");
    }
    if (source.disabled || source.readOnly) return () => {};

    const document = root.ownerDocument;
    const lifecycle = new AbortController();
    const listen = (target, type, callback) =>
      target.addEventListener(type, callback, { signal: lifecycle.signal });
    const configuredLimit = Number(options.maximum ?? root.dataset.maxTags);
    const maximum = Number.isInteger(configuredLimit) && configuredLimit > 0
      ? Math.min(configuredLimit, 100) : 20;
    const maximumLength = entry.maxLength > 0 ? Math.min(entry.maxLength, 160) : 80;
    const normalize = value => value.trim().normalize("NFC");
    const compare = value => options.caseSensitive ? value : value.toLocaleLowerCase();
    const messages = {
      duplicate: "That tag already exists.",
      empty: "Enter a tag.",
      missing: "Add at least one tag.",
      limit: "The tag limit has been reached.",
      length: "That tag is too long.",
      validation: "That tag is unavailable.",
      edit: value => "Edit " + value,
      remove: value => "Remove " + value,
      earlier: value => "Move " + value + " earlier",
      later: value => "Move " + value + " later",
      count: count => count + (count === 1 ? " tag" : " tags"),
      ...options.messages,
    };
    const original = {
      fallbackHidden: fallback.hidden,
      editorHidden: editor.hidden,
      status: status.textContent,
      addLabel: add.textContent,
      suggestions: suggestions ? [...suggestions.childNodes] : [],
    };
    if (source.defaultValue.length > 20000 || source.value.length > 20000) return () => {};
    const initial = source.defaultValue.split(/\r?\n/).map(normalize).filter(Boolean);
    let tags = source.value.split(/\r?\n/).map(normalize).filter(Boolean);
    if (initial.length > 100 || tags.length > 100) return () => {};
    let editing = -1;
    let resetTimer;

    function button(action, label, index, disabled = false) {
      const control = document.createElement("button");
      control.type = "button";
      control.className = "sk-button";
      control.dataset.variant = "secondary";
      control.dataset.skTagAction = action;
      control.dataset.index = String(index);
      control.setAttribute("aria-label", label);
      control.textContent = { edit: "Edit", remove: "Remove", earlier: "Earlier", later: "Later" }[action];
      control.disabled = disabled;
      return control;
    }

    function validity() {
      const message = tags.length > maximum ? messages.limit :
        source.required && !tags.length && !entry.value.trim() ? messages.missing : "";
      entry.setCustomValidity(message);
      if (message) entry.setAttribute("aria-invalid", "true");
      else entry.removeAttribute("aria-invalid");
    }

    function render() {
      const itemNodes = tags.map((tag, index) => {
        const item = document.createElement("li");
        const label = document.createElement("span");
        label.textContent = tag;
        item.append(label, button("edit", messages.edit(tag), index), button("remove", messages.remove(tag), index));
        if (options.reorder) {
          item.append(button("earlier", messages.earlier(tag), index, index === 0),
            button("later", messages.later(tag), index, index === tags.length - 1));
        }
        return item;
      });
      list.replaceChildren(...itemNodes);
      const hiddenFields = tags.map(tag => {
        const field = document.createElement("input");
        field.type = "hidden";
        field.name = source.name;
        field.value = tag;
        if (source.hasAttribute("form")) field.setAttribute("form", source.getAttribute("form"));
        return field;
      });
      fields.replaceChildren(...hiddenFields);
      source.value = tags.join("\n");
      validity();
      status.textContent = messages.count(tags.length);
    }

    function notify(reason) {
      root.dispatchEvent(new CustomEvent("sk:tag-change", {
        bubbles: true,
        detail: { tags: [...tags], reason },
      }));
    }

    function exitEdit() {
      editing = -1;
      entry.value = "";
      add.textContent = original.addLabel;
    }

    function commit() {
      const tag = normalize(entry.value);
      const basicError = !tag ? messages.empty :
        tag.length > maximumLength ? messages.length :
        tags.some((existing, index) => index !== editing && compare(existing) === compare(tag)) ? messages.duplicate :
        editing < 0 && tags.length >= maximum ? messages.limit : "";
      const validation = !basicError && options.validate ? options.validate(tag) : undefined;
      const error = basicError || (typeof validation === "string" && validation ? validation :
        validation === false ? messages.validation : "");
      if (error) {
        entry.setAttribute("aria-invalid", "true");
        status.textContent = error;
        entry.focus();
        return false;
      }

      const reason = editing < 0 ? "add" : "edit";
      if (editing < 0) tags.push(tag);
      else tags[editing] = tag;
      exitEdit();
      render();
      notify(reason);
      entry.focus();
      return true;
    }

    listen(add, "click", commit);
    listen(entry, "input", validity);
    listen(entry, "keydown", event => {
      if (event.isComposing) return;
      if (event.key === "Enter") {
        event.preventDefault();
        commit();
      } else if (event.key === "Escape" && editing >= 0) {
        event.preventDefault();
        exitEdit();
        validity();
        status.textContent = messages.count(tags.length);
      }
    });
    listen(list, "click", event => {
      const control = event.target.closest("button[data-sk-tag-action]");
      if (!control || control.disabled) return;
      const index = Number(control.dataset.index);
      if (!Number.isInteger(index) || index < 0 || index >= tags.length) return;
      const { skTagAction: action } = control.dataset;
      if (action === "edit") {
        editing = index;
        entry.value = tags[index];
        add.textContent = options.saveLabel || "Save tag";
        entry.focus();
        entry.select();
        return;
      }
      exitEdit();
      if (action === "remove") {
        tags.splice(index, 1);
        render();
        notify("remove");
        entry.focus();
        return;
      }
      if (!options.reorder || !["earlier", "later"].includes(action)) return;
      const next = index + (action === "earlier" ? -1 : 1);
      if (next < 0 || next >= tags.length) return;
      [tags[index], tags[next]] = [tags[next], tags[index]];
      render();
      notify("move");
      const updated = list.querySelector(`[data-sk-tag-action="${action}"][data-index="${next}"]`);
      if (updated.disabled) list.querySelector(`[data-sk-tag-action="edit"][data-index="${next}"]`).focus();
      else updated.focus();
    });

    const form = source.form;
    if (form) {
      listen(form, "submit", event => {
        if ((entry.value.trim() || editing >= 0) && !commit()) event.preventDefault();
      });
      listen(form, "reset", event => {
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          if (event.defaultPrevented) return;
          tags = [...initial];
          exitEdit();
          render();
          notify("reset");
        }, 0);
      });
    }
    if (suggestions && Array.isArray(options.suggestions)) {
      for (const suggestion of options.suggestions.slice(0, 150)) {
        if (typeof suggestion !== "string") continue;
        const value = normalize(suggestion).slice(0, maximumLength);
        if (!value) continue;
        const option = document.createElement("option");
        option.value = value;
        suggestions.append(option);
      }
    }

    source.disabled = true;
    fallback.hidden = true;
    editor.hidden = false;
    render();

    function dispose() {
      lifecycle.abort();
      window.clearTimeout(resetTimer);
      fallback.hidden = original.fallbackHidden;
      source.disabled = false;
      editor.hidden = original.editorHidden;
      entry.setCustomValidity("");
      entry.removeAttribute("aria-invalid");
      exitEdit();
      status.textContent = original.status;
      fields.replaceChildren();
      list.replaceChildren();
      suggestions?.replaceChildren(...original.suggestions);
      controllers.delete(root);
    }
    controllers.set(root, dispose);
    return dispose;
  }

  window.SiteKitModules = window.SiteKitModules || {};
  window.SiteKitModules["tag-input"] = initialise;
})(window);

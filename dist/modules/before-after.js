(function (window) {
  "use strict";

  const controllers = new WeakMap();

  function initialise(root, options = {}) {
    if (controllers.has(root)) return controllers.get(root);
    const surface = root.querySelector("[data-sk-comparison-surface]");
    const controls = root.querySelector("[data-sk-comparison-controls]");
    const input = controls?.querySelector("input[type=range]");
    const output = controls?.querySelector("output");
    if (!surface || !input || !output) throw new TypeError("Before and After requires a visual surface and native range control.");
    const original = { hidden: controls.hidden, text: output.textContent, position: root.style.getPropertyValue("--sitekit-comparison-position") };
    const lifecycle = new AbortController();
    const listen = (target, type, handler) => target.addEventListener(type, handler, { signal: lifecycle.signal });
    let pointerId = null;

    function sync(notify = false) {
      const value = Math.min(100, Math.max(0, Number(input.value)));
      root.style.setProperty("--sitekit-comparison-position", value + "%");
      output.textContent = options.formatValue ? options.formatValue(value) : value + "% after";
      if (notify) root.dispatchEvent(new CustomEvent("sk:comparison-change", { bubbles: true, detail: { value } }));
    }

    function setPointer(event) {
      const bounds = surface.getBoundingClientRect();
      const vertical = root.dataset.orientation === "vertical";
      const rtl = !vertical && window.getComputedStyle(surface).direction === "rtl";
      if (!bounds.width || !bounds.height) return;
      let ratio = vertical ? (event.clientY - bounds.top) / bounds.height : (event.clientX - bounds.left) / bounds.width;
      if (rtl) ratio = 1 - ratio;
      const previous = input.value;
      input.value = String(Math.round(Math.max(0, Math.min(1, ratio)) * 100));
      if (input.value !== previous) input.dispatchEvent(new Event("input", { bubbles: true }));
    }

    listen(input, "input", () => sync(true));
    listen(surface, "pointerdown", event => {
      if (input.disabled || event.button !== 0 || !event.isPrimary || pointerId !== null) return;
      pointerId = event.pointerId;
      surface.setPointerCapture(pointerId);
      input.focus({ preventScroll: true });
      setPointer(event);
    });
    listen(surface, "pointermove", event => {
      if (pointerId === event.pointerId) setPointer(event);
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) listen(surface, type, event => {
      if (event.pointerId === pointerId) pointerId = null;
    });

    root.setAttribute("data-sk-comparison-enhanced", "");
    controls.hidden = false;
    sync();

    function dispose() {
      lifecycle.abort();
      if (pointerId !== null && surface.hasPointerCapture(pointerId)) surface.releasePointerCapture(pointerId);
      root.removeAttribute("data-sk-comparison-enhanced");
      controls.hidden = original.hidden;
      output.textContent = original.text;
      if (original.position) root.style.setProperty("--sitekit-comparison-position", original.position);
      else root.style.removeProperty("--sitekit-comparison-position");
      controllers.delete(root);
    }
    controllers.set(root, dispose);
    return dispose;
  }

  window.SiteKitModules = window.SiteKitModules || {};
  window.SiteKitModules["before-after"] = initialise;
})(window);

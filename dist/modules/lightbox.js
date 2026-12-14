(function (window) {
  "use strict";

  const controllers = new WeakMap();

  function assetUrl(value, type, document) {
    if (!value) return null;
    try {
      const url = new URL(value, document.baseURI);
      return ["http:", "https:", "file:", "blob:"].includes(url.protocol) ||
        (url.protocol === "data:" && url.href.toLowerCase().startsWith("data:" + type + "/"))
        ? url.href : null;
    } catch {
      return null;
    }
  }

  function initialise(root, options = {}) {
    if (controllers.has(root)) return controllers.get(root);
    const dialog = root.querySelector(":scope > dialog[data-sk-lightbox-dialog]");
    const viewport = dialog?.querySelector("[data-sk-lightbox-viewport]");
    const media = dialog?.querySelector("[data-sk-lightbox-media]");
    const caption = dialog?.querySelector("[data-sk-lightbox-caption]");
    const status = dialog?.querySelector("[data-sk-lightbox-status]");
    const close = dialog?.querySelector("[data-sk-lightbox-close]");
    const previous = dialog?.querySelector("[data-sk-lightbox-previous]");
    const next = dialog?.querySelector("[data-sk-lightbox-next]");
    const zoom = dialog?.querySelector("[data-sk-lightbox-zoom]");
    if (!dialog?.showModal || !viewport || !media || !caption || !status || !close || !previous || !next || !zoom) {
      throw new TypeError("Lightbox requires a labeled dialog, media, caption and navigation buttons.");
    }

    const document = root.ownerDocument;
    const filter = root.querySelector("[data-sk-gallery-filter]");
    const lifecycle = new AbortController();
    const listen = (target, type, handler) =>
      target.addEventListener(type, handler, { signal: lifecycle.signal });
    const initialFilterHidden = filter?.parentElement.hidden;
    const originalVisibility = new WeakMap();
    let opener;
    let items = [];
    let active = 0;
    let restored = true;

    function read(link) {
      const figure = link.closest("figure");
      const image = link.querySelector("img");
      const video = figure?.querySelector("video");
      const type = link.dataset.mediaType === "video" ? "video" : "image";
      const href = assetUrl(link.dataset.mediaSrc ||
        (type === "video" ? video?.currentSrc || video?.getAttribute("src") || video?.querySelector("source")?.src :
          image?.currentSrc || image?.src), type, document);
      if (!href) return null;
      return {
        type,
        href,
        video,
        alt: link.dataset.mediaAlt ?? image?.alt ?? "",
        label: link.dataset.mediaLabel || video?.getAttribute("aria-label"),
        caption: figure?.querySelector("figcaption")?.textContent.trim() ?? "",
      };
    }

    function resetMedia() {
      const video = media.querySelector("video");
      if (video) video.pause();
      media.replaceChildren();
      viewport.removeAttribute("data-zoomed");
      zoom.setAttribute("aria-pressed", "false");
    }

    function display(index) {
      const item = items[index];
      if (!item) return;
      active = index;
      resetMedia();
      const node = document.createElement(item.type === "video" ? "video" : "img");
      if (item.type === "video") {
        node.controls = true;
        node.playsInline = true;
        node.preload = "metadata";
        if (item.label) node.setAttribute("aria-label", item.label);
        for (const track of [...(item.video?.querySelectorAll("track") ?? [])].slice(0, 8)) {
          try {
            const uri = new URL(track.src, document.baseURI);
            if (!["http:", "https:", "file:"].includes(uri.protocol) &&
                !uri.href.startsWith("data:text/vtt")) continue;
            const copy = document.createElement("track");
            copy.kind = track.kind;
            copy.label = track.label;
            copy.srclang = track.srclang;
            copy.src = uri.href;
            copy.default = track.default;
            node.append(copy);
          } catch {}
        }
      } else node.alt = item.alt;
      node.src = item.href;
      media.append(node);
      caption.textContent = item.caption;
      caption.hidden = !item.caption;
      zoom.hidden = item.type !== "image" || options.zoom === false;
      const single = items.length === 1;
      previous.disabled = single;
      next.disabled = single;
      status.textContent = options.count ? options.count(index + 1, items.length) : (index + 1) + " of " + items.length;
    }

    function move(direction) {
      if (items.length > 1) display((active + direction + items.length) % items.length);
    }

    function afterClose() {
      if (dialog.open || restored) return;
      restored = true;
      resetMedia();
      opener?.focus();
    }

    listen(root, "click", event => {
      const trigger = event.target.closest("a[data-sk-lightbox-item]");
      if (!trigger || trigger.closest(".sk-lightbox, .sk-media-gallery") !== root ||
          event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const entries = [...root.querySelectorAll("a[data-sk-lightbox-item]")].filter(link =>
        link.closest(".sk-lightbox, .sk-media-gallery") === root && !link.closest("[hidden]")).slice(0, 80);
      const available = entries.flatMap(link => {
        const item = read(link);
        return item ? [{ ...item, link }] : [];
      });
      const index = available.findIndex(item => item.link === trigger);
      if (index < 0) return;
      event.preventDefault();
      items = available;
      opener = trigger;
      restored = false;
      display(index);
      dialog.showModal();
      close.focus();
    });
    listen(dialog, "close", afterClose);
    listen(close, "click", () => dialog.close());
    listen(previous, "click", () => move(-1));
    listen(next, "click", () => move(1));
    listen(zoom, "click", () => {
      const enlarged = viewport.toggleAttribute("data-zoomed");
      zoom.setAttribute("aria-pressed", String(enlarged));
      if (enlarged) viewport.focus();
    });
    listen(dialog, "keydown", event => {
      if (event.target === viewport || event.target.closest("video") ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const rtl = window.getComputedStyle(dialog).direction === "rtl";
      move((event.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1));
    });

    function filterGallery() {
      for (const item of root.querySelectorAll("[data-sk-gallery-kind]")) {
        if (!originalVisibility.has(item)) originalVisibility.set(item, item.hidden);
        item.hidden = originalVisibility.get(item) || (filter.value !== "all" && item.dataset.skGalleryKind !== filter.value);
      }
      const feedback = root.querySelector("[data-sk-gallery-status]");
      if (feedback) {
        const visible = [...root.querySelectorAll("[data-sk-gallery-kind]")].filter(item => !item.hidden).length;
        feedback.textContent = options.filterCount ? options.filterCount(visible) : visible + (visible === 1 ? " item" : " items");
      }
    }
    if (filter) {
      filter.parentElement.hidden = false;
      listen(filter, "change", filterGallery);
      filterGallery();
    }

    function dispose() {
      lifecycle.abort();
      if (dialog.open) dialog.close();
      afterClose();
      if (filter) {
        filter.parentElement.hidden = initialFilterHidden;
        for (const item of root.querySelectorAll("[data-sk-gallery-kind]")) {
          if (originalVisibility.has(item)) item.hidden = originalVisibility.get(item);
        }
        const feedback = root.querySelector("[data-sk-gallery-status]");
        if (feedback) feedback.textContent = "";
      }
      controllers.delete(root);
    }
    controllers.set(root, dispose);
    return dispose;
  }

  window.SiteKitModules = window.SiteKitModules || {};
  window.SiteKitModules.lightbox = initialise;
  window.SiteKitModules["media-gallery"] = initialise;
})(window);

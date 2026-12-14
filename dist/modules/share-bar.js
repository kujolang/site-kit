(function (window) {
  "use strict";

  const controllers = new WeakMap();

  function initialise(root, options = {}) {
    if (controllers.has(root)) return controllers.get(root);
    const share = root.querySelector("[data-sk-share-native]");
    const copy = root.querySelector("[data-sk-share-copy]");
    const status = root.querySelector("[data-sk-share-status]");
    if (!share || !copy || !status) throw new TypeError("Share Bar requires share, copy and status elements.");

    const navigator = window.navigator;
    let url;
    try {
      const explicitlyShared = options.url || root.dataset.skShareUrl;
      const target = new URL(explicitlyShared || window.location.href, window.location.href);
      if (!["https:", "http:"].includes(target.protocol) || target.username || target.password) return () => {};
      if (!explicitlyShared) {
        target.search = "";
        target.hash = "";
      }
      url = target.href;
    } catch {
      return () => {};
    }

    const data = { title: options.title || root.dataset.skShareTitle || root.ownerDocument.title, url };
    const original = { share: share.hidden, copy: copy.hidden, status: status.textContent };
    const messages = {
      shared: "Link shared.",
      copied: "Link copied.",
      shareFailed: "Sharing unavailable. Use the available links.",
      copyFailed: "Copy unavailable. Use the available links.",
      ...options.messages,
    };
    const lifecycle = new AbortController();
    const listen = (target, type, callback) => target.addEventListener(type, callback, { signal: lifecycle.signal });
    const mayShare = typeof navigator.share === "function" &&
      (typeof navigator.canShare !== "function" || navigator.canShare(data));
    const mayCopy = typeof navigator.clipboard?.writeText === "function";
    let pending = false;
    share.hidden = !mayShare;
    copy.hidden = !mayCopy;

    listen(share, "click", async () => {
      if (!mayShare || pending) return;
      pending = true;
      try {
        await navigator.share(data);
        if (!lifecycle.signal.aborted) status.textContent = messages.shared;
      } catch (error) {
        if (!lifecycle.signal.aborted && error.name !== "AbortError") status.textContent = messages.shareFailed;
      } finally {
        pending = false;
      }
    });
    listen(copy, "click", async () => {
      if (!mayCopy || pending) return;
      pending = true;
      try {
        await navigator.clipboard.writeText(url);
        if (!lifecycle.signal.aborted) status.textContent = messages.copied;
      } catch {
        if (!lifecycle.signal.aborted) status.textContent = messages.copyFailed;
      } finally {
        pending = false;
      }
    });

    function dispose() {
      lifecycle.abort();
      share.hidden = original.share;
      copy.hidden = original.copy;
      status.textContent = original.status;
      controllers.delete(root);
    }
    controllers.set(root, dispose);
    return dispose;
  }

  window.SiteKitModules = window.SiteKitModules || {};
  window.SiteKitModules["share-bar"] = initialise;
})(window);

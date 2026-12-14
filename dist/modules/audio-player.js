(function (window) {
  "use strict";

  const controllers = new WeakMap();
  const duration = seconds => {
    const whole = Math.floor(seconds);
    const minutes = Math.floor(whole / 60);
    return minutes + ":" + String(whole % 60).padStart(2, "0");
  };

  function initialise(root, options = {}) {
    if (controllers.has(root)) return controllers.get(root);
    const audio = root.querySelector("audio");
    const enhancement = root.querySelector("[data-sk-audio-tools]");
    const speed = enhancement?.querySelector("select[data-sk-audio-speed]");
    const output = enhancement?.querySelector("[data-sk-audio-duration]");
    const status = enhancement?.querySelector("[data-sk-audio-status]");
    if (!audio?.controls || !speed || !output || !status) {
      throw new TypeError("Audio Player requires native controls, playback speed, duration and status.");
    }

    const original = { hidden: enhancement.hidden, selection: speed.value, duration: output.textContent, status: status.textContent };
    const lifecycle = new AbortController();
    const listen = (target, type, callback) => target.addEventListener(type, callback, { signal: lifecycle.signal });
    const rates = new Set([...speed.options].map(option => Number(option.value)).filter(value => value >= .5 && value <= 3));
    function refresh() {
      speed.value = rates.has(audio.playbackRate) ? String(audio.playbackRate) : "";
      output.textContent = Number.isFinite(audio.duration) && audio.duration > 0
        ? (options.formatDuration || duration)(audio.duration) : (options.unknownDuration || "Duration unavailable");
    }

    listen(audio, "loadedmetadata", refresh);
    listen(audio, "durationchange", refresh);
    listen(audio, "ratechange", refresh);
    listen(audio, "error", () => {
      status.textContent = options.error || "Audio could not be loaded. The transcript may still be available.";
    });
    listen(speed, "change", () => {
      const rate = Number(speed.value);
      if (!rates.has(rate)) return;
      audio.playbackRate = rate;
      if (audio.defaultPlaybackRate !== rate) audio.defaultPlaybackRate = rate;
    });
    enhancement.hidden = false;
    refresh();

    function dispose() {
      lifecycle.abort();
      enhancement.hidden = original.hidden;
      speed.value = original.selection;
      output.textContent = original.duration;
      status.textContent = original.status;
      controllers.delete(root);
    }
    controllers.set(root, dispose);
    return dispose;
  }

  window.SiteKitModules = window.SiteKitModules || {};
  window.SiteKitModules["audio-player"] = initialise;
})(window);

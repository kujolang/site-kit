(function (window) {
  "use strict";

  const controllers = new WeakMap();

  function initialise(root, output, status, refresh, interval) {
    const original = { hidden: output.hidden, text: output.textContent, status: status?.textContent };
    const lifecycle = new AbortController();
    let timer;
    function tick() {
      if (refresh() === false) window.clearInterval(timer);
    }
    root.ownerDocument.addEventListener("visibilitychange", tick, { signal: lifecycle.signal });
    output.hidden = false;
    timer = window.setInterval(tick, interval);
    tick();
    function dispose() {
      lifecycle.abort();
      window.clearInterval(timer);
      output.hidden = original.hidden;
      output.textContent = original.text;
      if (status) status.textContent = original.status;
      controllers.delete(root);
    }
    controllers.set(root, dispose);
    return dispose;
  }

  function countdown(root, options = {}) {
    if (controllers.has(root)) return controllers.get(root);
    const stamp = root.querySelector("time[datetime]");
    const output = root.querySelector("[data-sk-countdown-value]");
    const status = root.querySelector("[data-sk-countdown-status]");
    if (!stamp || !output || !status) throw new TypeError("Countdown requires an absolute deadline, display and a status.");
    const raw = stamp.dateTime;
    const deadline = /^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(raw) ? Date.parse(raw) : NaN;
    const date = new Date(raw.slice(0, 10) + "T00:00:00Z");
    if (!Number.isFinite(deadline) || !Number.isFinite(date.getTime()) ||
        calendarStamp(date) !== raw.slice(0, 10)) return () => {};
    const now = options.now || Date.now;
    const expired = root.dataset.expiredLabel || options.expired || "Deadline passed.";
    const format = options.format || (seconds => {
      const days = Math.floor(seconds / 86400);
      const hours = Math.floor(seconds / 3600) % 24;
      const minutes = Math.floor(seconds / 60) % 60;
      return [days && days + "d", hours && hours + "h", minutes && minutes + "m", seconds % 60 + "s"].filter(Boolean).join(" ");
    });
    let announced = false;
    return initialise(root, output, status, () => {
      const seconds = Math.max(0, Math.ceil((deadline - now()) / 1000));
      const text = seconds > 0 ? format(seconds) : expired;
      if (output.textContent !== text) output.textContent = text;
      if (seconds > 0) return true;
      if (!announced) {
        announced = true;
        status.textContent = expired;
      }
      return false;
    }, 1000);
  }

  const weekdays = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

  function clock(value, end = false) {
    if (end && value === "24:00") return 1440;
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value || "")) throw new TypeError("Invalid local time.");
    const [hours, minutes] = value.split(":").map(Number);
    return hours * 60 + minutes;
  }

  function localPeriods(element) {
    return [...element.querySelectorAll("[data-open][data-close]")].map(period => {
      const open = clock(period.dataset.open);
      const close = clock(period.dataset.close, true);
      if (open === close) throw new TypeError("Equal hours require an explicit 00:00–24:00 schedule.");
      return { open, close };
    });
  }

  function calendarStamp(date) {
    return date.toISOString().slice(0, 10);
  }

  function businessHours(root, options = {}) {
    if (controllers.has(root)) return controllers.get(root);
    const output = root.querySelector("[data-sk-hours-status]");
    if (!output) throw new TypeError("Business Hours requires a status target.");
    const timeZone = options.timeZone || root.dataset.timeZone;
    const now = options.now || Date.now;
    const messages = { open: "Open now", closed: "Closed now", unknown: "Current hours unavailable", ...options.messages };
    let formatter;
    const weekly = new Map();
    const exceptions = new Map();
    try {
      if (!timeZone) throw new TypeError("Explicit time zone required.");
      formatter = new Intl.DateTimeFormat("en", {
        timeZone, year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      });
      const days = root.querySelectorAll("[data-weekday]");
      const special = root.querySelectorAll("[data-date]");
      if (days.length > 7 || special.length > 366) throw new TypeError("Schedule limit exceeded.");
      for (const day of days) {
        const key = day.dataset.weekday;
        if (!weekdays.includes(key) || weekly.has(key)) throw new TypeError("Invalid weekly schedule.");
        weekly.set(key, localPeriods(day));
      }
      for (const exception of special) {
        const key = exception.dataset.date;
        if (!/^\d{4}-\d\d-\d\d$/.test(key || "") || exceptions.has(key) ||
            calendarStamp(new Date(key + "T00:00:00Z")) !== key) throw new TypeError("Invalid schedule exception.");
        exceptions.set(key, localPeriods(exception));
      }
    } catch {
      return initialise(root, output, null, () => { output.textContent = messages.unknown; return false; }, 60_000);
    }

    const periods = date => exceptions.get(calendarStamp(date)) ?? weekly.get(weekdays[date.getUTCDay()]) ?? [];
    return initialise(root, output, null, () => {
      const local = Object.fromEntries(formatter.formatToParts(now()).map(part => [part.type, part.value]));
      const today = new Date(local.year + "-" + local.month + "-" + local.day + "T00:00:00Z");
      const previous = new Date(today.getTime() - 86_400_000);
      const minute = Number(local.hour) * 60 + Number(local.minute);
      const own = periods(today).some(({ open, close }) => minute >= open && (close < open || minute < close));
      const carry = !exceptions.has(calendarStamp(today)) &&
        periods(previous).some(({ open, close }) => close < open && minute < close);
      const text = own || carry ? messages.open : messages.closed;
      if (output.textContent !== text) output.textContent = text;
    }, 60_000);
  }

  window.SiteKitModules = window.SiteKitModules || {};
  window.SiteKitModules.countdown = countdown;
  window.SiteKitModules["business-hours"] = businessHours;
})(window);

(function () {
  'use strict';
  const modules = window.SiteKitModules ||= {};
  const instances = new WeakMap();

  modules['appointment-scheduler'] = function (form, { request } = {}) {
    if (instances.has(form)) return instances.get(form);
    const timezone = form.querySelector('[data-appointment-timezone]');
    const summary = form.querySelector('[data-appointment-summary]');
    const status = form.querySelector('[data-appointment-status]');
    const empty = form.querySelector('[data-appointment-empty]');
    const submit = form.querySelector('[type=submit]');
    const slots = [...form.querySelectorAll('[data-appointment-slot]')].map(input => {
      const time = input.closest('label')?.querySelector('time');
      const duration = Number(input.dataset.duration);
      const iso = time?.dateTime;
      const instant = typeof iso === 'string' && /T\d\d:\d\d(?::\d\d)?(?:Z|[+-]\d\d:\d\d)$/.test(iso) ? Date.parse(iso) : NaN;
      return { input, time, original: time?.textContent, duration, instant };
    });
    if (!timezone || !summary || !status || !submit) throw new TypeError('Appointment Scheduler requires a time zone, summary, status and submit control.');
    if (slots.some(slot => !Number.isFinite(slot.instant) || !Number.isInteger(slot.duration) || slot.duration <= 0) ||
        new Set(slots.map(({ input }) => input.value)).size !== slots.length) {
      throw new RangeError('Each appointment slot needs a unique value, explicit timestamp offset and positive duration.');
    }
    if (slots.length > 500) throw new RangeError('Render at most 500 supplied appointment slots per instance.');

    const lifetime = new AbortController();
    const before = {
      summary: summary.textContent, hidden: summary.hidden, empty: empty?.hidden, status: status.textContent, expandedState: submit.getAttribute('aria-disabled'),
    };
    const selected = () => slots.find(slot => slot.input.checked && !slot.input.matches(':disabled'));
    let pending = false;
    function render() {
      if (empty) empty.hidden = slots.some(slot => !slot.input.matches(':disabled'));
      let formatter;
      try {
        formatter = new Intl.DateTimeFormat(form.dataset.locale, {
          timeZone: timezone.value, dateStyle: 'medium', timeStyle: 'short',
        });
      } catch {
        status.textContent = 'Choose a supported time zone.';
        summary.hidden = true;
        return false;
      }
      for (const slot of slots) slot.time.textContent = formatter.format(slot.instant);
      const active = selected();
      summary.hidden = !active;
      summary.textContent = active ? formatter.format(active.instant) + ' · ' + active.duration + ' min · ' + timezone.value : '';
      return true;
    }
    function busy(value) {
      pending = value;
      submit.setAttribute('aria-disabled', String(value));
    }
    form.addEventListener('change', () => {
      if (!pending) status.textContent = '';
      render();
    }, { signal: lifetime.signal });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (pending) return;
      const active = selected();
      if (!render() || !active) {
        if (!active) status.textContent = 'Select an available appointment time.';
        return;
      }
      const detail = {
        slotId: active.input.value, start: active.time.dateTime, durationMinutes: active.duration, timezone: timezone.value,
      };
      if (!request) {
        status.textContent = 'Appointment request ready.';
        form.dispatchEvent(new CustomEvent('sitekit:appointmentrequest', { bubbles: true, detail }));
        return;
      }
      busy(true);
      status.textContent = 'Sending appointment request…';
      try {
        await request(detail, { signal: lifetime.signal });
        if (!lifetime.signal.aborted) status.textContent = 'Appointment request sent.';
      } catch {
        if (!lifetime.signal.aborted) status.textContent = 'Request failed. Try again.';
      } finally {
        if (!lifetime.signal.aborted) busy(false);
      }
    }, { signal: lifetime.signal });

    form.addEventListener('reset', () => {
      queueMicrotask(() => {
        if (!lifetime.signal.aborted && !pending) {
          status.textContent = '';
          render();
        }
      });
    }, { signal: lifetime.signal });
    render();
    function dispose() {
      if (instances.get(form) !== dispose) return;
      instances.delete(form);
      lifetime.abort();
      for (const { time, original } of slots) time.textContent = original;
      summary.textContent = before.summary;
      summary.hidden = before.hidden;
      status.textContent = before.status;
      if (empty) empty.hidden = before.empty;
      if (before.expandedState === null) submit.removeAttribute('aria-disabled');
      else submit.setAttribute('aria-disabled', before.expandedState);
    }
    instances.set(form, dispose);
    return dispose;
  };
})();

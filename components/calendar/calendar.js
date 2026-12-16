(function () {
  'use strict';
  const modules = window.SiteKitModules ||= {};
  const instances = new WeakMap();
  const dayLength = 86400000;
  const days = 7;
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const instantPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})$/;
  const lower = Date.parse('0001-01-01T00:00:00Z') / dayLength;
  const upper = Date.parse('9999-12-31T00:00:00Z') / dayLength;
  const dayOf = time => Math.floor(time / dayLength);
  const dateOf = day => new Date(day * dayLength);
  const iso = day => dateOf(day).toISOString().slice(0, 10);
  const inRange = day => Math.min(upper, Math.max(lower, day));

  function node(tag, content) {
    const element = document.createElement(tag);
    if (content !== undefined) element.textContent = content;
    return element;
  }

  function fromParts(year, month, day) {
    const date = new Date(0);
    date.setUTCFullYear(year, month, day);
    return dayOf(date.valueOf());
  }

  function parseDate(value) {
    if (!datePattern.test(value)) return NaN;
    const day = dayOf(Date.parse(value + 'T00:00:00Z'));
    return Number.isFinite(day) && day >= lower && day <= upper && iso(day) === value ? day : NaN;
  }

  modules.calendar = function (root) {
    if (instances.has(root)) return instances.get(root);
    const controls = root.querySelector('[data-calendar-controls]');
    const date = controls?.querySelector('[data-calendar-date]');
    const view = controls?.querySelector('[data-calendar-view]');
    const zone = controls?.querySelector('[data-calendar-zone]');
    const output = root.querySelector('[data-calendar-render]');
    const source = root.querySelector('details[data-calendar-source]');
    const status = root.querySelector('[data-calendar-status]');
    if (date?.type !== 'date' || !view || !output || !source || !status) throw new TypeError('Calendar requires a nav control group, date, view, rendering and fallback.');
    const startsOn = Number(root.dataset.weekStart ?? 1);
    if (!Number.isInteger(startsOn) || startsOn < 0 || startsOn >= days) throw new RangeError('Calendar weekStart must be 0 through 6.');
    let selected = parseDate(date.value);
    if (!Number.isFinite(selected)) throw new RangeError('Calendar requires one authored initial date.');

    const records = [...source.querySelectorAll('[data-calendar-start]')].map(item => {
      const start = item.dataset.calendarStart;
      const end = item.dataset.calendarEnd;
      const allDay = datePattern.test(start);
      const parse = allDay ? parseDate : value => instantPattern.test(value) && Number.isFinite(parseDate(value.slice(0, 10))) ? Date.parse(value) : NaN;
      const first = parse(start);
      const last = end ? parse(end) : allDay ? first + 1 : first;
      const title = item.querySelector('[data-calendar-title]');
      const href = title?.getAttribute('href');
      let link;
      if (href && href.trim()) {
        try {
          const url = new URL(href, document.baseURI);
          if (['https:', 'http:'].includes(url.protocol) || (location.protocol === 'file:' && url.protocol === 'file:')) link = href;
        } catch { /* Keep invalid URLs as text in the enhanced views. */ }
      }
      return { first, last, allDay, title: title?.textContent.trim(), link };
    });
    if (records.length > 500 || records.some(event => !event.title || !Number.isFinite(event.first) || !Number.isFinite(event.last) ||
        (event.allDay ? event.last <= event.first : event.last < event.first))) {
      throw new RangeError('Calendar accepts up to 500 named events with compatible and ordered dates.');
    }
    const life = new AbortController();
    const listen = (element, event, handler) => element?.addEventListener(event, handler, { signal: life.signal });
    const original = { open: source.open, controls: controls.hidden, status: status.textContent, children: [...output.childNodes] };
    const locale = root.dataset.locale;
    const localDate = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', dateStyle: 'full' });
    const monthTitle = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: 'long', year: 'numeric' });
    const weekday = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'short' });
    const narrowWeekday = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'narrow' });
    const compactGrid = () => getComputedStyle(output).getPropertyValue('--sitekit-calendar-compact').trim() === '1';
    let compact = compactGrid();
    const dayNumber = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric' });
    let eventTime;
    let events;
    const startOfWeek = day => day - ((dateOf(day).getUTCDay() - startsOn + days) % days);
    const shortDate = day => localDate.format(dateOf(day));

    function projectEvents() {
      const timeZone = zone?.value || root.dataset.timeZone || 'UTC';
      let local;
      try {
        local = new Intl.DateTimeFormat('en', { timeZone, calendar: 'gregory', numberingSystem: 'latn', era: 'short', year: 'numeric', month: 'numeric', day: 'numeric' });
        eventTime = new Intl.DateTimeFormat(locale, { timeZone, timeStyle: 'short' });
      } catch {
        status.textContent = 'Choose a supported time zone.';
        return false;
      }
      function localDay(instant) {
        const parts = Object.fromEntries(local.formatToParts(instant).map(part => [part.type, part.value]));
        const year = parts.era === 'BC' ? 1 - Number(parts.year) : Number(parts.year);
        return fromParts(year, Number(parts.month) - 1, Number(parts.day));
      }
      events = records.map(event => ({
        ...event,
        startDay: event.allDay ? event.first : localDay(event.first),
        endDay: event.allDay ? event.last - 1 : localDay(Math.max(event.first, event.last - 1)),
      })).sort((first, second) => Number(second.allDay) - Number(first.allDay) || first.first - second.first);
      return true;
    }

    function eventsOn(day) {
      return events.filter(event => event.startDay <= day && event.endDay >= day);
    }

    function eventList(entries, day, limit) {
      const list = node('ul');
      list.className = 'sk-calendar__day-events';
      list.setAttribute('role', 'list');
      for (const event of entries.slice(0, limit)) {
        const label = event.allDay ? 'All day' : event.startDay !== day ? 'Continues' : eventTime.format(event.first);
        const item = node('li', label + ' · ');
        if (event.link) {
          const anchor = node('a', event.title);
          anchor.href = event.link;
          item.append(anchor);
        } else item.append(event.title);
        list.append(item);
      }
      return list;
    }

    function grid(rangeStart, count, title) {
      const wrapper = node('div');
      wrapper.className = 'sk-calendar__grid';
      wrapper.tabIndex = 0;
      wrapper.setAttribute('role', 'region');
      wrapper.setAttribute('aria-label', title);
      const table = node('table');
      table.className = 'sk-table';
      table.createCaption().textContent = title;
      const header = table.createTHead().insertRow();
      for (let column = 0; column < days; column++) {
        const day = dateOf(rangeStart + column);
        const cell = node('th', (compact ? narrowWeekday : weekday).format(day));
        if (compact) cell.setAttribute('aria-label', weekday.format(day));
        cell.scope = 'col';
        header.append(cell);
      }
      const body = table.createTBody();
      for (let offset = 0; offset < count; offset += days) {
        const row = body.insertRow();
        for (let column = 0; column < days; column++) {
          const day = rangeStart + offset + column;
          const cell = row.insertCell();
          if (day < lower || day > upper) continue;
          const button = node('button', dayNumber.format(dateOf(day)));
          button.className = 'sk-button';
          button.type = 'button';
          button.dataset.variant = 'secondary';
          button.dataset.calendarDay = String(day);
          button.tabIndex = day === selected ? 0 : -1;
          button.setAttribute('aria-label', shortDate(day));
          button.setAttribute('aria-pressed', String(day === selected));
          cell.append(button);
          const entries = eventsOn(day);
          if (!entries.length) continue;
          if (compact) {
            button.dataset.calendarEvents = String(entries.length);
            button.setAttribute('aria-description', entries.length === 1 ? '1 event' : entries.length + ' events');
            continue;
          }
          cell.append(eventList(entries, day, 3));
          if (entries.length > 3) {
            const more = node('button', (entries.length - 3) + ' more');
            more.type = 'button';
            more.dataset.calendarMore = String(day);
            more.setAttribute('aria-label', 'Show all events on ' + shortDate(day));
            cell.append(more);
          }
        }
      }
      wrapper.append(table);
      return wrapper;
    }

    function agenda(start, length) {
      const sections = node('div');
      let remaining = 200;
      for (let day = start; day <= upper && day < start + length; day++) {
        const entries = eventsOn(day);
        if (!entries.length && length > 1) continue;
        const heading = node('h4', shortDate(day));
        heading.tabIndex = -1;
        sections.append(heading);
        if (entries.length) {
          sections.append(eventList(entries, day, remaining));
          if (entries.length > remaining) sections.append(node('p', (entries.length - remaining) + ' additional events are in the complete event list.'));
          remaining -= Math.min(remaining, entries.length);
        } else sections.append(node('p', 'No events scheduled.'));
        if (remaining === 0) break;
      }
      if (!sections.childNodes.length) sections.append(node('p', 'No events scheduled in this period.'));
      return sections;
    }

    function render(focus = false, notify = false) {
      if (!projectEvents()) return;
      const mode = view.value;
      const active = dateOf(selected);
      const monthStart = fromParts(active.getUTCFullYear(), active.getUTCMonth(), 1);
      const monthEnd = fromParts(active.getUTCFullYear(), active.getUTCMonth() + 1, 0);
      const title = mode === 'month' ? monthTitle.format(active) : mode === 'week' ? 'Week of ' + shortDate(startOfWeek(selected)) : shortDate(selected);
      const monthGrid = startOfWeek(monthStart);
      const calendar = mode === 'month' ? grid(monthGrid, startOfWeek(monthEnd) - monthGrid + days, title)
        : mode === 'week' ? grid(startOfWeek(selected), days, title)
        : agenda(selected, mode === 'agenda' ? 14 : 1);
      output.replaceChildren(calendar);
      if (compact && (mode === 'month' || mode === 'week')) {
        const list = agenda(selected, 1);
        list.className = 'sk-calendar__agenda';
        output.append(list);
      }
      date.value = iso(selected);
      if (focus) output.querySelector('[data-calendar-day][tabindex="0"], h4')?.focus();
      if (notify) {
        status.textContent = mode === 'agenda' ? 'Agenda from ' + title : title;
        root.dispatchEvent(new CustomEvent('sitekit:calendarchange', { bubbles: true,
          detail: { date: date.value, view: mode, timezone: zone?.value || root.dataset.timeZone || 'UTC' },
        }));
      }
    }

    function move(direction) {
      if (view.value === 'month') {
        const active = dateOf(selected);
        const year = active.getUTCFullYear();
        const month = active.getUTCMonth() + direction;
        const max = dateOf(fromParts(year, month + 1, 0)).getUTCDate();
        selected = inRange(fromParts(year, month, Math.min(active.getUTCDate(), max)));
      } else selected = inRange(selected + direction * (view.value === 'week' ? days : view.value === 'agenda' ? 14 : 1));
      render(false, true);
    }
    listen(controls.querySelector('[data-calendar-back]'), 'click', () => move(-1));
    listen(controls.querySelector('[data-calendar-next]'), 'click', () => move(1));
    listen(date, 'change', () => {
      const next = parseDate(date.value);
      if (Number.isFinite(next)) { selected = next; render(false, true); }
    });
    listen(view, 'change', () => render(false, true));
    listen(zone, 'change', () => render(false, true));
    listen(output, 'click', event => {
      const button = event.target.closest('[data-calendar-day], [data-calendar-more]');
      if (!button) return;
      if (button.dataset.calendarMore) view.value = 'day';
      selected = Number(button.dataset.calendarDay ?? button.dataset.calendarMore);
      render(true, true);
    });
    listen(output, 'keydown', event => {
      if (!event.target.matches('[data-calendar-day]')) return;
      const rtl = getComputedStyle(root).direction === 'rtl';
      const movement = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -days, ArrowDown: days };
      let next = selected;
      if (event.key in movement) next += movement[event.key];
      else if (event.key === 'Home') next = startOfWeek(selected);
      else if (event.key === 'End') next = startOfWeek(selected) + days - 1;
      else return;
      event.preventDefault();
      selected = inRange(next);
      render(true, true);
    });

    controls.hidden = false;
    source.open = false;
    render();

    // The CSS container query also works inside narrow panes on wide screens.
    const resize = new ResizeObserver(() => {
      if (life.signal.aborted) return;
      const next = compactGrid();
      if (next === compact) return;
      compact = next;
      if (view.value === 'month' || view.value === 'week') render(output.contains(document.activeElement));
    });
    resize.observe(root);
    function dispose() {
      if (instances.get(root) !== dispose) return;
      instances.delete(root);
      resize.disconnect();
      life.abort();
      controls.hidden = original.controls;
      source.open = original.open;
      status.textContent = original.status;
      output.replaceChildren(...original.children);
    }
    instances.set(root, dispose);
    return dispose;
  };
})();

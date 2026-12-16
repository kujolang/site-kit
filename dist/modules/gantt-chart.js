(function () {
  'use strict';
  const modules = window.SiteKitModules ||= {};
  const instances = new WeakMap();
  const dayLength = 86400000;
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const scales = { day: 62, week: 24, month: 11 };
  const labelWidth = 152;
  const rowHeight = 34;
  const axisHeight = 34;
  const margin = 16;
  const barHeight = 16;

  function dateFrom(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
    const instant = Date.parse(value + 'T00:00:00Z');
    return Number.isFinite(instant) && new Date(instant).toISOString().slice(0, 10) === value ? instant / dayLength : NaN;
  }

  function svg(name, attributes, contents) {
    const element = document.createElementNS(svgNamespace, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
    if (contents !== undefined) element.textContent = contents;
    return element;
  }

  modules['gantt-chart'] = function (root) {
    if (instances.has(root)) return instances.get(root);
    const controls = root.querySelector('[data-gantt-controls]');
    const select = controls?.querySelector('[data-gantt-scale]');
    const canvas = root.querySelector('[data-gantt-render]');
    const status = root.querySelector('[data-gantt-status]');
    const source = root.querySelector('[data-gantt-tasks]');
    if (!controls || !select || !canvas || !source || !status) throw new TypeError('Gantt Chart requires scale controls, a graphic region and a task table.');
    const tasks = [...source.querySelectorAll('tr[data-task-id]')].map(row => ({
      id: row.dataset.taskId, start: dateFrom(row.dataset.start), end: dateFrom(row.dataset.end),
      progress: Number(row.dataset.progress), milestone: row.hasAttribute('data-milestone'),
      dependencies: [...new Set((row.dataset.dependsOn || '').trim().split(/\s+/).filter(Boolean))],
      label: row.querySelector('th[scope=row]')?.textContent.trim(),
    }));
    const index = new Map(tasks.map((task, position) => [task.id, position]));
    if (tasks.length > 120 || index.size !== tasks.length ||
        tasks.some(task => !task.id || !task.label || !Number.isFinite(task.start) || !Number.isFinite(task.end) ||
          task.end < task.start || !Number.isFinite(task.progress) || task.progress < 0 || task.progress > 100 ||
          (task.milestone && task.start !== task.end))) {
      throw new RangeError('Gantt Chart requires up to 120 uniquely keyed valid tasks with ordered dates and progress from zero to 100.');
    }
    const dependencyCount = tasks.reduce((count, task) => count + task.dependencies.length, 0);
    if (dependencyCount > 400) throw new RangeError('Gantt Chart supports at most 400 dependency links.');
    const start = Math.min(...tasks.map(task => task.start));
    const end = Math.max(...tasks.map(task => task.end));
    if (tasks.length && end - start > 730) throw new RangeError('Gantt Chart timeline spans at most 731 days.');
    const life = new AbortController();
    const authored = { controls: controls.hidden, canvas: canvas.hidden, children: [...canvas.childNodes], status: status.textContent };
    const locale = root.dataset.locale;
    const compactDate = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: 'short', day: 'numeric' });
    const monthDate = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: 'short', year: '2-digit' });

    let lastWidth;
    const hint = document.createElement('small');
    hint.textContent = 'Scroll horizontally for more dates →';
    canvas.after(hint);

    function render() {
      canvas.hidden = tasks.length === 0;
      lastWidth = canvas.clientWidth;
      hint.hidden = true;
      if (tasks.length === 0) {
        status.textContent = 'No tasks scheduled.';
        return;
      }
      const scale = Object.hasOwn(scales, select.value) ? select.value : 'week';
      const step = scales[scale];
      const days = end - start + 1;
      const naturalWidth = labelWidth + days * step + margin;
      // Fit week and month views until milestones would collide. Keep daily zoom readable.
      const compact = lastWidth < 500;
      const gutter = compact ? 118 : labelWidth;
      const minimum = scale === 'day' ? step : scale === 'week' ? 12 : 5;
      const width = Math.max(lastWidth, gutter + days * minimum + margin);
      const unit = (width - gutter - margin) / days;
      hint.hidden = width <= lastWidth;
      const height = axisHeight + tasks.length * rowHeight + margin;
      const grid = svg('svg', { width: naturalWidth, height, viewBox: `0 0 ${width} ${height}`, 'aria-hidden': 'true', focusable: 'false' });
      grid.style.inlineSize = width + 'px';
      const x = day => gutter + (day - start) * unit;
      let lastTick = -Infinity;
      const y = row => axisHeight + (row + 0.5) * rowHeight;
      for (let day = start; day <= end; day++) {
        const date = new Date(day * dayLength);
        const show = day === start || scale === 'day' || (scale === 'week' && date.getUTCDay() === 1) || (scale === 'month' && date.getUTCDate() === 1);
        if (!show) continue;
        const print = scale === 'month' ? monthDate : compactDate;
        grid.append(svg('line', { class: 'sk-gantt-chart__gridline', x1: x(day), x2: x(day), y1: axisHeight - 4, y2: height - margin }));
        if (x(day) - lastTick >= 60 && x(day) + 54 <= width) {
          grid.append(svg('text', { x: x(day) + 3, y: axisHeight - 9, 'font-size': 12 }, print.format(date)));
          lastTick = x(day);
        }
      }

      let missing = 0;
      const edges = svg('g', { 'data-gantt-dependencies': '' });
      tasks.forEach((task, position) => {
        for (const dependency of task.dependencies) {
          const from = index.get(dependency);
          if (from === undefined || from === position) { missing++; continue; }
          const previous = tasks[from];
          const sourceX = previous.milestone ? x(previous.start) + unit / 2 : x(previous.end + 1);
          const targetX = task.milestone ? x(task.start) + unit / 2 : x(task.start);
          const horizontal = Math.max(sourceX + 5, targetX - 9);
          edges.append(svg('path', { class: 'sk-gantt-chart__dependency', d: `M ${sourceX} ${y(from)} H ${horizontal} V ${y(position)} H ${targetX}` }));
          const sign = horizontal > targetX ? 1 : -1;
          edges.append(svg('path', { class: 'sk-gantt-chart__arrow', d: `M ${targetX} ${y(position)} l ${5 * sign} -3 v 6 z` }));
        }
      });
      grid.append(edges);

      tasks.forEach((task, position) => {
        const mark = svg('g', { 'data-gantt-task': task.id });
        const letters = Array.from(task.label);
        const limit = compact ? 14 : 19;
        const label = letters.length > limit ? letters.slice(0, limit - 1).join('') + '…' : task.label;
        mark.append(svg('text', { x: 8, y: y(position) + 4, 'font-size': 12 }, label));
        const left = x(task.start);
        const top = y(position) - barHeight / 2;
        if (task.milestone) {
          const center = left + unit / 2;
          const pivot = y(position);
          mark.append(svg('path', { class: 'sk-gantt-chart__milestone', d: `M ${center} ${pivot - 7} l 7 7 -7 7 -7 -7 z` }));
        } else {
          const span = Math.max(1, (task.end - task.start + 1) * step - 2);
          const ratio = Math.max(1, x(task.end + 1) - left - 2) / span;
          const transform = 'translate(' + left + ' 0) scale(' + ratio + ' 1)';
          mark.append(svg('rect', { class: 'sk-gantt-chart__bar', x: 0, transform, y: top, width: span, height: barHeight }));
          if (task.progress > 0) mark.append(svg('rect', { class: 'sk-gantt-chart__progress', x: 0, transform, y: top, width: span * task.progress / 100, height: barHeight }));
        }
        grid.append(mark);
      });
      canvas.replaceChildren(grid);
      canvas.hidden = false;
      status.textContent = missing === 1 ? '1 dependency link has no matching task.'
        : missing > 1 ? missing + ' dependency links have no matching task.' : '';
    }

    controls.hidden = tasks.length === 0;
    render();
    const observer = new ResizeObserver(() => {
      if (canvas.clientWidth !== lastWidth && !life.signal.aborted) render();
    });
    observer.observe(canvas);
    select.addEventListener('change', render, { signal: life.signal });
    function dispose() {
      if (instances.get(root) !== dispose) return;
      instances.delete(root);
      life.abort();
      observer.disconnect();
      hint.remove();
      controls.hidden = authored.controls;
      canvas.hidden = authored.canvas;
      canvas.replaceChildren(...authored.children);
      status.textContent = authored.status;
    }
    instances.set(root, dispose);
    return dispose;
  };
})();

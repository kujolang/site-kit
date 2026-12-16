(function (window, document) {
  'use strict';

  const SVG = 'http://www.w3.org/2000/svg';
  const chartWidth = 640;
  const chartHeight = 382;
  const left = 88;
  const right = 602;
  const top = 53;
  const bottom = 286;
  const plots = new WeakMap();

  function element(tag, attributes, text) {
    const node = document.createElementNS(SVG, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function value(source) {
    const normalized = String(source).trim();
    if (!normalized) return null;
    const number = Number(normalized);
    return Number.isFinite(number) && Math.abs(number) <= 1e12 ? number : null;
  }

  function readTable(table) {
    const columns = table.tHead?.rows[0]?.cells || [];
    if (columns.length > 5 || Array.from(table.tBodies).reduce((count, body) => count + body.rows.length, 0) > 120) return null;
    const headers = Array.from(columns).slice(1).map((cell) => cell.textContent.trim());
    const rows = [];
    for (const section of table.tBodies) {
      for (const row of section.rows) {
        const [head, ...cells] = row.cells;
        if (!head || !cells.length) continue;
        rows.push({
          label: head.textContent.trim(),
          key: head.dataset.value ?? head.textContent.trim(),
          group: row.dataset.group || '',
          values: headers.map((_, index) => value(cells[index]?.dataset.value ?? cells[index]?.textContent ?? '')),
        });
      }
    }
    return { headers, rows };
  }

  function domain(values, includeZero = true) {
    const points = values.filter(Number.isFinite);
    const minimum = Math.min(...(includeZero ? [0, ...points] : points));
    const maximum = Math.max(...(includeZero ? [0, ...points] : points));
    if (!points.length) return [0, 1];
    return minimum === maximum ? [minimum - 1, maximum + 1] : [minimum, maximum];
  }

  function scale([min, max], start, end) {
    return (value) => start + (value - min) * (end - start) / (max - min);
  }

  function label(svg, x, y, text, anchor = 'middle', role = '') {
    svg.append(element('text', { x, y, 'text-anchor': anchor, class: ('sk-chart__label ' + role).trim() }, String(text).slice(0, 30)));
  }

  function limitLabel(text, length = 13) {
    return text.length > length ? text.slice(0, length - 1) + '…' : text;
  }

  // Expand the plotted domain to whole steps instead of interpolating arbitrary extrema.
  function ticks([min, max]) {
    const rough = (max - min) / 4;
    const unit = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 2.5, 5, 10].find((factor) => factor * unit >= rough) * unit;
    if (!Number.isFinite(step) || step <= 0) return [min, max];
    const start = Math.floor(min / step);
    const count = Math.ceil(max / step) - start + 1;
    if (!Number.isSafeInteger(start) || count < 2 || count > 8) return [min, max];
    return Array.from({ length: count }, (_, i) => Number(((start + i) * step).toPrecision(15)));
  }

  function grid(svg, range, format, horizontal = false) {
    const values = ticks(range);
    const axis = scale([values[0], values.at(-1)], horizontal ? 162 : bottom, horizontal ? right : top);
    for (const amount of values) {
      const at = axis(amount);
      const line = amount === 0 ? 'sk-chart__zero' : 'sk-chart__grid';
      svg.append(element('line', horizontal
        ? { x1: at, x2: at, y1: top, y2: bottom, class: line }
        : { x1: left, x2: right, y1: at, y2: at, class: line }));
      if (horizontal) label(svg, at, bottom + 41, format(amount));
      else label(svg, left - 14, at + 8, format(amount), 'end');
    }
    return axis;
  }

  function categories(svg, rows, metric, y = bottom + 41) {
    const every = Math.ceil(rows.length / 6);
    rows.forEach((row, index) => {
      if (index % every === 0) label(svg, metric(index), y, limitLabel(row.label, rows.length > 4 ? 5 : 10));
    });
  }

  function stackValues(rows, proportional) {
    return rows.map(({ values }) => {
      const positiveTotal = values.reduce((sum, value) => sum + (value > 0 ? value : 0), 0);
      const negativeTotal = values.reduce((sum, value) => sum + (value < 0 ? -value : 0), 0);
      let positive = 0;
      let negative = 0;
      return values.map((amount) => {
        if (amount === null) return null;
        const delta = proportional ? amount / ((amount < 0 ? negativeTotal : positiveTotal) || 1) : amount;
        if (delta < 0) {
          const start = negative;
          negative += delta;
          return [start, negative];
        }
        const start = positive;
        positive += delta;
        return [start, positive];
      });
    });
  }

  function drawTrend(svg, rows, headers, settings, add) {
    const stacked = settings.variant === 'stacked';
    const area = settings.type === 'area-chart';
    const sparkline = settings.type === 'sparkline';
    const stacks = stacked ? stackValues(rows, false) : undefined;
    const range = stacks ? domain(stacks.flat().flat()) : domain(rows.flatMap((row) => row.values), area);
    const x = scale([0, Math.max(1, rows.length - 1)], left + 16, right - 10);
    const y = sparkline ? scale(range, bottom, top) : grid(svg, range, settings.formatAxis);
    if (!sparkline) categories(svg, rows, x);
    const baseline = Math.max(0, range[0]);
    headers.forEach((name, series) => {
      let span = [];
      function flush() {
        if (!span.length) return;
        const points = span.map((current) => `${current.x},${current.y}`);
        if (area && span.length > 1) {
          const other = span.slice().reverse().map((current) => `${current.x},${current.base}`);
          svg.append(element('polygon', { points: points.concat(other).join(' '), class: 'sk-chart__area', 'data-series': series }));
        }
        if (span.length > 1) svg.append(element('polyline', { points: points.join(' '), class: 'sk-chart__line', 'data-series': series }));
        for (const mark of span) add('circle', { cx: mark.x, cy: mark.y, r: sparkline ? 6 : 4, 'data-series': series }, mark.description);
        span = [];
      }
      rows.forEach((row, index) => {
        const amount = row.values[series];
        if (amount === null) {
          flush();
          return;
        }
        const layer = stacks?.[index][series];
        span.push({
          x: x(index), y: y(layer?.[1] ?? amount), base: y(layer?.[0] ?? baseline),
          description: `${name}, ${row.label}: ${settings.format(amount)}`,
        });
      });
      flush();
    });
  }

  function drawBars(svg, rows, headers, settings, add) {
    const horizontal = settings.variant.startsWith('horizontal');
    const proportional = settings.variant.endsWith('proportional');
    const stacked = proportional || settings.variant.endsWith('stacked');
    const stacks = stacked ? stackValues(rows, proportional) : undefined;
    const range = stacks ? domain(stacks.flat().flat()) : domain(rows.flatMap((row) => row.values));
    const axis = grid(svg, range, proportional ? Intl.NumberFormat(settings.locale, { style: 'percent' }).format : settings.formatAxis, horizontal);
    const band = (horizontal ? bottom - top : right - left) / Math.max(1, rows.length);
    const bar = band * .8 / (stacked ? 1 : headers.length);
    if (!horizontal) categories(svg, rows, (index) => left + band * (index + .5));
    rows.forEach((row, index) => {
      if (horizontal && index % Math.ceil(rows.length / 7) === 0) label(svg, 144, top + band * (index + .5) + 8, limitLabel(row.label, 10), 'end');
      row.values.forEach((amount, series) => {
        if (amount === null) return;
        const [start, end] = stacks?.[index][series] ?? [0, amount];
        const lo = Math.min(axis(start), axis(end));
        const length = Math.abs(axis(start) - axis(end));
        const position = (horizontal ? top : left) + band * (index + .1) + (stacked ? 0 : bar * series);
        const box = horizontal ? { x: lo, y: position, width: length, height: bar } : { x: position, y: lo, width: bar, height: length };
        add('rect', { ...box, 'data-series': series % 4 }, `${headers[series]}, ${row.label}: ${settings.format(amount)}`);
      });
    });
  }

  function drawScatter(svg, rows, headers, settings, add) {
    const xs = rows.map((row) => value(row.key));
    const xsTicks = ticks(domain(xs, false));
    const x = scale([xsTicks[0], xsTicks.at(-1)], left + 10, right - 10);
    const y = grid(svg, domain(rows.flatMap((row) => row.values), false), settings.formatAxis);
    for (const amount of xsTicks) label(svg, x(amount), bottom + 41, settings.formatAxis(amount));
    rows.forEach((row, index) => {
      if (xs[index] === null) return;
      row.values.forEach((amount, series) => {
        if (amount === null) return;
        const cx = x(xs[index]);
        const cy = y(amount);
        const shapes = [
          ['circle', { cx, cy, r: 7 }],
          ['rect', { x: cx - 6, y: cy - 6, width: 12, height: 12 }],
          ['path', { d: 'M' + cx + ' ' + (cy - 9) + 'l8 15h-16Z' }],
          ['path', { d: 'M' + cx + ' ' + (cy - 9) + 'l9 9-9 9-9-9Z' }],
        ];
        const [shape, attrs] = shapes[series];
        add(shape, { ...attrs, 'data-series': series },
          `${headers[series]}: ${settings.format(xs[index])}, ${settings.format(amount)}`);
      });
    });
  }

  function drawHeatmap(svg, rows, headers, settings, add) {
    const range = domain(rows.flatMap((row) => row.values));
    const intensity = scale(range, .12, 1);
    const width = (right - left) / Math.max(1, headers.length);
    const height = (bottom - top) / Math.max(1, rows.length);
    headers.forEach((name, index) => label(svg, left + width * (index + .5), bottom + 41, limitLabel(name, 10)));
    rows.forEach((row, index) => {
      if (index % Math.ceil(rows.length / 10) === 0) label(svg, left - 5, top + height * (index + .5) + 5, limitLabel(row.label, 7), 'end');
      row.values.forEach((amount, series) => {
        const x = left + width * series;
        const y = top + height * index;
        if (amount === null) {
          svg.append(element('path', { d: 'M' + x + ' ' + y + 'l' + width + ' ' + height + 'm0 -' + height + 'l-' + width + ' ' + height, class: 'sk-chart__missing' }));
          return;
        }
        add('rect', {
          x, y, width, height,
          'fill-opacity': intensity(amount), 'data-series': amount < 0 ? 3 : 0,
        }, `${row.label}, ${headers[series]}: ${settings.format(amount)}`);
      });
    });
  }

  function drawDonut(svg, rows, _headers, settings, add) {
    const total = rows.reduce((sum, row) => sum + Math.max(0, row.values[0] ?? 0), 0);
    if (!total) return;
    const pie = settings.variant === 'pie';
    if (!pie) svg.append(element('circle', { cx: 320, cy: 140, r: 102, 'stroke-width': 42, class: 'sk-chart__segment sk-chart__track' }));
    let start = 0;
    rows.forEach((row, index) => {
      const amount = row.values[0];
      if (!(amount > 0)) return;
      const portion = amount / total;
      if (pie) {
        const point = (value) => [320 + 120 * Math.sin(value * Math.PI * 2), 140 - 120 * Math.cos(value * Math.PI * 2)];
        if (portion >= 1) add('circle', { cx: 320, cy: 140, r: 120, 'data-series': index % 4 }, row.label + ': ' + settings.format(amount));
        else add('path', { d: `M320 140 L${point(start).join(' ')} A120 120 0 ${portion > .5 ? 1 : 0} 1 ${point(start + portion).join(' ')} Z`, 'data-series': index % 4 }, row.label + ': ' + settings.format(amount));
      } else {
        add('circle', {
          cx: 320, cy: 140, r: 102, pathLength: 1, 'stroke-width': 42,
          style: `--sitekit-dash:${portion} ${1 - portion};stroke-dashoffset:${-start}`,
          transform: 'rotate(-90 320 140)', class: 'sk-chart__segment', 'data-series': index % 4,
        }, row.label + ': ' + settings.format(amount));
      }
      start += portion;
    });
    if (!pie) {
      label(svg, 320, 139, limitLabel(settings.formatAxis(total), 6), 'middle', 'sk-chart__total');
      label(svg, 320, 184, limitLabel(_headers[0], 11));
    }
  }

  function drawGauge(svg, rows, _headers, settings, add) {
    const amount = rows[0]?.values[0];
    const { min, max, warning, danger } = settings;
    if (amount === null || amount === undefined || !(max > min)) return;
    const ratio = Math.max(0, Math.min(1, (amount - min) / (max - min)));
    const path = 'M 130 236 A 190 190 0 0 1 510 236';
    svg.append(element('path', { d: path, 'stroke-width': 36, class: 'sk-chart__segment sk-chart__track' }));
    const tone = danger !== null && amount >= danger ? 3 : warning !== null && amount >= warning ? 2 : 0;
    const state = tone === 3 ? 'Critical' : tone === 2 ? 'Warning' : 'Normal';
    add('path', { d: path, pathLength: 1, style: `--sitekit-dash:${ratio} ${1 - ratio}`, 'stroke-width': 36, class: 'sk-chart__segment', 'data-series': tone },
      `${settings.format(amount)} of ${settings.format(max)}: ${state}`);
    for (const threshold of [warning, danger]) {
      if (threshold === null || threshold <= min || threshold >= max) continue;
      const angle = 180 * (threshold - min) / (max - min);
      svg.append(element('line', { x1: 104, x2: 154, y1: 236, y2: 236,
        transform: 'rotate(' + angle + ' 320 236)', class: 'sk-chart__threshold' }));
    }
    label(svg, 320, 174, settings.formatAxis(amount) + settings.unit, 'middle', 'sk-chart__total');
    label(svg, 320, 218, state, 'middle', 'sk-chart__state');
    label(svg, 130, 269, settings.format(min));
    label(svg, 510, 269, settings.format(max));
  }

  function drawTreemap(svg, rows, _headers, settings, add) {
    const groups = new Map();
    for (const row of rows) {
      if (row.values[0] > 0) {
        if (!groups.has(row.group)) groups.set(row.group, []);
        groups.get(row.group).push(row);
      }
    }
    const total = [...groups.values()].flat().reduce((sum, row) => sum + row.values[0], 0);
    if (!total) return;
    let x = left;
    let groupIndex = 0;
    for (const [name, records] of groups) {
      const weight = records.reduce((sum, row) => sum + row.values[0], 0);
      const width = (right - left) * weight / total;
      let y = top;
      if (width >= 75) label(svg, x + width / 2, top - 18, limitLabel(name, Math.floor(width / 16)));
      for (const row of records) {
        const height = (bottom - top) * row.values[0] / weight;
        add('rect', { x, y, width, height, 'data-series': groupIndex % 4 }, `${row.label}: ${settings.format(row.values[0])}`);
        if (width > 90 && height > 38) {
          const caption = element('text', { x: x + 12, y: y + 28, class: 'sk-chart__label sk-chart__leaf' }, limitLabel(row.key, Math.floor((width - 24) / 16)));
          svg.append(caption);
        }
        y += height;
      }
      x += width;
      groupIndex++;
    }
  }

  const modes = {
    'line-chart': drawTrend,
    'area-chart': drawTrend,
    'bar-chart': drawBars,
    'donut-chart': drawDonut,
    'gauge-chart': drawGauge,
    'heatmap': drawHeatmap,
    sparkline: drawTrend,
    'scatter-plot': drawScatter,
    treemap: drawTreemap,
  };

  function initialize(root, options = {}) {
    if (plots.has(root)) return plots.get(root);
    const type = root?.dataset.skChart;
    if (!Object.hasOwn(modes, type)) return () => {};
    const table = root.querySelector('[data-sk-chart-data] table');
    const plot = root.querySelector('[data-sk-chart-plot]');
    const inspector = root.querySelector('[data-sk-chart-inspector]');
    if (!table || !plot || !inspector) return () => {};
    const range = inspector.querySelector('input[type="range"]');
    const output = inspector.querySelector('output');
    if (!range || !output) return () => {};

    const data = readTable(table);
    if (!data) {
      const note = document.createElement('p');
      note.textContent = 'The interactive chart supports up to 120 rows and four series. See the full data table below.';
      plot.after(note);
      const cleanup = () => {
        if (plots.get(root) !== cleanup) return;
        note.remove();
        plots.delete(root);
      };
      plots.set(root, cleanup);
      return cleanup;
    }
    const { headers, rows } = data;
    if (!headers.length) return () => {};
    const settings = {
      type,
      variant: root.dataset.variant || '',
      unit: root.dataset.unit || '',
      locale: typeof options.locale === 'string' ? options.locale : document.documentElement.lang || 'en',
      min: value(root.dataset.min ?? 0) ?? 0,
      max: value(root.dataset.max ?? 100) ?? 100,
      warning: value(root.dataset.warning ?? ''),
      danger: value(root.dataset.danger ?? ''),
    };
    let numbers;
    try { numbers = new Intl.NumberFormat(settings.locale, { maximumFractionDigits: 2 }); }
    catch (_) {
      settings.locale = 'en';
      numbers = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
    }
    settings.format = typeof options.format === 'function' ? (amount) => String(options.format(amount)) : numbers.format;
    const compact = new Intl.NumberFormat(settings.locale, { notation: 'compact', maximumFractionDigits: 1 });
    settings.formatAxis = (amount) => {
      const formatted = settings.format(amount);
      if (formatted.length <= 5) return formatted;
      const abbreviated = compact.format(amount);
      return abbreviated.length <= 5 ? abbreviated : amount.toExponential(0);
    };
    const height = ['donut-chart', 'gauge-chart', 'treemap', 'sparkline'].includes(type) ? 310 : chartHeight;
    const svg = element('svg', { viewBox: '0 0 ' + chartWidth + ' ' + height, 'aria-hidden': 'true', focusable: 'false' });
    const horizontal = settings.variant.startsWith('horizontal');
    const xLabel = horizontal ? root.dataset.yLabel : root.dataset.xLabel;
    const yLabel = horizontal ? root.dataset.xLabel : root.dataset.yLabel;
    if (xLabel) label(svg, 320, 369, xLabel);
    if (yLabel) label(svg, horizontal ? 12 : left, 29, yLabel, 'start');
    const marks = [];
    function add(tag, attrs, description) {
      const mark = element(tag, { class: 'sk-chart__mark', ...attrs });
      mark.append(element('title', {}, description));
      svg.append(mark);
      marks.push({ mark, description });
    }
    if (rows.some((row) => row.values.some(Number.isFinite))) modes[type](svg, rows, headers, settings, add);
    if (!marks.length) label(svg, 320, 148, 'No data available');
    const original = Array.from(plot.childNodes);
    plot.replaceChildren(svg);
    const legend = document.createElement('div');
    legend.className = 'sk-chart__legend';
    function key(text, index) {
      const entry = document.createElement('span');
      if (index !== undefined) entry.dataset.series = index % 4;
      entry.textContent = text;
      legend.append(entry);
    }
    if (type === 'donut-chart') {
      const total = rows.reduce((sum, row) => sum + Math.max(0, row.values[0] || 0), 0);
      const percent = new Intl.NumberFormat(settings.locale, { style: 'percent', maximumFractionDigits: 1 });
      rows.forEach((row, i) => {
        if (row.values[0] > 0) key(row.label + ' · ' + percent.format(row.values[0] / total), i);
      });
    } else if (type === 'heatmap') {
      const [low, high] = domain(rows.flatMap((row) => row.values));
      key(settings.format(low) + ' – ' + settings.format(high));
      if (rows.some((row) => row.values.includes(null))) key('× Missing');
    } else if (type === 'gauge-chart') {
      if (settings.warning !== null) key('Warning ≥ ' + settings.format(settings.warning) + settings.unit, 2);
      if (settings.danger !== null) key('Critical ≥ ' + settings.format(settings.danger) + settings.unit, 3);
    } else if (type === 'treemap') {
      const labels = new Set(Array.from(svg.querySelectorAll('.sk-chart__leaf'), (leaf) => leaf.textContent));
      for (const row of rows) {
        if (row.values[0] > 0 && !labels.has(row.key)) key(row.label + ' · ' + settings.format(row.values[0]));
      }
    } else if (type !== 'sparkline') headers.forEach(key);
    if (legend.childElementCount && marks.length) plot.prepend(legend);

    // Keep the full table available without script. Enhanced inline trends can disclose it.
    let disclosure;
    const dataRegion = table.closest('[data-sk-chart-data]');
    if (type === 'sparkline' && dataRegion && marks.length) {
      disclosure = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = table.caption?.textContent || 'Trend data';
      dataRegion.before(disclosure);
      disclosure.append(summary, dataRegion);
    }
    let selected = null;
    function select(index) {
      const next = marks[index];
      if (!next) return;
      selected?.mark.removeAttribute('data-chart-selected');
      next.mark.setAttribute('data-chart-selected', '');
      selected = next;
      output.textContent = next.description;
      range.setAttribute('aria-valuetext', next.description);
    }
    const oldText = range.getAttribute('aria-valuetext');
    const oldMax = range.getAttribute('max');
    const oldValue = range.value;
    inspector.hidden = !marks.length;
    range.max = Math.max(0, marks.length - 1);
    range.value = 0;
    if (marks.length) select(0);
    function change() { select(Number(range.value)); }
    range.addEventListener('input', change);

    const cleanup = () => {
      if (plots.get(root) !== cleanup) return;
      range.removeEventListener('input', change);
      if (oldMax === null) range.removeAttribute('max');
      else range.setAttribute('max', oldMax);
      range.value = oldValue;
      if (oldText === null) range.removeAttribute('aria-valuetext');
      else range.setAttribute('aria-valuetext', oldText);
      inspector.hidden = true;
      output.textContent = '';
      if (disclosure) disclosure.replaceWith(dataRegion);
      plot.replaceChildren(...original);
      plots.delete(root);
    };
    plots.set(root, cleanup);
    return cleanup;
  }

  const modules = window.SiteKitModules ||= Object.create(null);
  for (const type of Object.keys(modes)) modules[type] = initialize;
})(window, document);

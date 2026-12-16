(function (window, document) {
  'use strict';

  const svgNS = 'http://www.w3.org/2000/svg';
  const mounted = new WeakMap();
  const modules = window.SiteKitModules ||= Object.create(null);
  function node(tag, attributes, content) {
    const element = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    if (content !== undefined) element.textContent = content;
    return element;
  }

  modules['workflow-graph'] = function graph(root, options = {}) {
    if (mounted.has(root)) return mounted.get(root);
    const viewport = root.querySelector('[data-sk-graph-viewport]');
    const list = root.querySelector('[data-sk-graph-list]');
    const tools = root.querySelector('[data-sk-graph-tools]');
    const zoom = root.querySelector('[data-sk-graph-zoom]');
    if (!viewport || !list || !tools || !zoom) return () => {};
    const originals = { graphic: Array.from(viewport.childNodes), list: Array.from(list.childNodes) };
    const authored = Array.from(list.querySelectorAll('[data-sk-graph-node]')).slice(0, 80);
    const supplied = Array.isArray(options.nodes);
    const records = supplied ? options.nodes.slice(0, 80) : authored.map((row) => ({
      id: row.dataset.skGraphNode, label: row.querySelector('strong')?.textContent, status: row.dataset.status,
    }));
    const byId = new Map();
    for (const item of records) {
      if (typeof item?.id !== 'string' || !item.id || byId.has(item.id)) continue;
      byId.set(item.id, { id: item.id, label: String(item.label || item.id).slice(0, 70), status: String(item.status || 'Unknown').slice(0, 35), level: 0 });
    }
    const edgeSource = Array.isArray(options.edges) ? options.edges.slice(0, 240) : authored.flatMap((row) =>
      (row.dataset.dependsOn || '').split(/\s+/).filter(Boolean).map((id) => ({ from: id, to: row.dataset.skGraphNode }))).slice(0, 240);
    const edges = edgeSource.filter((edge) => byId.has(edge?.from) && byId.has(edge?.to));
    const unresolved = new Set(byId.keys());
    let layer = 0;
    while (unresolved.size) {
      const current = [...unresolved].filter((id) => !edges.some((edge) => edge.to === id && unresolved.has(edge.from)));
      if (!current.length) {
        for (const id of unresolved) byId.get(id).level = layer;
        break;
      }
      for (const id of current) {
        byId.get(id).level = layer;
        unresolved.delete(id);
      }
      layer++;
    }
    let vertical;
    let svg;
    function render() {
      const next = options.layout === 'vertical' || (!options.layout && viewport.clientWidth < 510);
      if (vertical === next) return;
      vertical = next;
      const rows = new Map();
      const xStep = 182;
      const yStep = 85;
      let width = 168;
      let height = 82;
      for (const item of byId.values()) {
        const row = rows.get(item.level) || 0;
        rows.set(item.level, row + 1);
        item.x = 14 + (vertical ? row : item.level) * xStep;
        item.y = 14 + (vertical ? item.level : row) * yStep;
        width = Math.max(width, item.x + 154);
        height = Math.max(height, item.y + 68);
      }
      svg = node('svg', { viewBox: `0 0 ${width} ${height}`, 'aria-hidden': 'true', focusable: 'false' });
      for (const edge of edges) {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        const a = [from.x + (vertical ? 70 : 140), from.y + (vertical ? 54 : 27)];
        const b = [to.x + (vertical ? 70 : 0), to.y + (vertical ? 0 : 27)];
        svg.append(node('path', { d: `M ${a.join(' ')} L ${b.join(' ')}`, class: 'sk-workflow-graph__edge' }));
        svg.append(node('path', { d: vertical
          ? `M${b[0] - 5} ${b[1] - 8}l5 8 5 -8`
          : `M${b[0] - 8} ${b[1] - 5}l8 5 -8 5`, class: 'sk-workflow-graph__edge' }));
        if (typeof edge.label === 'string') svg.append(node('text', {
          x: (a[0] + b[0]) / 2 + (vertical ? 8 : 0), y: (a[1] + b[1]) / 2 - 5, 'text-anchor': vertical ? 'start' : 'middle', class: 'sk-workflow-graph__edge-label',
        }, edge.label.slice(0, vertical ? 8 : 6)));
      }
      for (const item of byId.values()) {
        svg.append(node('rect', { x: item.x, y: item.y, width: 140, height: 54, class: 'sk-workflow-graph__node' }));
        const status = item.status.toLowerCase();
        const icon = { passed: '✓', running: '▶', failed: '×', pending: '○', blocked: '⊘' };
        const state = Object.hasOwn(icon, status) ? status : 'other';
        svg.append(node('text', { x: item.x + 12, y: item.y + 21, class: 'sk-workflow-graph__title' }, item.label.slice(0, 16)));
        svg.append(node('text', { x: item.x + 12, y: item.y + 42, 'data-state': state }, (icon[state] || '·') + ' ' + item.status.slice(0, 14)));
      }
      if (!byId.size) svg.append(node('text', { x: 15, y: 30 }, 'No workflow stages.'));
      viewport.replaceChildren(svg);
      update();
    }
    if (supplied) list.replaceChildren(...Array.from(byId.values(), (item) => {
      const row = document.createElement('li');
      const predecessors = edges.filter((edge) => edge.to === item.id).map((edge) => {
        const branch = typeof edge.label === 'string' ? ` (${edge.label.slice(0, 70)})` : '';
        return byId.get(edge.from).label + branch;
      });
      row.textContent = `${item.label} · ${item.status}${predecessors.length ? '. Depends on ' + predecessors.join(', ') : '. Starts here.'}`;
      return row;
    }));
    function update() {
      const factor = Number(zoom.value) / 100;
      const natural = svg.viewBox.baseVal.width;
      svg.style.inlineSize = Math.max(natural, Math.min(viewport.clientWidth, natural * 1.4)) * factor + 'px';
    }
    render();
    const observer = new ResizeObserver(() => {
      if (!mounted.has(root)) return;
      render();
      update();
    });
    observer.observe(viewport);
    tools.hidden = false;
    zoom.addEventListener('input', update);
    update();
    const cleanup = () => {
      if (mounted.get(root) !== cleanup) return;
      observer.disconnect();
      zoom.removeEventListener('input', update);
      tools.hidden = true;
      viewport.replaceChildren(...originals.graphic);
      if (supplied) list.replaceChildren(...originals.list);
      mounted.delete(root);
    };
    mounted.set(root, cleanup);
    return cleanup;
  };

  modules['execution-trace'] = function trace(root) {
    if (mounted.has(root)) return mounted.get(root);
    const controls = root.querySelector('[data-sk-trace-controls]');
    const select = controls?.querySelector('select');
    const views = Array.from(root.querySelectorAll('[data-sk-trace-view]'));
    if (!select || !views.length) return () => {};
    const update = () => views.forEach((view) => { view.hidden = view.dataset.skTraceView !== select.value; });
    controls.hidden = false;
    select.addEventListener('change', update);
    update();
    const cleanup = () => {
      if (mounted.get(root) !== cleanup) return;
      controls.hidden = true;
      select.removeEventListener('change', update);
      for (const view of views) view.hidden = false;
      mounted.delete(root);
    };
    mounted.set(root, cleanup);
    return cleanup;
  };
})(window, document);

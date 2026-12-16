(function (window, document) {
  'use strict';

  const instances = new WeakMap();
  let sequence = 0;

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const builtin = {
    heading: { label: 'Heading', render: (block) => element('h3', block.text) },
    paragraph: { label: 'Paragraph', render: (block) => element('p', block.text) },
    quote: { label: 'Quote', render: (block) => element('blockquote', block.text), fields: ['attribution'] },
  };

  (window.SiteKitModules ||= Object.create(null))['block-editor'] = function initialize(root, options = {}) {
    if (instances.has(root)) return instances.get(root);
    const toolbar = root.querySelector('[data-sk-block-toolbar]');
    const list = root.querySelector('[data-sk-block-list]');
    const status = root.querySelector('[data-sk-block-status]');
    const select = toolbar?.querySelector('[data-sk-block-type]');
    if (!toolbar || !list || !status || !select) return () => {};
    const original = Array.from(list.childNodes);
    const definitions = new Map(Object.entries(builtin));
    for (const [type, definition] of Object.entries(options.types ?? {}).slice(0, 20)) {
      if (/^[a-z][a-z0-9-]{0,60}$/.test(type) && typeof definition?.label === 'string' && typeof definition.render === 'function') {
        const fields = Array.isArray(definition.fields) ? definition.fields.filter((name) => typeof name === 'string' && /^[a-z][a-z0-9-]{0,40}$/.test(name)).slice(0, 10) : [];
        definitions.set(type, { ...definition, fields });
      }
    }
    const controller = new AbortController();
    let sequenceOfBlocks = 0;
    let preview = Boolean(options.readonly);
    const history = [];
    const future = [];
    let editing = null;
    const prefix = 'sk-block-' + ++sequence + '-';

    function makeBlock(input = {}) {
      const type = definitions.has(input.type) ? input.type : 'paragraph';
      const definition = definitions.get(type);
      return {
        id: prefix + ++sequenceOfBlocks,
        type,
        text: typeof input.text === 'string' ? input.text.slice(0, 4000) : '',
        settings: Object.fromEntries((definition.fields || []).map((name) => [
          name, typeof input.settings?.[name] === 'string' ? input.settings[name].slice(0, 300) : '',
        ])),
      };
    }

    let blocks = (Array.isArray(options.blocks) ? options.blocks : Array.from(list.children, (child) => ({
      type: child.dataset.blockType, text: child.textContent.trim(),
    }))).slice(0, 100).filter((block) => block && typeof block === 'object').map(makeBlock);
    const snapshots = () => blocks.map((block) => ({ ...block, settings: { ...block.settings } }));
    const exportValue = () => snapshots().map(({ type, text, settings }) => ({ type, text, settings }));

    function validate() {
      const errors = [];
      blocks.forEach((block, index) => {
        if (!block.text.trim()) errors.push(`Block ${index + 1} is empty.`);
        const definition = definitions.get(block.type);
        if (definition.validate) {
          try {
            const message = definition.validate({ ...block, settings: { ...block.settings } });
            if (typeof message === 'string' && message) errors.push(message.slice(0, 180));
          } catch (_) { errors.push(`Block ${index + 1} could not be validated.`); }
        }
      });
      return errors;
    }

    function announce(message) {
      const errors = validate();
      status.textContent = message + (errors.length ? ' ' + errors[0] : '');
    }

    function publish() {
      root.dispatchEvent(new CustomEvent('sk:block-change', {
        bubbles: true, detail: { blocks: exportValue(), errors: validate() },
      }));
    }

    function remember() {
      history.push(snapshots());
      if (history.length > 30) history.shift();
      future.length = 0;
    }

    function actionButton(action, text, accessibleName) {
      const button = element('button', text);
      button.type = 'button';
      button.className = 'sk-button';
      button.dataset.skBlockAction = action;
      button.dataset.variant = 'secondary';
      if (accessibleName) button.setAttribute('aria-label', accessibleName);
      return button;
    }

    function field(label, id, value, name, multiline = false) {
      const container = element('div');
      const title = element('label', label);
      title.htmlFor = id;
      const input = element(multiline ? 'textarea' : 'input');
      input.id = id;
      input.value = value;
      input.maxLength = multiline ? 4000 : 300;
      input.className = multiline ? 'sk-textarea' : 'sk-text-input';
      input.dataset.skBlockField = name;
      if (multiline) input.rows = 3;
      container.append(title, input);
      return container;
    }

    function refreshButtons() {
      toolbar.querySelector('[data-sk-block-action="undo"]').disabled = preview || !history.length;
      toolbar.querySelector('[data-sk-block-action="redo"]').disabled = preview || !future.length;
      toolbar.querySelector('[data-sk-block-action="add"]').disabled = preview || blocks.length >= 100;
      toolbar.querySelector('[data-sk-block-action="preview"]').setAttribute('aria-pressed', String(preview));
      select.disabled = preview;
    }

    function render(focusId) {
      editing = null;
      const rows = blocks.map((block, index) => {
        const row = element('li');
        row.dataset.skBlock = block.id;
        const definition = definitions.get(block.type);
        if (preview) {
          try {
            const rendered = definition.render({ ...block, settings: { ...block.settings } });
            if (rendered instanceof Node) row.append(rendered);
            else row.textContent = block.text;
          } catch (_) { row.textContent = block.text; }
          if (block.type === 'quote' && block.settings.attribution) row.append(element('p', block.settings.attribution));
          return row;
        }
        const moveUp = actionButton('up', 'Move up', `Move block ${index + 1} up`);
        const moveDown = actionButton('down', 'Move down', `Move block ${index + 1} down`);
        moveUp.disabled = index === 0;
        moveDown.disabled = index === blocks.length - 1;
        const actions = element('div');
        actions.className = 'sk-block-editor__actions';
        actions.append(moveUp, moveDown, actionButton('duplicate', 'Duplicate', `Duplicate block ${index + 1}`), actionButton('remove', 'Remove', `Remove block ${index + 1}`));
        row.append(element('h3', `${index + 1}. ${definition.label}`), field('Content for block ' + (index + 1), block.id, block.text, 'text', true));
        for (const [key, value] of Object.entries(block.settings)) row.append(field(key, block.id + '-' + key, value, key));
        row.append(actions);
        return row;
      });
      list.replaceChildren(...rows);
      refreshButtons();
      if (focusId) rows.find((row) => row.dataset.skBlock === focusId)?.querySelector('textarea')?.focus();
    }

    const signal = controller.signal;
    for (const [key, definition] of definitions) {
      const option = element('option', definition.label);
      option.value = key;
      select.append(option);
    }
    list.addEventListener('input', (event) => {
      const input = event.target.closest('[data-sk-block-field]');
      const row = input?.closest('[data-sk-block]');
      const block = row && blocks.find((record) => record.id === row.dataset.skBlock);
      if (!block || preview) return;
      if (editing !== input) {
        remember();
        editing = input;
      }
      const property = input.dataset.skBlockField;
      if (property === 'text') block.text = input.value.slice(0, 4000);
      else if (Object.hasOwn(block.settings, property)) block.settings[property] = input.value.slice(0, 300);
      refreshButtons();
      publish();
    }, { signal });
    list.addEventListener('focusout', () => { editing = null; }, { signal });
    root.addEventListener('click', (event) => {
      const button = event.target.closest('[data-sk-block-action]');
      if (!button || button.closest('.sk-block-editor') !== root) return;
      const action = button.dataset.skBlockAction;
      if (action === 'preview' && !options.readonly) {
        preview = !preview;
        render();
        announce(preview ? 'Read-only preview.' : 'Editing enabled.');
        return;
      }
      if (preview) return;
      let focus;
      if (action === 'undo' && history.length) {
        future.push(snapshots());
        blocks = history.pop();
      } else if (action === 'redo' && future.length) {
        history.push(snapshots());
        blocks = future.pop();
      } else if (action === 'add' && blocks.length < 100) {
        remember();
        const block = makeBlock({ type: select.value });
        blocks.push(block);
        focus = block.id;
      } else {
        const id = button.closest('[data-sk-block]')?.dataset.skBlock;
        const index = blocks.findIndex((block) => block.id === id);
        if (index < 0) return;
        const block = blocks[index];
        const destination = action === 'up' ? index - 1 : index + 1;
        if (action === 'remove') {
          remember();
          blocks.splice(index, 1);
          focus = blocks[index]?.id ?? blocks.at(-1)?.id;
        } else if (action === 'duplicate' && blocks.length < 100) {
          remember();
          const duplicate = makeBlock(block);
          blocks.splice(index + 1, 0, duplicate);
          focus = duplicate.id;
        } else if (['up', 'down'].includes(action) && destination >= 0 && destination < blocks.length) {
          remember();
          blocks.splice(index, 1);
          blocks.splice(destination, 0, block);
          focus = block.id;
        } else return;
      }
      render(focus);
      if (!blocks.length) select.focus();
      announce(`${blocks.length} blocks.`);
      publish();
    }, { signal });
    toolbar.hidden = Boolean(options.readonly);
    render();

    const cleanup = () => {
      if (instances.get(root) !== cleanup) return;
      controller.abort();
      toolbar.hidden = true;
      list.replaceChildren(...original);
      select.replaceChildren();
      status.textContent = '';
      instances.delete(root);
    };
    cleanup.serialize = exportValue;
    cleanup.validate = validate;
    instances.set(root, cleanup);
    return cleanup;
  };
})(window, document);

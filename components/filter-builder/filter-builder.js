(function (window, document) {
  'use strict';

  const instances = new WeakMap();
  const identifier = /^[a-z][a-z0-9-]*$/;
  const operators = new Map([
    ['contains', ['Contains', 'text']],
    ['equals', ['Equals', 'text', 'number', 'choice']],
    ['not-equals', ['Does not equal', 'text', 'number', 'choice']],
    ['greater-than-or-equal', ['At least', 'number']],
    ['less-than-or-equal', ['At most', 'number']],
    ['is-empty', ['Is empty', 'text']],
  ]);
  const validKind = (kind) => ['text', 'number', 'choice'].includes(kind);

  function node(tag, attrs = {}, text) {
    const element = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function button(text, action) {
    return node('button', { type: 'button', class: 'sk-button', 'data-variant': 'secondary', 'data-filter-action': action }, text);
  }

  function select(label, hook, options, value) {
    const wrapper = node('label', { class: 'sk-select' }, label);
    const control = node('select', { [hook]: '' });
    for (const [key, title] of options) control.append(node('option', { value: key }, title));
    if (value !== undefined) control.value = value;
    wrapper.append(control);
    return wrapper;
  }

  function declaredFields(template) {
    return Array.from(template?.content.querySelectorAll('[data-field]') || [], (field) => ({
      id: field.dataset.field,
      label: Array.from(field.childNodes).filter((child) => child.nodeType === 3).map((child) => child.textContent).join('').trim(),
      type: field.dataset.type,
      operators: field.dataset.operators?.trim().split(/\s+/),
      choices: Array.from(field.querySelectorAll('[data-choice]'), (choice) => [choice.dataset.choice, choice.textContent.trim()]),
    }));
  }

  function validateFields(fields) {
    if (!Array.isArray(fields) || !fields.length || fields.length > 100) throw new Error('Provide between 1 and 100 filter fields.');
    const result = new Map();
    for (const field of fields) {
      if (typeof field?.id !== 'string' || !identifier.test(field.id) || result.has(field.id) ||
        typeof field.label !== 'string' || !field.label.trim() || !validKind(field.type) ||
        !Array.isArray(field.operators) || !field.operators.length ||
        new Set(field.operators).size !== field.operators.length ||
        !field.operators.every((operator) => operators.get(operator)?.slice(1).includes(field.type))) {
        throw new Error('Invalid filter field or operator configuration.');
      }
      let choices = [];
      if (field.type === 'choice') {
        if (!Array.isArray(field.choices) || !field.choices.length || field.choices.length > 100 ||
          !field.choices.every((item) => Array.isArray(item) && item.length === 2 &&
            typeof item[0] === 'string' && item[0].trim() && typeof item[1] === 'string' && item[1].trim()) ||
          new Set(field.choices.map(([key]) => key)).size !== field.choices.length) throw new Error('Invalid filter choices.');
        choices = field.choices.map((item) => [...item]);
      }
      result.set(field.id, { label: field.label, type: field.type, operators: [...field.operators], choices });
    }
    return result;
  }

  function initialize(root, options = {}) {
    if (instances.has(root)) return instances.get(root);
    const editor = root.querySelector('[data-sk-filter-editor]');
    const fallback = root.querySelector('[data-sk-filter-fallback]');
    const status = root.querySelector('[data-sk-filter-status]');
    const hidden = root.querySelector('[data-sk-filter-value]');
    if (!editor || !fallback || !status || !hidden) return () => {};

    const fields = validateFields(options.fields ?? declaredFields(root.querySelector('[data-sk-filter-fields]')));
    const maxDepth = options.maxDepth ?? 4;
    const maxItems = options.maxItems ?? 40;
    if (!Number.isSafeInteger(maxDepth) || maxDepth < 0 || maxDepth > 12 ||
      !Number.isSafeInteger(maxItems) || maxItems < 1 || maxItems > 250) throw new Error('Unsupported filter limits.');

    const defaultField = fields.keys().next().value;
    const output = root.querySelector('[data-sk-filter-output]');
    const controls = Array.from(root.querySelectorAll('[data-sk-filter-controls]'));
    const form = root.closest('form');
    const initialElements = [editor, fallback, status, ...controls].map((element) => [element, element.hidden]);
    const initialStatus = status.textContent;
    const initialOutput = output?.textContent;
    const initialValue = hidden.value;
    const initialDisabled = hidden.disabled;
    const abort = new AbortController();
    let errorControl = null;

    function emptyGroup() { return { kind: 'group', combinator: 'and', children: [] }; }
    function blankRule() {
      return { kind: 'rule', field: defaultField, operator: fields.get(defaultField).operators[0], value: null };
    }

    function normalize(input) {
      let count = 0;
      function visit(record, depth) {
        if (depth > maxDepth || ++count > maxItems + 1) throw new Error('Filter exceeds its group or item limit.');
        if (record?.kind === 'group') {
          if (!['and', 'or'].includes(record.combinator) || !Array.isArray(record.children)) throw new Error('Invalid filter group.');
          if (record.children.length > maxItems) throw new Error('Filter exceeds its group or item limit.');
          return { kind: 'group', combinator: record.combinator, children: record.children.map((child) => visit(child, depth + Number(child?.kind === 'group'))) };
        }
        const field = fields.get(record?.field);
        if (record?.kind !== 'rule' || !field || !field.operators.includes(record.operator)) throw new Error('Invalid filter condition.');
        const value = record.operator === 'is-empty' ? null : record.value;
        if (value !== null && (field.type === 'number' ? typeof value !== 'number' || !Number.isFinite(value)
          : typeof value !== 'string' || value.length > 500 ||
          (field.type === 'choice' && !field.choices.some(([key]) => key === value)))) throw new Error('Invalid filter value.');
        return { kind: 'rule', field: record.field, operator: record.operator, value };
      }
      if (input?.kind !== 'group') throw new Error('The filter must start with a group.');
      return visit(input, 0);
    }

    const initial = normalize(options.value ?? (initialValue ? JSON.parse(initialValue) : emptyGroup()));

    function operatorField(field, value) {
      return select('Operator', 'data-filter-operator', field.operators.map((id) => [id, operators.get(id)[0]]), value);
    }

    function valueField(field, operator, value) {
      if (operator === 'is-empty') return null;
      if (field.type === 'choice') {
        return select('Value', 'data-filter-value', [['', 'Choose a value'], ...field.choices], value ?? '');
      }
      const wrapper = node('label', { class: 'sk-text-input' }, 'Value');
      const input = node('input', { type: field.type, 'data-filter-value': '' });
      if (field.type === 'number') input.step = 'any';
      else input.maxLength = 500;
      if (value !== null) input.value = String(value);
      wrapper.append(input);
      return wrapper;
    }

    function rule(record) {
      const field = fields.get(record.field);
      const container = node('fieldset', { class: 'sk-filter-builder__rule', 'data-filter-rule': '' });
      container.append(
        node('legend', {}, 'Condition'),
        select('Field', 'data-filter-field', [...fields].map(([id, definition]) => [id, definition.label]), record.field),
        operatorField(field, record.operator),
      );
      const operand = valueField(field, record.operator, record.value);
      if (operand) container.append(operand);
      container.append(button('Remove condition', 'remove'));
      return container;
    }

    function group(record, depth) {
      const container = node('fieldset', { class: 'sk-filter-builder__group', 'data-filter-group': String(depth) });
      const items = node('div', { class: 'sk-filter-builder__items', 'data-filter-items': '' });
      const actions = node('div', { class: 'sk-filter-builder__actions' });
      for (const child of record.children) items.append(child.kind === 'group' ? group(child, depth + 1) : rule(child));
      actions.append(button('Add condition', 'add-rule'), button('Add group', 'add-group'));
      if (depth) actions.append(button('Remove group', 'remove'));
      container.append(node('legend', {}, depth ? 'Filter group' : 'Conditions'),
        select('Match', 'data-filter-combinator', [['and', 'All conditions (AND)'], ['or', 'Any condition (OR)']], record.combinator),
        items, actions);
      return container;
    }

    const direct = (parent, hook) => parent.querySelector(`:scope > label > [${hook}]`);
    function read(groupElement) {
      const items = Array.from(groupElement.querySelector(':scope > [data-filter-items]').children);
      const children = items.map((item) => {
        if (item.hasAttribute('data-filter-group')) return read(item);
        const fieldId = direct(item, 'data-filter-field').value;
        const field = fields.get(fieldId);
        const operator = direct(item, 'data-filter-operator').value;
        const control = direct(item, 'data-filter-value');
        const missing = control && !control.value.trim();
        let value = missing || !control ? null : control.value;
        if (field.type === 'number' && control && !missing) value = control.valueAsNumber;
        if (control && (missing || !control.validity.valid || (field.type === 'number' && !Number.isFinite(value)))) {
          control.setAttribute('aria-invalid', 'true');
          errorControl ??= control;
        } else control?.removeAttribute('aria-invalid');
        return { kind: 'rule', field: fieldId, operator, value };
      });
      if (Number(groupElement.dataset.filterGroup) && !children.length) {
        errorControl ??= groupElement.querySelector(':scope > .sk-filter-builder__actions > [data-filter-action="remove"]');
      }
      return { kind: 'group', combinator: direct(groupElement, 'data-filter-combinator').value, children };
    }

    function synchronize(announce = false) {
      errorControl = null;
      const current = read(editor.firstElementChild);
      const remaining = maxItems + 1 - editor.querySelectorAll('[data-filter-rule], [data-filter-group]').length;
      for (const add of editor.querySelectorAll('[data-filter-action="add-rule"], [data-filter-action="add-group"]')) {
        const nesting = Number(add.closest('[data-filter-group]').dataset.filterGroup);
        add.disabled = remaining <= 0 || (add.dataset.filterAction === 'add-group' && (nesting >= maxDepth || remaining < 2));
      }
      const valid = !errorControl;
      hidden.disabled = !valid;
      hidden.value = valid ? JSON.stringify(current) : '';
      if (announce) {
        status.textContent = valid ? 'Filters ready to apply.' : 'Enter a value for every condition and add a condition to each nested group.';
        root.dispatchEvent(new CustomEvent('sk:filter-builder:change', { bubbles: true, detail: { valid, filter: valid ? JSON.parse(hidden.value) : null } }));
      }
      return valid;
    }

    function apply() {
      if (!synchronize()) {
        status.textContent = 'Enter a value for every condition and add a condition to each nested group.';
        errorControl.focus();
        return false;
      }
      const filter = JSON.parse(hidden.value);
      if (output) output.textContent = JSON.stringify(filter, null, 2);
      status.textContent = 'Filter definition applied.';
      root.dispatchEvent(new CustomEvent('sk:filter-builder:apply', { bubbles: true, detail: { filter } }));
      return true;
    }

    editor.replaceChildren(group(initial, 0));
    editor.hidden = false;
    fallback.hidden = true;
    status.hidden = false;
    controls.forEach((control) => { control.hidden = false; });

    editor.addEventListener('change', (event) => {
      const control = event.target;
      const parent = control.closest('[data-filter-rule]');
      if (parent && (control.hasAttribute('data-filter-field') || control.hasAttribute('data-filter-operator'))) {
        const field = fields.get(direct(parent, 'data-filter-field').value);
        if (control.hasAttribute('data-filter-field')) direct(parent, 'data-filter-operator').parentElement.replaceWith(operatorField(field));
        const operator = direct(parent, 'data-filter-operator').value;
        direct(parent, 'data-filter-value')?.parentElement.remove();
        const operand = valueField(field, operator, null);
        if (operand) parent.insertBefore(operand, parent.lastElementChild);
      }
      synchronize(true);
    }, { signal: abort.signal });
    editor.addEventListener('input', (event) => {
      if (event.target.matches('input[data-filter-value]')) synchronize();
    }, { signal: abort.signal });

    root.addEventListener('click', (event) => {
      const target = event.target.closest('button');
      if (!target || target.disabled || !root.contains(target)) return;
      if (target.hasAttribute('data-sk-filter-apply')) {
        apply();
      } else if (target.hasAttribute('data-sk-filter-reset')) {
        editor.replaceChildren(group(initial, 0));
        if (output) output.textContent = initialOutput;
        synchronize(true);
      } else if (target.hasAttribute('data-filter-action') && editor.contains(target)) {
        const action = target.dataset.filterAction;
        const groupElement = target.closest('[data-filter-group]');
        const items = groupElement.querySelector(':scope > [data-filter-items]');
        if (action === 'remove') {
          const removed = target.closest('[data-filter-rule], [data-filter-group]');
          const parentGroup = removed.parentElement.closest('[data-filter-group]');
          removed.remove();
          const next = parentGroup.querySelector(':scope > .sk-filter-builder__actions > [data-filter-action="add-rule"]');
          synchronize(true);
          next.focus();
        } else if (action === 'add-rule' || action === 'add-group') {
          const created = action === 'add-rule' ? rule(blankRule()) : group(emptyGroup(), Number(groupElement.dataset.filterGroup) + 1);
          items.append(created);
          synchronize(true);
          created.querySelector('select').focus();
        }
      }
    }, { signal: abort.signal });
    form?.addEventListener('submit', (event) => {
      if (!apply()) event.preventDefault();
    }, { signal: abort.signal });

    const dispose = () => {
      if (abort.signal.aborted) return;
      abort.abort();
      editor.replaceChildren();
      for (const [element, wasHidden] of initialElements) element.hidden = wasHidden;
      status.textContent = initialStatus;
      if (output) output.textContent = initialOutput;
      hidden.value = initialValue;
      hidden.disabled = initialDisabled;
      instances.delete(root);
    };
    dispose.value = () => !abort.signal.aborted && synchronize() ? JSON.parse(hidden.value) : null;
    dispose.setValue = (value) => {
      if (abort.signal.aborted) return;
      const replacement = normalize(value);
      editor.replaceChildren(group(replacement, 0));
      synchronize(true);
    };
    instances.set(root, dispose);
    synchronize();
    return dispose;
  }

  const modules = window.SiteKitModules ||= Object.create(null);
  modules['filter-builder'] = initialize;
})(window, document);

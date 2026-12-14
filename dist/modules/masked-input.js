(function () {
  'use strict';
  const modules = window.SiteKitModules ||= {};
  const instances = new WeakMap();
  const tests = { '#': /^\p{Nd}$/u, A: /^\p{L}$/u, '*': /^[\p{L}\p{Nd}]$/u };

  modules['masked-input'] = function (root) {
    if (instances.has(root)) return instances.get(root);
    const input = root.querySelector('input[type=text][name]');
    const error = root.querySelector('[data-mask-error]');
    if (!input?.name || !error) throw new TypeError('Masked Input needs a named text field and validation status.');
    const pattern = Array.from(root.dataset.mask || '');
    if (pattern.length > 128) throw new RangeError('Mask length may not exceed 128 characters.');
    const tokens = [];
    for (let index = 0; index < pattern.length; index++) {
      const character = pattern[index];
      if (character === '\\' && index + 1 === pattern.length) throw new RangeError('Mask ends with an incomplete escape.');
      if (character === '\\') tokens.push({ literal: pattern[++index] });
      else if (tests[character]) tokens.push({ test: tests[character] });
      else tokens.push({ literal: character });
    }
    const count = tokens.filter(token => token.test).length;
    if (!count) throw new RangeError('Mask needs at least one placeholder.');
    if (input.maxLength >= 0 && input.maxLength < tokens.length) throw new RangeError('maxlength must accommodate the formatted mask.');

    function format(source, cursor = source.length) {
      const characters = Array.from(source).slice(0, 512);
      let rendered = '';
      let unformatted = '';
      let index = 0;
      let offset = 0;
      let nextCursor = 0;
      const stops = [];
      for (const [position, token] of tokens.entries()) {
        if (token.literal) {
          if (characters[index] === token.literal) offset += characters[index++].length;
          if (index < characters.length && (unformatted || source.includes(token.literal))) {
            rendered += token.literal;
            if (offset <= cursor) nextCursor = rendered.length;
          }
          continue;
        }
        let accepted;
        const delimiter = tokens.slice(position + 1).find(next => next.literal)?.literal;
        if (delimiter && characters[index] === delimiter) continue;
        while (index < characters.length) {
          if (delimiter && characters[index] === delimiter) break;
          const character = characters[index++];
          offset += character.length;
          if (token.test.test(character)) { accepted = character; break; }
        }
        if (accepted === undefined) {
          if (delimiter && characters[index] === delimiter) continue;
          break;
        }
        stops.push({ before: rendered.length, after: rendered.length + accepted.length });
        rendered += accepted;
        unformatted += accepted;
        if (offset <= cursor) nextCursor = rendered.length;
      }
      return { rendered, unformatted, nextCursor, stops };
    }

    const before = { name: input.name, pattern: input.getAttribute('pattern'), error: error.textContent,
      invalid: input.validity.customError ? input.validationMessage : '' };
    const value = document.createElement('input');
    value.type = 'hidden';
    value.name = before.name;
    if (input.hasAttribute('form')) value.setAttribute('form', input.getAttribute('form'));
    input.removeAttribute('name');
    input.removeAttribute('pattern');
    root.append(value);

    const life = new AbortController();
    const listen = (element, event, handler) => element?.addEventListener(event, handler, { signal: life.signal });
    const editable = () => !input.readOnly && !input.matches(':disabled');
    function sync(moveCursor = false) {
      const outcome = format(input.value, input.selectionStart);
      if (input.value !== outcome.rendered) {
        input.value = outcome.rendered;
        if (moveCursor) input.setSelectionRange(outcome.nextCursor, outcome.nextCursor);
      }
      const size = Array.from(outcome.unformatted).length;
      const message = size > 0 && size < count ? 'Complete the required format.' : '';
      input.setCustomValidity(message || before.invalid);
      if (error.textContent !== message) error.textContent = message;
      value.value = outcome.unformatted;
      value.disabled = input.matches(':disabled');
    }
    const observer = new MutationObserver(() => { value.disabled = input.matches(':disabled'); });
    observer.observe(input, { attributes: true, attributeFilter: ['disabled'] });
    function replace(from, to, text) {
      input.setRangeText(text, from, to, 'end');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    listen(input, 'input', event => { if (editable() && !event.isComposing) sync(true); });
    listen(input, 'compositionend', () => { if (editable()) sync(true); });
    listen(input, 'beforeinput', event => {
      if (!editable() || event.isComposing || input.selectionStart !== input.selectionEnd) return;
      const backward = event.inputType === 'deleteContentBackward';
      if (!backward && event.inputType !== 'deleteContentForward') return;
      const cursor = input.selectionStart;
      const { stops } = format(input.value);
      const editableCharacter = backward
        ? stops.findLast(stop => stop.after <= cursor)
        : stops.find(stop => stop.before >= cursor);
      if (!editableCharacter || (backward ? editableCharacter.after === cursor : editableCharacter.before === cursor)) return;
      event.preventDefault();
      replace(editableCharacter.before, editableCharacter.after, '');
    });
    listen(input, 'paste', event => {
      if (!editable() || !event.clipboardData) return;
      event.preventDefault();
      replace(input.selectionStart, input.selectionEnd, event.clipboardData.getData('text').slice(0, 512));
    });
    listen(input.form, 'reset', () => {
      queueMicrotask(() => { if (!life.signal.aborted) sync(); });
    });
    sync();
    function dispose() {
      if (instances.get(root) !== dispose) return;
      instances.delete(root);
      life.abort();
      observer.disconnect();
      value.remove();
      input.name = before.name;
      if (before.pattern !== null) input.setAttribute('pattern', before.pattern);
      input.setCustomValidity(before.invalid);
      error.textContent = before.error;
    }
    instances.set(root, dispose);
    return dispose;
  };
})();

(function () {
  'use strict';

  const instances = new WeakMap();
  const modules = window.SiteKitModules ||= {};

  modules.wizard = function (form, { include, submit } = {}) {
    if (instances.has(form)) return instances.get(form);
    const stages = [...form.querySelectorAll(':scope > fieldset[data-wizard-stage]')];
    const steps = [...form.querySelectorAll(':scope > [data-wizard-progress] > [data-wizard-step]')];
    const controls = form.querySelector(':scope > [data-wizard-controls]');
    const back = controls?.querySelector('[data-wizard-back]');
    const next = controls?.querySelector('[data-wizard-next]');
    const finish = controls?.querySelector('[type=submit]');
    const status = form.querySelector(':scope > [data-wizard-status]');
    if (!stages.length || !back || !next || !finish || !status) throw new TypeError('Wizard requires stages, navigation controls and a status element.');

    const keys = stages.map(stage => stage.dataset.wizardStage);
    if (keys.some(key => !key) || new Set(keys).size !== keys.length ||
        steps.length !== keys.length || steps.some((step, index) => step.dataset.wizardStep !== keys[index])) {
      throw new TypeError('Wizard requires one ordered progress item for every uniquely keyed stage.');
    }
    const stageState = new Map(stages.map(stage => [stage, { hidden: stage.hidden, disabled: stage.disabled }]));
    const summaries = [...form.querySelectorAll('[data-wizard-summary]')];
    const review = [...form.querySelectorAll('[data-wizard-review]')];
    const reviewText = review.map(field => field.textContent);
    const originalStatus = status.textContent;
    const tracked = [...steps, ...summaries, back, next, finish, controls, form].map(element => ({
      element,
      attributes: ['hidden', 'data-current', 'data-complete', 'aria-current', 'aria-busy', 'aria-disabled', 'novalidate']
        .map(name => [name, element.getAttribute(name)]),
    }));

    const lifetime = new AbortController();
    const listen = (element, name, handler) => element.addEventListener(name, handler, { signal: lifetime.signal });
    let current = stages[0];
    let available;
    let pending = false;

    function compute() {
      const data = new FormData(form);
      available = stages.filter((stage, index) => {
        if (index === 0) return true;
        const condition = stage.dataset.wizardWhen;
        const matches = !condition || data.getAll(condition).some(value => typeof value === 'string' && value !== '');
        return matches && (!include || include(keys[index], data) !== false);
      });
      if (!available.includes(current)) {
        const previousIndex = stages.indexOf(current);
        current = available.findLast(stage => stages.indexOf(stage) < previousIndex) || available[0];
      }
    }

    function render({ focus = false, notify = false } = {}) {
      const index = available.indexOf(current);
      for (const [position, stage] of stages.entries()) {
        const availableIndex = available.indexOf(stage);
        stage.hidden = stage !== current;
        stage.disabled = stageState.get(stage).disabled || availableIndex < 0;
        const step = steps[position];
        step.hidden = availableIndex < 0;
        step.toggleAttribute('data-current', stage === current);
        step.toggleAttribute('data-complete', availableIndex >= 0 && availableIndex < index);
        if (stage === current) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      }

      back.hidden = index === 0;
      next.hidden = index === available.length - 1;
      finish.hidden = !next.hidden;
      for (const summary of summaries) summary.hidden = false;
      if (review.length) {
        const data = new FormData(form);
        for (const field of review) {
          const values = data.getAll(field.dataset.wizardReview).filter(value => typeof value === 'string' && value !== '');
          field.textContent = values.length ? values.join(', ') : 'Not provided';
        }
      }
      if (focus) current.querySelector(':scope > legend[tabindex]')?.focus();
      if (notify) {
        form.dispatchEvent(new CustomEvent('sitekit:wizardchange', {
          bubbles: true, detail: { stage: current.dataset.wizardStage, index, total: available.length },
        }));
      }
    }

    function invalid(stage) {
      return [...stage.elements].find(control => control.willValidate && !control.validity.valid);
    }

    function move(offset) {
      if (pending) return;
      compute();
      const index = available.indexOf(current);
      const target = available[index + offset];
      if (!target) return;
      const field = offset > 0 && invalid(current);
      if (field) {
        render();
        field.focus();
        field.reportValidity();
        return;
      }
      current = target;
      status.textContent = '';
      render({ focus: true, notify: true });
    }

    function busy(value) {
      pending = value;
      controls.setAttribute('aria-busy', String(value));
      for (const button of [back, next, finish]) button.setAttribute('aria-disabled', String(value));
    }

    compute();
    form.noValidate = true;
    render();

    listen(back, 'click', () => move(-1));
    listen(next, 'click', () => move(1));
    listen(form, 'change', () => {
      if (pending) return;
      const before = current;
      const previous = available;
      compute();
      const changed = available.length !== previous.length || available.some((stage, index) => previous[index] !== stage);
      render({ focus: current !== before, notify: current !== before || changed });
    });
    listen(form, 'submit', async event => {
      event.preventDefault();
      if (pending) return;
      compute();
      if (current !== available.at(-1)) { move(1); return; }
      for (const stage of available) {
        const field = invalid(stage);
        if (!field) continue;
        current = stage;
        render({ notify: true });
        field.focus();
        field.reportValidity();
        return;
      }

      const data = new FormData(form, event.submitter || undefined);
      if (!submit) {
        status.textContent = 'The form is ready for submission.';
        form.dispatchEvent(new CustomEvent('sitekit:wizardsubmit', { detail: { formData: data, submitter: event.submitter } }));
        return;
      }
      busy(true);
      status.textContent = 'Submitting…';
      try {
        await submit(data, { signal: lifetime.signal, submitter: event.submitter });
        if (!lifetime.signal.aborted) status.textContent = 'Submitted.';
      } catch {
        if (!lifetime.signal.aborted) status.textContent = 'Submission failed. Try again.';
      } finally {
        if (!lifetime.signal.aborted) busy(false);
      }
    });

    function dispose() {
      if (instances.get(form) !== dispose) return;
      instances.delete(form);
      lifetime.abort();
      for (const [stage, state] of stageState) {
        stage.hidden = state.hidden;
        stage.disabled = state.disabled;
      }
      for (const { element, attributes } of tracked) {
        for (const [name, value] of attributes) {
          if (value === null) element.removeAttribute(name);
          else element.setAttribute(name, value);
        }
      }
      for (const [index, field] of review.entries()) field.textContent = reviewText[index];
      status.textContent = originalStatus;
    }
    instances.set(form, dispose);
    return dispose;
  };
})();

# Wizard

Use Wizard for a form with several related stages and a final review. Use a single [Form](../form/form.md) when all fields fit comfortably on one screen. Use [Progress Indicator](../progress-indicator/progress-indicator.md) alone for read-only progress.

## Use

Start with the [copyable example](example.html) and load `dist/sitekit.css`. Author a single `form` and name it. Stages are direct `fieldset` children with unique `data-wizard-stage` keys and a direct, visible `legend` and `tabindex="-1"` on each fieldset for focus. A direct `data-wizard-progress` list has one keyed `data-wizard-step` in the same order. Include a controls wrapper with Back, Next and a real submit button, plus a direct concise live-status element. Back and Next start hidden so the native form can be filled and submitted in document order.

Before enhancement, every fieldset is visible. Configure the form action and server-side rules for this fallback. The example shows local markup; configure its submission destination before using it with real information. The library does not navigate or send data by itself.

```html
<script src="./sitekit/modules/wizard.js"></script>
<script>
  const form = document.querySelector('.sk-wizard');
  const removeWizard = SiteKitModules.wizard(form, {
    submit: (data, { signal }) => saveVisitRequest(data, { signal })
  });
</script>
```

`saveVisitRequest` is an application function. Its successful resolution acknowledges submission. If omitted, Wizard dispatches a local `sitekit:wizardsubmit` event on the form with `detail.formData` and `detail.submitter`. It does not dispatch a successful submission status.

## Navigation, conditions and review

Tab follows the current native form controls. Next checks the active fieldset using native validation and moves focus to the next named stage if it passes. Back retains entered values. The progress list announces its current step via `aria-current="step"`. It carries no clickable navigation. A bubbling `sitekit:wizardchange` event reports `{ stage, index, total }` with a zero-based index.

Keep the first stage unconditional. Add `data-wizard-when="field-name"` to later stages to require a nonempty successful value from a preceding control such as a checkbox. The optional synchronous `include(stageKey, formData)` callback can exclude other stages by returning false. Prefer decisions based on earlier steps and ordinary form data. Excluded fieldsets are disabled and removed from submission and progress. Their values remain in the form if the branch becomes applicable again. Update a controlling field through normal input or dispatch a `change` event after a programmatic change.

An optional review summary with `data-wizard-summary` contains `data-wizard-review="field-name"` outputs. Wizard copies successful string values as text and joins repeated values using a comma. Keep the field list explicit and omit passwords or other sensitive values. File contents are never shown by the review. On final submit, the module validates every included stage and returns the user to the first invalid field.

During a consumer submission, duplicate activation is ignored and the current status is displayed. A rejection allows retry without destroying fields. Dispose to remove listeners, abort the consumer's supplied signal and restore the original sections and affordances. Repeated initialization returns the existing disposer. No styles or application state are shared between instances.

## Responsive and compatibility notes

Stages, controls and progress wrap in reading order and inherit theme tokens. The native one-page form remains usable with no optional module. Remote validation, deep-link routing, conditional expressions beyond the documented check, and server submission belong to the consumer. See the [schema](wizard.schema.json). [W3C multi-page forms guidance](https://www.w3.org/WAI/tutorials/forms/multi-page/)

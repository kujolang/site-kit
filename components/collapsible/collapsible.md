# Collapsible

Collapsible uses the browser's disclosure behavior for an independent block of optional content. Use it for details, examples, or optional form fields. Keep essential instructions visible. Use [Accordion](../accordion/accordion.md) for a stack of related disclosures.

## Basic use

Load `dist/sitekit.css` and copy the [independent example](example.html). Apply `.sk-collapsible` to a native `details`. Put the visible label in the first `summary`, then add the content under `.sk-collapsible__content`. Links, controls and nested disclosures belong in the content.

The `open` boolean attribute controls initial state. Omit it for closed disclosures. Use `data-variant="quiet"` for nested or low-emphasis disclosures, as shown in the [nested example](example-quiet.html). Both variants use theme tokens, wrap at narrow widths and retain the native disclosure marker and forced-colors behavior.

## Keyboard and external state

Tab focuses the summary. Enter and Space toggle it. The browser exposes the expanded state and hides closed content from sequential navigation. Preserve visible focus and the native semantics by leaving the summary as a native control.

SiteKit does not require a script to open or close a disclosure. An application can synchronize its state using the native `open` property and `toggle` event. The event fires after a native state change; browsers can coalesce synchronous changes. Read the current state from `open`. To mirror that state in an external label, add a `<span id="delivery-state">Closed</span>` and run the integration after the disclosure markup.

```js
function setDisclosureOpen(disclosure, open) {
  const summary = disclosure.querySelector(':scope > summary');
  if (!open && disclosure.contains(document.activeElement) && !summary.contains(document.activeElement)) {
    summary.focus({ preventScroll: true });
  }
  disclosure.open = open;
}

const disclosure = document.querySelector('.sk-collapsible');
disclosure.addEventListener('toggle', () => {
  document.querySelector('#delivery-state').textContent = disclosure.open ? 'Open' : 'Closed';
});
```

The optional status output in this integration example is application-owned. Use the browser's disclosure state for assistive technology announcements and avoid duplicating it in a live region. For a strictly controlled integration, an application may prevent the summary click's default action, decide the next state, and call the same setter. Keyboard activation dispatches that same click. Prefer native ownership when the application only needs to observe changes.

Collapsed content stays in the document. If it contains form fields that must be excluded from validation or submission while closed, manage their disabled state explicitly or place them outside the form. The component has no persistence, motion, or lock state. Keep repeated disclosures independent by omitting the native `name` grouping attribute. See the [schema](collapsible.schema.json) and the [form-content template](collapsible.html). [WAI-ARIA APG disclosure guidance](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)

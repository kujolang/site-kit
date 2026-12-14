# Calculator Panel

A form-driven calculation panel with visible assumptions, results and an optional breakdown.

## Selection

Estimate a bounded quantity using explicit numeric fields and assumptions.

Use ordinary Form for submitting data to a service or Pricing Calculator for money and itemized plans.

## Authoring

Copy the [default example](example.html) or [product example](example-product.html) into a page with SiteKit CSS. The [template](calculator-panel.html) supplies the canonical structure.

- **fields**. A named form containing labeled numeric inputs.
- **assumptions**. An explanation of the formula and conditions.
- **result**. An output and optional itemized result display.
- **feedback**. Polite validation and unsupported-configuration text.

## Optional enhancement

Load `dist/modules/calculator-panel.js` as a classic script and initialise the selected root explicitly.

```js
const dispose = SiteKitModules["calculator-panel"](document.querySelector(".sk-calculator-panel"));
// Call dispose() before removing the component.
```

Set `data-operation` to the fixed `sum` or `product` operator. Alternatively supply `calculate(values)` as an ordinary trusted consumer function. Return a finite number or text, or a record with value and up to 24 `{ label, value }` items.

## Interaction, states and fallback

The native form validates inputs and the optional module computes on submit. Supported results update an output and optional semantic breakdown. The fallback displays the calculation method and an initial result, and consumers may provide a real form target.

Native controls retain their standard keyboard interactions and the active theme’s visible focus. Labels and values wrap without requiring a framework.

## Limits and events

The module has no expression interpreter. It emits `sk:calculation` after a valid submit, with the formatted displayed value. Generic numeric mode is for ordinary estimates; use the minor-unit Pricing Calculator for monetary calculations.

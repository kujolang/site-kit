# Multi Select

Offer a bounded, searchable choice of several options. Use Tag Input for new labels and native Select when one choice is sufficient.

## Authoring and configuration

Copy the [grouped example](example.html) or the [filter and retention example](example-filterable.html) into a semantic page with SiteKit CSS. Author a named native `select[multiple]` with ordinary options, optional optgroups, and default selections. The editor uses labeled search, native checkboxes, removable selection controls and a polite status. Leave the editor hidden in source.

Add the classic script `dist/modules/multi-select.js` and initialise each root explicitly.

```js
const dispose = SiteKitModules["multi-select"](document.querySelector(".sk-multi-select"), {
  maximum: 3,
});
```

Use `data-max-selections` or the initializer's `maximum`. Without a smaller limit the maximum is 200, and the widget remains native if more than 200 options are supplied. Add `data-keywords` on native options for searchable terms that should stay out of labels. The renderer matches every typed term against names, group labels and keywords. Override `messages` when localizing status, removal, and unavailable choice text.

## Form state and interaction

The original select remains the only form value source. The browser serializes its still-selected, available options under the original field name, performs native required validation and supplies form reset. Changes to its option markup are reflected in the enhanced view. After setting `option.selected` in application code, dispatch a native `change` event to refresh. Disabled options and disabled optgroups remain unavailable. An unavailable selection remains visible but cannot be removed from enhanced controls. The app may update unavailable states in the original select.

Use native Tab and Space for options and buttons. Select matching regions applies only to visible eligible choices up to the configured limit. Clear selections removes available choices. Remove actions always keep their accessible names. Empty search and limit information is announced explicitly. The module emits native `input` and `change` plus a bubbling `sk:multi-select-change` event with `values` and a `reason` of `toggle`, `remove`, `select-visible`, `clear`, or `reset`. The detail includes selected disabled values, while native submission follows successful control rules. The initializer never performs requests or stores choices.

Use the returned cleanup before removing the root. The native select becomes visible again and preserves its current selections. Styles use the active SiteKit theme, wrap actions at narrow widths and keep full option names available.

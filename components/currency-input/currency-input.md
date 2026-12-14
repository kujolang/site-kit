# Currency Input

Use Currency Input when a form must submit an exact monetary amount. Use [Text Input](../text-input/text-input.md) for arbitrary strings and a numeric control for quantities with no currency.

Copy the [example](example.html), set the visible currency label and add the stylesheet. Use `data-currency` for the ISO currency code and optional `data-locale` for the desired input format. The currency's native decimal precision is the default. `data-precision` can select 0–12 places and `data-negative="allow"` permits negative amounts. The module accepts up to 30 integral digits and preserves authored precision without binary floating point arithmetic. Invalid extra decimal places are rejected rather than rounded.

Load the local `dist/modules/currency-input.js` script and call `SiteKitModules['currency-input']` with the component root to opt in. Use plain decimal initial values in the authored input. Use the locale's separators while editing. The enhanced field formats valid values on blur while keeping normal selection and editing on focus. Submission uses an associated hidden field with the original name and an unformatted decimal string. Changes to `disabled` remain respected. The module leaves an ordinary editable native field without JavaScript.

Provide the visible label, decimal instruction and error status shown in the example. Tab, caret movement and paste remain native. The component uses theme and focus tokens and handles large text with a contained field. Dispose to restore the single native named field and current valid decimal. Monetary calculations, limits and authoritative totals belong to the application. See the [schema](currency-input.schema.json).

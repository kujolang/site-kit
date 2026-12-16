# Permission Matrix

Use a captioned [Table](../table/table.md) to compare roles and capabilities. Static cell text should distinguish allowed, denied, inherited and mixed permissions. Identify the origin of inherited permissions and reserve editable controls for the roles and capabilities the application allows the viewer to change.

Copy the [example](example.html) and load the stylesheet. Preserve row and column headers and keep the scroll container named and keyboard reachable. The table reflows with surrounding content while preserving two-dimensional comparison. Static summaries and inherited explanations remain readable without JavaScript.

To make specific cells editable, add an authored hidden `data-permission-edit` label with a native checkbox and provide a sibling `data-permission-label` text summary. Supply stable `data-role`, `data-capability`, and current `data-permission-state` of `allowed`, `denied`, or `mixed`. Load the local `dist/modules/permission-matrix.js` script and call `SiteKitModules['permission-matrix']` with the component root. Mixed state uses the native checkbox indeterminate property. If overall state is unknown, present human-readable text.

Select a checkbox by keyboard or pointer to emit `sitekit:permissionrequest` with `{ role, capability, allowed }`. The checkbox reflects the previous authoritative state until the consumer admits the request and updates `data-permission-state`. Update the sibling summary at the same time for a consistent fallback. The consuming application owns authorization, error handling, decisions and server-side state. The module does not change or grant permissions. The returned cleanup restores the static summaries and removes its listeners. See the [schema](permission-matrix.schema.json).

## Narrow layouts

Add `data-sk-stacked` to the table and repeat each localized column heading in a `<span class="sk-permission-matrix__label" aria-hidden="true">` at the start of each body cell, including row headers. Keep the scoped headers and roles from the example so assistive technology retains the table relationships when rows stack. Tables without this opt-in scroll inside the named region.

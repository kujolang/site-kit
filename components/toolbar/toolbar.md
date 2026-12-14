# Toolbar

Group workspace controls that operators use together, such as report options, export actions and secondary links. Use Button Group for a small set of visually attached actions. Keep settings that need text entry in a form.

## Examples and options

- [Horizontal report toolbar](example.html) wraps its controls in source order.
- [Vertical report toolbar](example-vertical.html) stacks top-level groups and uses Up and Down for navigation.
- [Template](toolbar.html) shows a toggle group, an unavailable native checkbox, a separator, and a native disclosure for secondary actions.

Copy an example into a document that loads `sitekit.css`. Add `sitekit.js` with `defer` to enable roving focus. With CSS alone, native controls remain individually tabbable and the disclosure still opens. Set `data-orientation="vertical"` on the root for the vertical variant. Label the toolbar and each related group. Mark native buttons, links, checkboxes and summary triggers with `data-sk-toolbar-item`. Supply accessible names for icon-only actions and use the bundled Icon for their decoration. Keep overflow descendants outside the roving sequence so their own keyboard behavior remains native.

## Interaction and state

Tab enters the enhanced toolbar at its last focused available item. Left and Right move through a horizontal toolbar and reverse in RTL. Up and Down operate a vertical toolbar. Home and End move to the first and last available items. Enter, Space and pointer activation retain native behavior. The control group wraps at narrow widths without changing DOM order.

The toolbar manages only focus. Listen for ordinary `click` and `change` events and provide the application action and toggle state. Use native `disabled` for unavailable controls. If enabled, hidden or inert states change or markup is replaced, call `SiteKit.enhance(toolbar)` to refresh. Call `SiteKit.dispose(toolbar)` before replacing the root to restore authored `tabindex` and the original role. Leave controls that need the same arrows for their primary interaction outside this toolbar.

Compose the native choices with [Checkbox](../checkbox/checkbox.md) and actions with [Button](../button/button.md). Use the chevron from the bundled [Icon](../icon/icon.md) with the native disclosure, and use `sk-stack` when showing content below the toolbar. A plain summary remains supported for consumers using the browser’s marker. Layout and interaction reference the [WAI-ARIA Toolbar Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) and the [Radix toolbar anatomy](https://www.radix-ui.com/primitives/docs/components/toolbar).

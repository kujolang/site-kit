# Button Group

Visually attached actions with native focus order and independent button variants.

## Selection

Horizontal groups allow labels to wrap between words before moving whole actions onto another row.

Group related native buttons or present a primary action beside a distinct menu trigger.

Use a Toolbar when arrow-key movement is part of the interaction or Segmented Control for a selected mode.

## Basic and advanced implementations

Copy the markup from the [basic example](example.html) or the [advanced example](example-advanced.html) into a semantic page that loads the SiteKit stylesheet.

## Variants and configuration

- **orientation** accepts `horizontal`, `vertical`. Default `horizontal`. Set data-orientation to choose the attachment axis.

- **split** is demonstrated in the linked examples.

## Slots

- **actions**. Direct Button children. A native details element with class sk-button-group__split can wrap the secondary disclosure in a split composition.

## States and events

Button variants, disabled state, active and focus appearance are inherited from Button. The focused element paints above the adjacent border.

The component defines no custom events. Use native DOM events and the documented contracts of composed components.

## Accessibility and keyboard use

Use role="group" with a descriptive accessible name. Use native buttons for commands, links for navigation and downloads, and native disabled for unavailable controls.

Tab follows the order of enabled native actions. Enter or Space activates buttons. Enter or Space opens the native summary and Tab reaches its links.

## Responsive and theme behavior

Horizontal groups can wrap when long labels reach the available width. Vertical groups use one shared width.

Appearance uses SiteKit’s active theme tokens and native focus styling.

## JavaScript and fallback

The component requires only the core stylesheet.

Grouping and native actions work without scripts. The split action uses an independent native disclosure, which remains operable when SiteKit enhancements are unavailable or disposed.

## Dependencies

[button](../button/button.md), [segmented-control](../segmented-control/segmented-control.md).

## Limitations

The consumer implements application actions. Button Group adds no roving tabindex or selected state. Use a compact label or the vertical variant when many long actions would wrap.

## Reference

[shadcn/ui Button Group](https://ui.shadcn.com/docs/components/button-group).

# Bottom Navigation

A mobile-first row of clearly labeled destinations with safe-area spacing.

## Selection

Offer a small set of frequent, peer application destinations with icons and visible labels.

Use Sidebar or Navigation for hierarchical navigation and Button Group for commands.

## Basic and advanced implementations

Copy the markup from the [basic example](example.html) or the [advanced example](example-advanced.html) into a semantic page that loads the SiteKit stylesheet.

## Variants and configuration

- **placement** accepts `inline`, `sticky`. Default `inline`. Set data-placement="sticky" for bottom docking inside a consumer-managed scrolling shell.

## Slots

- **destinations**. List of links with visible labels, optional decorative icons and optional counters with textual meaning.

## States and events

The active destination has a tinted surface, underline, weight change and `aria-current`. Use the bundled glyph class for consistently sized icons and Badge for consumer-supplied counts with contextual text. Keep the badge alongside the label so it does not change the icon’s vertical alignment.

The component defines no custom events. Use native DOM events and the documented contracts of composed components.

## Accessibility and keyboard use

Use a uniquely named nav and an unordered list. Apply aria-current="page" to the current link. Make counts understandable without color or an icon.

Tab and Shift+Tab visit native links. Enter follows the focused destination.

## Responsive and theme behavior

Flexible items share space and wrap rather than clipping at narrow widths. Safe-area insets add padding on supported devices.

Appearance uses SiteKit’s active theme tokens and native focus styling.

## JavaScript and fallback

The component requires only the core stylesheet.

All navigation remains available as real links with scripts disabled. Icons may be inline from the bundled Tabler collection when serving via file URLs.

## Dependencies

[navigation](../navigation/navigation.md), [badge](../badge/badge.md), [icon](../icon/icon.md).

## Limitations

Keep the link count small. Sticky placement needs a bounded scroll container and enough scroll padding to keep focused content unobscured. Use a page-aware render to update aria-current. Top-level pages using edge-to-edge viewport settings should test on devices with physical insets.

## Reference

[W3C Understanding Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

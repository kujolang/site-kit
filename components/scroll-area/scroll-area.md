# Scroll Area

A keyboard-reachable native scrolling surface with optional sticky content.

## Selection

Bound a long inspection list, preserve wider tabular content, or keep a local heading visible while scrolling.

Use ordinary document scrolling for general content and avoid nested scroll regions where possible.

## Basic and advanced implementations

Copy the markup from the [basic example](example.html) or the [advanced example](example-advanced.html) into a semantic page that loads the SiteKit stylesheet.

## Variants and configuration

- **axis** accepts `vertical`, `horizontal`, `both`. Default `vertical`. Set data-axis; default is vertical when omitted.

## Slots

- **content**. Semantic content inside the scrolling region.
- **sticky**. Optional first child with class sk-scroll-area__sticky.

## States and events

Native scrollbars indicate overflow where enabled by the OS. Sticky content stays at the block start while the body scrolls.

The component defines no custom events. Use native DOM events and the documented contracts of composed components.

## Accessibility and keyboard use

Give the region a distinct accessible name with aria-label or aria-labelledby and tabindex="0" when keyboard scrolling is needed.

Focus the named region with Tab. Arrow and Page keys follow the browser’s native scrolling behavior. Tab can leave the region.

## Responsive and theme behavior

The area stays within its parent. Text wraps in vertical mode. Horizontal and bidirectional modes preserve authored wide content inside the scroll region.

Appearance uses SiteKit’s active theme tokens and native focus styling.

## JavaScript and fallback

The component requires only the core stylesheet.

Browser scrolling remains available with CSS and JavaScript disabled. Scrollbar style and visibility follow browser and OS preferences.

## Dependencies

[table](../table/table.md), [code-block](../code-block/code-block.md).

## Limitations

Set --sitekit-scroll-area-limit to a readable block size for vertical and bidirectional regions. When sticky content is used, set --sitekit-scroll-area-sticky-size to its measured block size so it never obscures a focused descendant. Native overlay scrollbars can be transient. Preserve bidirectional overflow for content whose meaning requires a two-dimensional layout.

## Reference

[W3C Understanding Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

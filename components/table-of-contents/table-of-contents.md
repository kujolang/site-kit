# Table of Contents

Nested section links for navigation within a document.

## Selection

Offer a predictable route through the sections of a long article or guide.

Use Breadcrumbs for parent pages and Navigation or Sidebar for links between pages.

## Basic and advanced implementations

Copy the markup from the [basic example](example.html) or the [advanced example](example-advanced.html) into a semantic page that loads the SiteKit stylesheet.

## Variants and configuration

- **placement** accepts `inline`, `sticky`. Default `inline`. Set data-placement="sticky" for an offset sidebar on wide screens.

## Slots

- **title**. Short visible heading naming the navigation. Reference its unique ID with aria-labelledby, or supply a nav aria-label.
- **sections**. Ordered or unordered lists of real fragment links nested to reflect document heading hierarchy.

## States and events

Use aria-current="location" on at most one link when the consumer supplies a current section. Text decoration and weight indicate the active entry.

The component defines no custom events. Use native DOM events and the documented contracts of composed components.

## Accessibility and keyboard use

Use a labeled nav, nest child lists inside parent list items, and keep visible link text aligned with target headings.

Tab follows the list, Enter follows the target. Use native anchor behavior and add tabindex="-1" to a target when consumer code moves focus there.

## Responsive and theme behavior

Nested links wrap inside the container. Sticky layout is available on wide screens and falls back to ordinary document flow on smaller screens.

Appearance uses SiteKit’s active theme tokens and native focus styling.

## JavaScript and fallback

The component requires only the core stylesheet.

All links work natively without JavaScript. Updates to current-location state are optional and consumer-owned.

## Dependencies

[navigation](../navigation/navigation.md), [breadcrumbs](../breadcrumbs/breadcrumbs.md), [heading](../heading/heading.md).

## Limitations

Provide unique destination IDs. Update or remove aria-current during section changes if tracking is needed. Keep a sticky contents region short enough for the available visible height.

## Reference

[Existing SiteKit documentation workspace](../../recipes/documentation/documentation-workspace.html).

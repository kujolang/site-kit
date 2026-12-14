# Changelog

A dated release history grouped by version and change category.

## Selection

Publish chronological software, product or operational release changes.

Use Roadmap for planned work and Timeline for general event history.

## Implementation

Copy the [default example](example.html) or the [compact example](example-compact.html) into a semantic page that loads `sitekit.css`. The [template](changelog.html) provides the canonical structure.

Set `data-layout="compact"` for the compact variation. The base layout is default.

## Composition regions

- **entries**. Ordered release entries with version headings, dates and anchored IDs.
- **categories**. Named groups such as Added, Changed or Fixed with semantic lists.
- **references**. Optional source, migration or release-note links.

## Accessibility, responsiveness and themes

Use authored native elements and preserve relationships between headings, descriptions, links and data.

Links and controls follow native focus and activation order.

Use intrinsic layout, wrapped controls and content inside the available inline dimension. The component uses semantic SiteKit tokens across supported themes.

## State and fallback

The consuming application supplies content and any authoritative state. Native HTML remains usable without JavaScript. Use ordinary events from the composed links and controls.

## Limits

Publish only real release history with stable entry IDs. Keep source links local or explicitly trusted. Apps can filter category groups using the authored data-change-category values, preserving heading order and making the unfiltered history available.

## Related components

[list](../list/list.md), [badge](../badge/badge.md), [roadmap](../roadmap/roadmap.md).

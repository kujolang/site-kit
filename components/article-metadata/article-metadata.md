# Article Metadata

A structured group of publication facts with machine-readable dates and optional editorial status.

## Selection

Show publication and update times, contributors, categories and reading estimates on an article.

Use Author Bio for a full biography and Metadata Panel for generic operational records.

## Implementation

Copy the [default example](example.html) or the [compact example](example-compact.html) into a semantic page that loads `sitekit.css`. The [template](article-metadata.html) provides the canonical structure.

Set `data-layout="compact"` for the compact variation. The base layout is inline.

## Composition regions

- **facts**. Named authored values in a description list.
- **status**. Optional editorial state written in text.

## Accessibility, responsiveness and themes

Use authored native elements and preserve relationships between headings, descriptions, links and data.

Links and controls follow native focus and activation order.

Use intrinsic layout, wrapped controls and content inside the available inline dimension. The component uses semantic SiteKit tokens across supported themes.

## State and fallback

The consuming application supplies content and any authoritative state. Native HTML remains usable without JavaScript. Use ordinary events from the composed links and controls.

## Limits

Use valid date or duration values in datetime and localize the visible date. Only render an update date or a reading estimate when the host supplies it. Editorial approval must come from the publishing workflow.

## Related components

[metadata-panel](../metadata-panel/metadata-panel.md), [author-bio](../author-bio/author-bio.md), [badge](../badge/badge.md).

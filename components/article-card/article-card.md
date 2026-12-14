# Article Card

An article teaser with a headline, excerpt, image, and editorial metadata.

## Selection

Preview a single article in a publication, featured story list, or results page.

Use Recent Posts for a ready-made list or Card for generic application summaries.

## Implementation

Copy the [default example](example.html) or the [featured example](example-featured.html) into a semantic page that loads `sitekit.css`. The [template](article-card.html) provides the canonical structure.

The featured variation uses the alternate example’s authored elements.

## Composition regions

- **media**. Optional informative or decorative lead image with intrinsic dimensions.
- **headline**. A meaningful heading link to the article.
- **excerpt**. An editorial summary that stands without the destination.
- **metadata**. Category, author, publication date, and reading time as applicable.

## Accessibility, responsiveness and themes

Use authored native elements and preserve relationships between headings, descriptions, links and data.

Links and controls follow native focus and activation order.

Use intrinsic layout, wrapped controls and content inside the available inline dimension. The component uses semantic SiteKit tokens across supported themes.

## State and fallback

The consuming application supplies content and any authoritative state. Native HTML remains usable without JavaScript. Use ordinary events from the composed links and controls.

## Limits

Keep the heading link clear even when images fail to load. Supply alternative text appropriate to the story. Do not wrap the whole card in an anchor when author, category, or related controls also have destinations.

## Related components

[article-metadata](../article-metadata/article-metadata.md), [badge](../badge/badge.md), [image](../image/image.md).

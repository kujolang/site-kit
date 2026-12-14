# Case Study Card

A concise customer project summary with a challenge, intervention, and documented outcome.

## Selection

Summarize a referenceable project and lead readers to its case study.

Use a general Card for a single summary with no case-study evidence.

## Implementation

Copy the [default example](example.html) or the [with image example](example-with-image.html) into a semantic page that loads `sitekit.css`. The [template](case-study-card.html) provides the canonical structure.

The with image variation uses the alternate example’s authored elements.

## Composition regions

- **context**. Client, industry, and optional project image.
- **narrative**. Short challenge and solution facts.
- **outcomes**. A definition list of measured results.
- **action**. An ordinary link to more detail.

## Accessibility, responsiveness and themes

Use authored native elements and preserve relationships between headings, descriptions, links and data.

Links and controls follow native focus and activation order.

Use intrinsic layout, wrapped controls and content inside the available inline dimension. The component uses semantic SiteKit tokens across supported themes.

## State and fallback

The consuming application supplies content and any authoritative state. Native HTML remains usable without JavaScript. Use ordinary events from the composed links and controls.

## Limits

Give metrics a unit, comparison basis or observation period. Treat examples as synthetic. A customer endorsement, causality claim or public result requires approval and evidence from your own project.

## Related components

[card](../card/card.md), [image](../image/image.md), [badge](../badge/badge.md).

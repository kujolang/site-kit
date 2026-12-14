# Process Steps

An ordered explanation of a customer journey or repeatable process.

## Selection

Explain in which order a service, onboarding sequence, or workflow takes place.

Use Progress Indicator for the current step of a live workflow, or Timeline for completed events.

## Implementation

Copy the [default example](example.html) or the [vertical example](example-vertical.html) into a semantic page that loads `sitekit.css`. The [template](process-steps.html) provides the canonical structure.

Set `data-layout="vertical"` for the vertical variation. The base layout is horizontal.

## Composition regions

- **steps**. Ordered steps with concise headings, explanations, and optional next-step links.

## Accessibility, responsiveness and themes

Use authored native elements and preserve relationships between headings, descriptions, links and data.

Links and controls follow native focus and activation order.

Use intrinsic layout, wrapped controls and content inside the available inline dimension. The component uses semantic SiteKit tokens across supported themes.

## State and fallback

The consuming application supplies content and any authoritative state. Native HTML remains usable without JavaScript. Use ordinary events from the composed links and controls.

## Limits

Keep the steps in meaningful DOM order and use a visible heading at the right document level. Decorative icons are compatible with native numbering when kept separate. Do not label process instructions as completed or pending unless operational state really exists.

## Related components

[progress-indicator](../progress-indicator/progress-indicator.md), [list](../list/list.md).

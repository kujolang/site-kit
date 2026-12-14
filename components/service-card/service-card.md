# Service Card

A service offer with scope, included benefits, optional price, and a conversion action.

## Selection

Help prospective customers understand one service and choose their next step.

Use Pricing Table for comparing plans or Product Card for a stocked item with purchase options.

## Implementation

Copy the [default example](example.html) or the [with icon example](example-with-icon.html) into a semantic page that loads `sitekit.css`. The [template](service-card.html) provides the canonical structure.

The with icon variation uses the alternate example’s authored elements.

## Composition regions

- **title**. Service name with optional icon and description.
- **benefits**. A list of included work or deliverables.
- **price**. Optional indicative price and its billing unit.
- **action**. A link or button with a specific conversion purpose.

## Accessibility, responsiveness and themes

Use authored native elements and preserve relationships between headings, descriptions, links and data.

Links and controls follow native focus and activation order.

Use intrinsic layout, wrapped controls and content inside the available inline dimension. The component uses semantic SiteKit tokens across supported themes.

## State and fallback

The consuming application supplies content and any authoritative state. Native HTML remains usable without JavaScript. Use ordinary events from the composed links and controls.

## Limits

Name the service and the conversion action in plain language. Show a currency, unit and any material pricing conditions. Use adjacent text to carry the meaning when an icon is decorative.

## Related components

[card](../card/card.md), [button](../button/button.md), [icon](../icon/icon.md).

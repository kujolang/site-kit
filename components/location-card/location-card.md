# Location Card

A branch or office summary with contact details, directions, and accessibility information.

## Selection

Help a visitor identify a physical location and plan how to get there.

Use Business Hours alone for an opening-hours schedule or a general Card for a location with no visit information.

## Implementation

Copy the [default example](example.html) or the [map preview example](example-map-preview.html) into a semantic page that loads `sitekit.css`. The [template](location-card.html) provides the canonical structure.

The map preview variation uses the alternate example’s authored elements.

## Composition regions

- **identity**. Location name and optional local image or map preview.
- **address**. Contact details for the represented business location.
- **access**. Text directions and accessibility notes.
- **actions**. Ordinary links to directions and contact.

## Accessibility, responsiveness and themes

Use authored native elements and preserve relationships between headings, descriptions, links and data.

Links and controls follow native focus and activation order.

Use intrinsic layout, wrapped controls and content inside the available inline dimension. The component uses semantic SiteKit tokens across supported themes.

## State and fallback

The consuming application supplies content and any authoritative state. Native HTML remains usable without JavaScript. Use ordinary events from the composed links and controls.

## Limits

Use actual location-specific access information. A map preview is optional and never the only directions. Avoid embedding tracking services. If you link to a mapping site, preserve a plain text address and usable contact information.

## Related components

[card](../card/card.md), [image](../image/image.md), [button](../button/button.md).

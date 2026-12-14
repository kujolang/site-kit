# Footnotes

Numbered citations, linked explanatory notes, and explicit return destinations.

## Selection

Carry source information or parenthetical explanations outside the main reading flow.

Use ordinary inline links for references that do not need a numbered explanatory note.

## Implementation

Copy the [default example](example.html) or the [repeated reference example](example-repeated-reference.html) into a semantic page that loads `sitekit.css`. The [template](footnotes.html) provides the canonical structure.

The repeated reference variation uses the alternate example’s authored elements.

## Composition regions

- **references**. Native fragment links with unique reference IDs and meaningful names.
- **notes**. An ordered set of notes with matching IDs and optional return links.

## Accessibility, responsiveness and themes

Use authored native elements and preserve relationships between headings, descriptions, links and data.

Links and controls follow native focus and activation order.

Use intrinsic layout, wrapped controls and content inside the available inline dimension. The component uses semantic SiteKit tokens across supported themes.

## State and fallback

The consuming application supplies content and any authoritative state. Native HTML remains usable without JavaScript. Use ordinary events from the composed links and controls.

## Limits

Assign a different reference ID to every citation occurrence. For repeated references, provide distinct return links and labels. The browser handles fragment navigation. Static documentation generators can add DPub-ARIA roles after testing their supported assistive technologies.

## Related components

[link](../link/link.md), [list](../list/list.md).

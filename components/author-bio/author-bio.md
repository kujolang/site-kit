# Author Bio

An author profile with identity, credentials, biography, and authored profile links.

## Selection

Provide the identity and editorial background of an individual author.

Use Avatar for a compact identity marker or Team Grid for a roster.

## Implementation

Copy the [default example](example.html) or the [short example](example-short.html) into a semantic page that loads `sitekit.css`. The [template](author-bio.html) provides the canonical structure.

The short variation uses the alternate example’s authored elements.

## Composition regions

- **avatar**. Optional author portrait or initials alongside the author's name.
- **identity**. Author name and optional role.
- **description**. Biography and credentials.
- **links**. Ordinary links to a website, author archive, or public profile.

## Accessibility, responsiveness and themes

Use authored native elements and preserve relationships between headings, descriptions, links and data.

Links and controls follow native focus and activation order.

Use intrinsic layout, wrapped controls and content inside the available inline dimension. The component uses semantic SiteKit tokens across supported themes.

## State and fallback

The consuming application supplies content and any authoritative state. Native HTML remains usable without JavaScript. Use ordinary events from the composed links and controls.

## Limits

Hide a decorative avatar when the same name is adjacent. If a portrait carries meaning beyond identifying the named author, provide meaningful alternative text. Label links with the destination or professional context.

## Related components

[avatar](../avatar/avatar.md), [article-metadata](../article-metadata/article-metadata.md), [link](../link/link.md).

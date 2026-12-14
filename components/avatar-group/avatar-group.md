# Avatar Group

An ordered collection of named avatars with an optional overflow count and member details.

## Selection

Summarize the participants in a workspace, project or review.

Use Team Grid when profiles require full biographies or independent content cards.

## Basic and advanced implementations

Copy the markup from the [basic example](example.html) or the [advanced example](example-advanced.html) into a semantic page that loads the SiteKit stylesheet.

## Variants and configuration

- **layout** accepts `overlap`, `stacked`. Default `overlap`. Set data-layout to overlap horizontal neighbors or stack the avatars.

- **size** accepts `regular`, `compact`. Default `regular`. Use data-size="compact" for smaller avatars or omit for the regular size.

## Slots

- **members**. A named semantic list of Avatar instances. Use image alternative text or a visually hidden full name when initials are displayed.
- **overflow**. Optional consumer-authored remaining count or a labeled disclosure revealing the remaining members.

## States and events

Show a remaining count only when it is known. A disclosure may expand the remaining members inline. Render an appropriate Empty State when the group has no members.

The component defines no custom events. Use native DOM events and the documented contracts of composed components.

## Accessibility and keyboard use

Keep a semantic list. Supply full names for all visible avatars and for members revealed by a disclosure.

Static avatars are not focusable. Optional native details and member links use ordinary keyboard order.

## Responsive and theme behavior

Overlapping avatars wrap within the available space. Stacked mode arranges the group vertically.

Appearance uses SiteKit’s active theme tokens and native focus styling.

## JavaScript and fallback

The component requires only the core stylesheet.

Full member names stay available through accessible text. Plain lists and native disclosures function without JavaScript.

## Dependencies

[avatar](../avatar/avatar.md), [team-grid](../team-grid/team-grid.md), [empty-state](../empty-state/empty-state.md).

## Limitations

The consuming application selects visible members and supplies the remaining count. In an overlapping group leave enough avatar area visible for the initials. Avoid showing only an unexplained number.

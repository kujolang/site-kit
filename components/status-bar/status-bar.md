# Status Bar

A persistent strip of application conditions, contextual metadata and related actions.

## Selection

Keep connectivity, background work, environment or similar application-wide status visible.

Use Alert for prominent feedback that requires attention and Progress Bar for a single progress value.

## Basic and advanced implementations

Copy the markup from the [basic example](example.html) or the [advanced example](example-advanced.html) into a semantic page that loads the SiteKit stylesheet.

Use Badge to distinguish named values, Icon for supporting marks and Button for related actions. Use `sk-stack` to separate a standalone bar from following content.

## Variants and configuration

- **density** accepts `default`, `compact`. Default `default`. Set data-density="compact" to reduce padding without shrinking actions.

## Slots

- **statuses**. Short named values, incidental badges, and a narrowly scoped live status when announcements are warranted.
- **actions**. Optional links or buttons related to the displayed conditions.

## States and events

Show distinct text for online, offline, waiting, working, success or warning. If a background task is running, display textual progress or compose Progress Bar.

The component defines no custom events. Use native DOM events and the documented contracts of composed components.

## Accessibility and keyboard use

Give the grouped strip a descriptive name. Use plain text for each status and role="status" only on the specific text that needs polite announcement.

Static statuses create no focus stop. Links and buttons follow native keyboard order.

## Responsive and theme behavior

Items and actions wrap into the space available. The consuming shell controls docking and scrolling.

Appearance uses SiteKit’s active theme tokens and native focus styling.

## JavaScript and fallback

The component requires only the core stylesheet.

The supplied state and actions are readable without scripts. The consumer can replace state text when live application events occur.

## Dependencies

[alert](../alert/alert.md), [badge](../badge/badge.md), [button](../button/button.md), [progress-bar](../progress-bar/progress-bar.md).

## Limitations

The consumer owns the status values and timing. Do not announce frequent progress updates in a live region, or infer connectivity from the visual state.

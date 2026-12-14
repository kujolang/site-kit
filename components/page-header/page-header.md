# Page Header

A page-specific introduction with breadcrumbs, headings, metadata and local actions.

## Selection

Establish the current workspace page and group its primary actions.

Use Header for site-wide branding or Hero for a marketing introduction.

## Basic and advanced implementations

Copy the markup from the [basic example](example.html) or the [advanced example](example-advanced.html) into a semantic page that loads the SiteKit stylesheet.

## Variants and configuration

- **density** accepts `default`, `compact`. Default `default`. Set data-density="compact" for reduced spacing.

## Slots

- **breadcrumbs**. Optional Breadcrumbs navigation above the title row.
- **title**. Page title and optional supporting description with heading level determined by its parent context.
- **metadata**. Optional facts such as a Badge, date or definition list. Keep reliable text available.
- **actions**. Native buttons and links relevant to the current page.

## States and events

Actions inherit disabled and focus feedback from Button. Badges describe state with text. Omit missing breadcrumbs, metadata or actions.

The component defines no custom events. Use native DOM events and the documented contracts of composed components.

## Accessibility and keyboard use

Place this header inside the page main landmark. Use the correct heading level for the context and a labeled Breadcrumbs landmark when present.

The reading order is breadcrumbs, title and context, then page actions. Links and buttons follow native Tab order.

## Responsive and theme behavior

The title and action groups wrap in source order. Long titles and actions can break inside their own group.

Appearance uses SiteKit’s active theme tokens and native focus styling.

## JavaScript and fallback

The component requires only the core stylesheet.

No script is used. Author real destinations or native form actions so essentials remain available.

## Dependencies

[header](../header/header.md), [heading](../heading/heading.md), [breadcrumbs](../breadcrumbs/breadcrumbs.md), [button](../button/button.md), [badge](../badge/badge.md).

## Limitations

Use the actual page title as h1 in a complete page. These embedded examples use h2 because the preview page owns h1. Keep the page header distinct from the global banner.

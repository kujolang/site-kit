# Changelog

## Unreleased

## [1.3.1] - 2026-12-17

- Preserve pointer focus when opening nested menus and align disabled actions, search controls, field feedback and media controls.
- Keep attached actions aligned in narrow panels, match reviewer disclosure and avatar heights, and remove redundant scroll-area insets.
- Restore square choice controls in scheduling and wizard forms. Align agent identities, list controls, calculator fields and message composition across screen sizes.
- Align grouped form controls, compact navigation, editor actions and notification cards. Keep chart captions within narrow panels and balance inspector spacing.
- Reflow calendar events, dense records, grouped controls, workspace tabs and process markers in narrow containers.
- Improve chart axes, legends, series contrast, selected values and compact graph layouts. Refine application actions, navigation, commerce and developer tools.
- Include offline landscape and product imagery in the media examples, with a draggable comparison and native cover selection.

## [1.3.0] - 2026-12-14

- Compose application controls and disclosures from the shared Checkbox, Radio Button, Button and Icon styles. Improve toolbar alignment, status-bar grouping, bottom navigation and spacing between example regions.

- Refine the application component families with responsive panel spacing, clearer type and control hierarchy, and theme-aware surfaces and dividers.

- Add 100 schema-backed components across application infrastructure, business workflows, visualization, publishing, commerce, scheduling, collaboration and agent operations, bringing the registry to 186.
- Add 44 opt-in browser modules and twelve offline reference applications. The existing core JavaScript entry point and source-vendoring workflow still work independently.
- Make the component registry available in the source-vendored distribution and add read-only component discovery to the independent SiteKit CLI and Kujo adapter.
- Keep disclosure chevrons at their icon size within Product Detail. Keep narrow toolbar actions aligned when the overflow menu opens.
- Normalize the gzip OS header so archive checksums agree across build hosts when the compressed payload is identical.

## [1.2.0] - 2026-11-12

- Add opt-in source-vendored documentation code-panel, catalog-filtering, workspace and token-reference recipes with runnable examples, isolated behavior, canonical copying and lifecycle guidance. Include them in distribution integrity manifests and release archives without changing core component APIs.

- Preserve canonical encoded source line endings when copying; improve recipe disclosures, token-table sizing and theme swatches.
- Add three-engine recipe, accessibility, responsive and second-consumer verification with distribution integrity coverage.

- Theme native Slider accents with the existing primary action token instead of the browser default blue.

- Resolve Code Block surface, text and border tokens through their semantic roles so dark themes render readable code panels without changing the public token names or light-theme colors.

## [1.1.1] - 2026-10-21

- Update supported Node.js versions and verify release gates on the patched runtime branches.
- Include optional, independently versioned SiteKit CLI source with verified adoption, upgrade and recovery workflows.
- Improve CLI discovery of common vendor asset directories without changing distribution bytes.

## [1.1.0] - 2026-10-10

- Add explicit hero action slots while retaining the legacy structural fallback.
- Add a read-only distribution integrity and upgrade comparison command.
- Restore the v1.0 bzby palette through an optional stylesheet and explicit behavior opt-in.
- Document intact, content-addressed asset upgrades, provenance, optional CSS bundles and local font budgets.
- Switch inverse button colors atomically to avoid transient low contrast during hover and theme changes.
- Bundle a licensed Tabler outline sprite and lightweight glyph styling.
- Theme all native scrollbars with SiteKit tokens and preserve system forced-color fallback.
- Add reusable full-screen Mobile Menu navigation with native dialog focus, scroll locking, navigation dismissal and reduced-motion support.
- Retire the commercial color scheme; Kujo light, Kujo dark and personal dark remain.
- Match personal-dark severity text to its existing readable state palette for alerts and other status text.
- Repair isolated hidden Drawer, inherited Icon color, Avatar/Progress semantics, keyboard code overflow, tooltip persistence, skip links and containment.
- Ship bounded tabs, local combobox, single-date calendar, navigation disclosure, basic safe editor and promoted copy/stepper/segmented/dismissal/carousel behavior.
- Add subtree lifecycle/disposal, instance ID prefixing, current source contracts, standalone examples, reference compositions and browser regressions.

## [1.0.0] - 2026-08-08

- Declared the stable source-vendored contract for tokens, themes, schemas, semantic templates, generated CSS, layout recipes, documented accessibility and responsive behavior, and representative static consumers.
- Kept `private: true`; SiteKit v1 ships as a GitHub source/dist release and is not published to npm.
- Added version-consistency, formatting, Markdown-link, generated-drift, browser/accessibility, package-content, license, and deterministic release-archive gates.
- Added generated `dist/sitekit.css`, optional `dist/sitekit.js`, a machine-readable manifest, Departure Mono assets and license, and the canonical SiteKit MIT license.
- Documented progressive behavior hooks for dropdown menus, popovers, drawers, dialogs, tooltips, theme controls, focus containment, Escape dismissal, and focus restoration.
- Completed the generated component index for all 85 schema-backed components and retained the stable component snapshot.
- Added clean `file://` and local HTTP consumer checks plus current Chromium, Firefox, and WebKit coverage at desktop, tablet, and mobile widths in light and dark themes.

[1.0.0]: https://github.com/kujolang/site-kit/releases/tag/v1.0.0

[1.1.0]: https://github.com/kujolang/site-kit/releases/tag/v1.1.0

[1.2.0]: https://github.com/kujolang/site-kit/releases/tag/v1.2.0

[1.3.0]: https://github.com/kujolang/site-kit/releases/tag/v1.3.0

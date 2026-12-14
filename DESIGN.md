# SiteKit Design System

Generated for SiteKit 1.2.0 by scripts/generate-design-md. Edit tokens, components, recipes, and standards first.

## Purpose

SiteKit v1 is a stable, AI-readable, human-verifiable design system for accessible, semantic, token-driven websites and web interfaces.

## Philosophy

- Clarity, context, and control.
- Local-first where possible.
- Agent-readable and human-verifiable.
- Accessible, semantic, tokenized, modular, and extensible by default.

## Consumer Contract

Copy or vendor `dist/` as a unit. Use `dist/sitekit.css` as the supported CSS entry point and keep its sibling `fonts/` directory. Add `dist/sitekit.js` only when a consumer opts into behavior enhancement. The bundle is ordered reset, tokens, themes, base, components, utilities and works from `file://` or a local HTTP server. npm registry publication is outside the v1 contract. See [README.md](README.md) and [docs/components.md](docs/components.md).

## Stable v1 Scope

- Design tokens and bundled themes.
- Component schemas and semantic HTML templates.
- Generated component CSS and layout recipes.
- Documented accessibility, responsive, and progressive-enhancement contracts.
- `dist/sitekit.css`, optional `dist/sitekit.js`, and bundled Departure Mono font assets and license.
- Deterministic generation, validation, and representative static HTML consumers.

The v1 promise does not include npm publication, a hosted component service, universal framework compatibility, accessibility certification for arbitrary downstream compositions, unsupported-browser visual parity, or behavior for markup that omits documented hooks.

## Optional Behavior

Dropdowns, popovers, drawers, modals, tooltips, tabs, local comboboxes, calendars, basic editors, steppers, segmented controls, copy, carousels, disclosures, dismissal, and theme controls are progressive enhancements. See docs/sitekit-gap-closure/API-AND-MIGRATION.md for bounded contracts and lifecycle. Static HTML remains readable without JavaScript. Behavior hooks are documented in each relevant component and in the generated component index.

## Visual Identity

Technical, architectural, command-surface minimalism with high contrast, near-white page foundations, white panels, black linework, no decorative shadows, monospace metadata labels, and square geometry.

## Accessibility Standard

WCAG 2.2 AA is the design and test baseline for SiteKit source components, documented usage, and tested reference compositions. Prefer native HTML before ARIA. Interactive controls require keyboard access, visible focus, and reduced-motion-safe behavior. This is not certification of arbitrary downstream markup.

## Semantic HTML Standard

Use landmarks, ordered headings, real buttons, real links, lists for lists, and tables for tabular data. ARIA only fills gaps that native HTML cannot express.

## Token System

Tokens are split into primitive tokens in tokens/core.json, semantic tokens in tokens/semantic.json, and theme overrides in tokens/themes/*.json. Component CSS consumes semantic tokens and never owns theme values.

## Themes

- kujo-dark: Dark Kujo technical interface theme.
- kujo-light: Monochrome Kujo command surface with white panels and hard black structure.
- personal-dark: Personal publishing dark theme with restrained contrast.

## Components

- Accordion: A stacked disclosure control for expandable sections.
- Activity Feed: Actor, action and object updates with chronological groups and an optional native category filter.
- Address Form: Collect configurable address fields with native browser autocomplete.
- Agent Card: Agent identity, assigned work, capabilities and application-reported metrics.
- Alert: A status message for success, warning, error, or neutral feedback.
- Application Shell: A responsive frame for application navigation, a primary workspace, and supporting context.
- Appointment Scheduler: A native form to choose a supplied appointment slot and request a booking.
- Approval Panel: Pending review of a specific proposed action, its affected scope and decision evidence.
- Area Chart: Show series against a shared baseline; use the stacked example for contributions.
- Article Card: An article teaser with a headline, excerpt, image, and editorial metadata.
- Article Metadata: A structured group of publication facts with machine-readable dates and optional editorial status.
- Aspect Ratio: A responsive frame that reserves a predictable aspect ratio for media.
- Audio Player: A native audio element with optional playback speed, duration, and transcript.
- Author Bio: An author profile with identity, credentials, biography, and authored profile links.
- Avatar: A compact visual identity marker for a person, team, or object.
- Avatar Group: An ordered collection of named avatars with an optional overflow count and member details.
- Badge: A compact status, category, or metadata label.
- Bar Chart: Compare discrete categories using grouped, stacked and proportional lengths.
- Before and After: An opt-in comparison of two aligned images with a keyboard-operable reveal.
- Bento Grid: A square-cornered modular grid for grouped capabilities, proof points, or portfolio services.
- Content Block Editor: Edit, duplicate, reorder, validate, serialize and preview structured content blocks.
- Bottom Navigation: A mobile-first row of clearly labeled destinations with safe-area spacing.
- Breadcrumbs: A navigational trail that shows the current page location.
- Business Hours: A weekly local opening-hours schedule with special dates, overnight periods and a current-state badge.
- Button: A semantic action control for links, form submits, and interface commands.
- Button Group: Visually attached actions with native focus order and independent button variants.
- Calculator Panel: A form-driven calculation panel with visible assumptions, results and an optional breakdown.
- Calendar: A bounded schedule with month, week, day and agenda views, explicit calendar dates and locale-aware timed events.
- Card: A bounded content region for a single object, summary, or grouped action.
- Carousel: A grouped media or content sequence with explicit navigation controls.
- Case Study Card: A concise customer project summary with a challenge, intervention, and documented outcome.
- Changelog: A dated release history grouped by version and change category.
- Checkbox: A binary input that can be checked or unchecked.
- Checkout Summary: A commerce order summary with totals, taxes, discounts, and trust metadata.
- Code Block: A readable code or command block with caption and copy action.
- Collapsible: A native disclosure for showing and hiding one independent section of content.
- Color Picker: A native color control with an accessible label.
- Combobox: An autocomplete text input paired with suggested options.
- Command Palette: A keyboard-opened command search dialog with grouped local and consumer-provided actions.
- Command Strip: A compact operational metric strip for status, filters, or system state.
- Comment Thread: Show nested collaboration comments and an optional consumer-owned reply, editing and resolution flow.
- Comparison Matrix: A captioned semantic feature matrix with named column and row groups.
- Content Section: A responsive editorial section with copy, actions, and an optional media or proof panel.
- Context Menu: Contextual actions for a focused document or record, with native disclosures and opt-in pointer and keyboard placement.
- Countdown: A live countdown driven by a fixed absolute timestamp and a readable static deadline.
- Coupon Input: Request application-owned coupon operations and show the supplied result.
- CTA: A conversion block with a clear next action.
- Currency Input: A locale-aware monetary field preserving exact decimal submission.
- Data List: Grouped record fields with horizontal and vertical description-list layouts.
- Data Table: A semantic table with optional sorting, filtering, pagination, selection, column controls, and application-owned data.
- Date Input: A native date input with label and help text.
- Date Picker: A compact date-picker surface with a visible calendar grid.
- Date Range Picker: Two native calendar inputs with a localized interval, presets, and inclusive date validation.
- Diff Viewer: Show unified or split document changes with line numbers and expandable context.
- Donut Chart: Show positive contributions to a whole with a readable center total.
- Drawer: A side panel for secondary navigation or contextual actions.
- Dropdown Menu: A menu button with grouped actions.
- Ecosystem Map: A semantic map of projects, packages, docs, and relationships.
- Empty State: A clear message for empty collections with optional recovery action.
- Error State: A recoverable error message with next steps and support context.
- Evidence Receipt: Content-addressed receipt presentation with explicit provenance and an externally supplied verification result.
- Execution Trace: Show hierarchical execution spans, duration, state, inputs and evidence, with a chronological view.
- Feature Grid: A responsive list of capabilities or benefits.
- Fieldset: A grouped set of form controls with a legend.
- File: A file metadata row for selected or attached files.
- File Upload: A file input drop area with a clear label.
- Filter Builder: A nested editor for validated field and value conditions and serializable AND/OR groups.
- Footer: A semantic page footer for navigation, metadata, and legal links.
- Footnotes: Numbered citations, linked explanatory notes, and explicit return destinations.
- Form: A semantic form layout for labeled controls and actions.
- Form Field: A labeled input group with help, validation, and autocomplete support.
- Gantt Chart: A bounded day-based schedule with task ranges, milestones, progress and dependency visualization.
- Gauge Chart: Show one bounded capacity value with explicit normal, warning and critical thresholds.
- Generator Panel: A form-forward tool panel for small generators, prompts, and preview controls.
- Header: A top-level site header with navigation and primary action.
- Heading: A typographic heading pattern with optional supporting text.
- Heatmap: Compare activity density across two categorical axes.
- Hero: A first-viewport introduction for product, documentation, and launch pages.
- Icon: A small symbolic marker with an accessible name when meaningful.
- Image: A responsive image frame with optional caption.
- JSON Viewer: Inspect parsed JSON keys and values using native disclosures, type labels and search.
- Kanban Board: A workflow board with named lanes, counts, and optional pointer and keyboard movement.
- Keyboard Shortcut: Native keycaps for documentation and inline keyboard instructions.
- Label: A compact text label for form fields or metadata.
- Lightbox: An opt-in dialog for expanding a series of locally authored images.
- Line Chart: Show changes across ordered dates; missing observations split the trend line.
- Link: A text link with visible focus and hover states.
- List: A semantic ordered or unordered list with consistent spacing.
- Location Card: A branch or office summary with contact details, directions, and accessibility information.
- Log Viewer: Inspect timestamped structured log records with local search, severity, and opt-in follow-tail.
- Masked Input: A configurable text field with bounded mask formatting and unformatted form values.
- Media Gallery: A responsive collection of captioned images and playable video with optional filters and expansion.
- Mega Menu: Responsive site navigation with disclosure panels that organize related links, descriptions and featured content.
- Mention Picker: Search application entities and insert a selected token at the caret in a draft.
- Menubar: Desktop workspace command groups with nested action lists, shortcut labels and a native disclosure fallback.
- Message Composer: Compose multiline drafts with attachments and explicit consumer-owned send behavior.
- Message Thread: Present chronological messages with sender, time, attachments, and delivery states.
- Metadata Panel: A compact key-value panel for operational metadata and object facts.
- Metric Card: A measured KPI with units, explanatory context and direction-independent comparison outcomes.
- Mobile Menu: A full-screen modal navigation flyout with native dialog focus and explicit dismissal.
- Modal: An interruptive dialog that requires deliberate focus management.
- Multi Select: Searchable grouped selections backed by an ordinary native multiple select.
- Navigation: A semantic navigation region for primary or secondary links.
- Newsletter Signup: A focused email capture block with semantic form controls and compact supporting copy.
- Notification Center: A persistent list of consumer notifications with optional local filters and mark-as-read actions.
- Order History: Display past orders, dates, prices, statuses and invoices in a semantic table.
- Order Tracking: Show estimated delivery, carrier details, chronological milestones and shipment exceptions.
- OTP Input: A single native verification-code field with optional paste normalization.
- Page Header: A page-specific introduction with breadcrumbs, headings, metadata and local actions.
- Pagination: A page navigation control for long result sets.
- Partners Strip: A logo or partner proof row with semantic list structure and theme-safe styling.
- Password Input: A native password field with optional visibility and strength guidance.
- Payment Method: Show masked method summaries, provider context and expiration metadata.
- Permission Matrix: Semantic role and capability comparison with optional permission-change requests.
- Popover: A small contextual surface anchored to a trigger.
- Presence Indicator: An inline symbol and readable text for reported availability.
- Price Display: Present regular prices, sale prices, quantities and intervals with explicit currency.
- Pricing Calculator: A minor-unit estimate for plan tiers, quantities, billing periods, add-ons and discounts.
- Pricing Table: A commercial pricing comparison layout with plans and features.
- Process Steps: An ordered explanation of a customer journey or repeatable process.
- Product Card: A semantic commerce product summary with media, price, and actions.
- Product Detail: Compose media, price, availability and purchasing options for one product.
- Product Grid: A responsive product listing surface.
- Product Showcase: A compact commerce or template showcase adapted from legacy landing-page demos.
- Progress Bar: A horizontal progress meter for determinate completion.
- Progress Indicator: A compact step or status indicator for multi-step flows.
- Promo Banner: A dismissible commercial or release announcement banner.
- Property Grid: Categorized, responsive property editors built with native form fields and disclosures.
- Quote: A pull quote or testimonial block with citation.
- Radio Button: A single-choice input within a related option group.
- Range Slider: Two linked native range handles and numeric fields for a bounded interval.
- Rating: A rating display or input for qualitative feedback.
- Recent Posts: A semantic article-list component for blog previews and latest insights.
- Resizable Panel: Two independently resizable panes with optional collapse, reset and local layout persistence.
- Resource Links: A compact link collection for docs, examples, templates, and external references.
- Rich Text Editor: A text editing surface with formatting controls.
- Roadmap: A chronological product timeline for milestones, launches, and upcoming work.
- Scatter Plot: Show two-dimensional relationships and outliers without connecting observations.
- Scroll Area: A keyboard-reachable native scrolling surface with optional sticky content.
- Search Input: A search field with a visible submit action.
- Segmented Control: A compact grouped control for switching modes.
- Select: A native select control with label and options.
- Separator: A semantic visual divider between related sections.
- Service Card: A service offer with scope, included benefits, optional price, and a conversion action.
- Share Bar: Ordinary sharing links with optional native sharing and clipboard actions.
- Shopping Cart: Show line items, quantities, removal, exact estimates, empty state and checkout.
- Application Sidebar: A workspace navigation sidebar with nested groups, current links, optional counters and a compact icon rail.
- Skeleton: A placeholder surface that indicates loading content.
- Skip Link: An accessible link for skipping directly to page content.
- Slider: A range input for selecting a numeric value.
- Sortable List: An ordered collection with opt-in drag, keyboard and explicit movement controls.
- Sparkline: Give a brief inline trend with a nearby accessible data view.
- Spinner: A compact indeterminate loading indicator.
- Stack: A vertical layout primitive for consistent spacing.
- Stats Bar: A semantic metric strip for proof points, performance numbers, or portfolio counters.
- Status Bar: A persistent strip of application conditions, contextual metadata and related actions.
- Stepper: A numeric input with increment and decrement actions.
- Subscription Manager: Present billing, renewal, usage and cancellation state.
- Table: A semantic table for structured comparison or tabular data.
- Table of Contents: Nested section links for navigation within a document.
- Tabs: A keyboard navigable view switcher for related panels.
- Tag Input: Editable tag collections with native suggestions, validation, and repeated form values.
- Team Grid: A responsive people grid for profiles, roles, and compact bios.
- Terminal Viewer: Render command output as bounded text with a small allowed ANSI style set.
- Testimonial Rail: A scroll-safe testimonial layout for customer quotes and builder proof.
- Text Input: A single-line text input with a visible label.
- Textarea: A multi-line text input with label and help text.
- Time Picker: A native local time field with optional localized 12-hour or 24-hour display.
- Timeline: Ordered events with timestamps, state labels and native expandable details.
- Toast: A non-modal notification for transient feedback.
- Toggle: A binary switch-style control using a native checkbox.
- Toolbar: Grouped workspace controls with progressive keyboard navigation, responsive wrapping and native secondary actions.
- Tooltip: A short contextual text hint for an adjacent control.
- Transfer List: Two native choice lists for moving options with independent filtering, focus handling and form submission.
- Tree Grid: A semantic table with optional hierarchical row navigation, expansion and selection.
- Tree View: A hierarchical navigation or selection tree.
- Treemap: Show size contributions grouped by a parent category.
- Trust Strip: A compact proof row for security, shipping, warranties, or social proof.
- Variant Selector: Select dependent product attributes against a supplied availability matrix.
- Verification Gate: A set of required verification checks and a conservative derived overall status.
- Video: A responsive video embed frame with caption.
- Virtual List: Window an authored text collection and retain an accessible full-list alternative.
- Visually Hidden: A utility wrapper for content available to assistive technology only.
- Wizard: A staged form with conditional steps, native validation, optional review and externally managed submission.
- Workflow Graph: Render a bounded directed workflow and its textual dependency list.
- Workspace Tabs: A document workspace with closable and reorderable tabs, pinned items, and an overflow chooser.

## Layout Recipes

- Blog Index: Composable blog index recipe.
- Catalog Filtering: Optional source-vendored catalog filtering composition with readable static HTML.
- Source of Truth Dashboard: Composable operational dashboard recipe for repository metadata, status, filters, and source links.
- Docs Home: Composable documentation home recipe.
- Documentation Code Panel: Optional source-vendored documentation code panel composition with readable static HTML.
- Documentation Workspace: Optional source-vendored documentation workspace composition with readable static HTML.
- Ecommerce Page: Composable ecommerce recipe.
- Ecosystem Page: Composable ecosystem map recipe.
- Launch Page: Composable launch page recipe using SiteKit components.
- Pricing Page: Composable pricing page recipe.
- Product Page: Composable product page recipe.
- Token Reference: Optional source-vendored token reference composition with readable static HTML.

## Agent Rules

1. Read this file and relevant component schemas before generating UI.
2. Use existing components before creating new patterns.
3. Use tokens instead of raw visual values.
4. Preserve semantic HTML and accessibility behavior.
5. Run npm run build and npm run lint after changes.

## Anti-Patterns

- One-off card styles.
- Raw hex colors in component CSS.
- Clickable divs.
- Skipped heading hierarchy.
- Inaccessible modals or tabs.
- Decorative motion without reduced-motion fallback.
- Generic purple AI gradients or unrelated visual language.

## Validation Commands

npm run format:check
npm run build
npm run lint
npm run validate
npm run snapshot
npm run smoke
npm run browser:test
npm run release:check

## Extension Process

Add a component folder with schema, template, CSS, docs, and examples. Add token dependencies to semantic tokens if a visual decision must be themeable. Add or update recipes only after component contracts exist.

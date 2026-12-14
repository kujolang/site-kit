# SiteKit component index

Generated from all 186 component schemas by `npm run build` for SiteKit 1.2.0. Use this index to choose an existing contract before creating a new pattern.

## Selection guidance

Use a component when its semantics and behavior match the content. Do not use a component when a native element is clearer, when the surface is only decorative, or when the required keyboard/focus contract cannot be provided. Every component folder contains the schema, template, CSS, docs, and examples.

## Foundations

- **Aspect Ratio** (`components/aspect-ratio`): A responsive frame that reserves a predictable aspect ratio for media.
- **Heading** (`components/heading`): A typographic heading pattern with optional supporting text.
- **Icon** (`components/icon`): A small symbolic marker with an accessible name when meaningful.
- **Keyboard Shortcut** (`components/kbd`): Native keycaps for documentation and inline keyboard instructions.
- **Link** (`components/link`): A text link with visible focus and hover states.
- **Resizable Panel** (`components/resizable-panel`): Two independently resizable panes with optional collapse, reset and local layout persistence.
- **Scroll Area** (`components/scroll-area`): A keyboard-reachable native scrolling surface with optional sticky content.
- **Separator** (`components/separator`): A semantic visual divider between related sections.
- **Skip Link** (`components/skip-link`): An accessible link for skipping directly to page content.
- **Visually Hidden** (`components/visually-hidden`): A utility wrapper for content available to assistive technology only.

## Actions

- **Button** (`components/button`): A semantic action control for links, form submits, and interface commands.
- **Button Group** (`components/button-group`): Visually attached actions with native focus order and independent button variants.
- **Dropdown Menu** (`components/dropdown-menu`): A menu button with grouped actions.
- **Pagination** (`components/pagination`): A page navigation control for long result sets.
- **Segmented Control** (`components/segmented-control`): A compact grouped control for switching modes.
- **Share Bar** (`components/share-bar`): Ordinary sharing links with optional native sharing and clipboard actions.
- **Toolbar** (`components/toolbar`): Grouped workspace controls with progressive keyboard navigation, responsive wrapping and native secondary actions.

## Forms

- **Appointment Scheduler** (`components/appointment-scheduler`): A native form to choose a supplied appointment slot and request a booking.
- **Checkbox** (`components/checkbox`): A binary input that can be checked or unchecked.
- **Color Picker** (`components/color-picker`): A native color control with an accessible label.
- **Combobox** (`components/combobox`): An autocomplete text input paired with suggested options.
- **Currency Input** (`components/currency-input`): A locale-aware monetary field preserving exact decimal submission.
- **Date Input** (`components/date-input`): A native date input with label and help text.
- **Date Picker** (`components/date-picker`): A compact date-picker surface with a visible calendar grid.
- **Date Range Picker** (`components/date-range-picker`): Two native calendar inputs with a localized interval, presets, and inclusive date validation.
- **Fieldset** (`components/fieldset`): A grouped set of form controls with a legend.
- **File** (`components/file`): A file metadata row for selected or attached files.
- **File Upload** (`components/file-upload`): A file input drop area with a clear label.
- **Form** (`components/form`): A semantic form layout for labeled controls and actions.
- **Form Field** (`components/form-field`): A labeled input group with help, validation, and autocomplete support.
- **Label** (`components/label`): A compact text label for form fields or metadata.
- **Masked Input** (`components/masked-input`): A configurable text field with bounded mask formatting and unformatted form values.
- **Mention Picker** (`components/mention-picker`): Search application entities and insert a selected token at the caret in a draft.
- **Message Composer** (`components/message-composer`): Compose multiline drafts with attachments and explicit consumer-owned send behavior.
- **Multi Select** (`components/multi-select`): Searchable grouped selections backed by an ordinary native multiple select.
- **OTP Input** (`components/otp-input`): A single native verification-code field with optional paste normalization.
- **Password Input** (`components/password-input`): A native password field with optional visibility and strength guidance.
- **Property Grid** (`components/property-grid`): Categorized, responsive property editors built with native form fields and disclosures.
- **Radio Button** (`components/radio-button`): A single-choice input within a related option group.
- **Range Slider** (`components/range-slider`): Two linked native range handles and numeric fields for a bounded interval.
- **Rich Text Editor** (`components/rich-text-editor`): A text editing surface with formatting controls.
- **Search Input** (`components/search-input`): A search field with a visible submit action.
- **Select** (`components/select`): A native select control with label and options.
- **Slider** (`components/slider`): A range input for selecting a numeric value.
- **Stepper** (`components/stepper`): A numeric input with increment and decrement actions.
- **Tag Input** (`components/tag-input`): Editable tag collections with native suggestions, validation, and repeated form values.
- **Text Input** (`components/text-input`): A single-line text input with a visible label.
- **Textarea** (`components/textarea`): A multi-line text input with label and help text.
- **Time Picker** (`components/time-picker`): A native local time field with optional localized 12-hour or 24-hour display.
- **Toggle** (`components/toggle`): A binary switch-style control using a native checkbox.
- **Transfer List** (`components/transfer-list`): Two native choice lists for moving options with independent filtering, focus handling and form submission.
- **Wizard** (`components/wizard`): A staged form with conditional steps, native validation, optional review and externally managed submission.

## Navigation

- **Application Shell** (`components/app-shell`): A responsive frame for application navigation, a primary workspace, and supporting context.
- **Bottom Navigation** (`components/bottom-navigation`): A mobile-first row of clearly labeled destinations with safe-area spacing.
- **Breadcrumbs** (`components/breadcrumbs`): A navigational trail that shows the current page location.
- **Command Palette** (`components/command-palette`): A keyboard-opened command search dialog with grouped local and consumer-provided actions.
- **Header** (`components/header`): A top-level site header with navigation and primary action.
- **Mega Menu** (`components/mega-menu`): Responsive site navigation with disclosure panels that organize related links, descriptions and featured content.
- **Menubar** (`components/menubar`): Desktop workspace command groups with nested action lists, shortcut labels and a native disclosure fallback.
- **Mobile Menu** (`components/mobile-menu`): A full-screen modal navigation flyout with native dialog focus and explicit dismissal.
- **Navigation** (`components/navigation`): A semantic navigation region for primary or secondary links.
- **Application Sidebar** (`components/sidebar`): A workspace navigation sidebar with nested groups, current links, optional counters and a compact icon rail.
- **Table of Contents** (`components/table-of-contents`): Nested section links for navigation within a document.
- **Tabs** (`components/tabs`): A keyboard navigable view switcher for related panels.
- **Tree View** (`components/tree-view`): A hierarchical navigation or selection tree.
- **Workspace Tabs** (`components/workspace-tabs`): A document workspace with closable and reorderable tabs, pinned items, and an overflow chooser.

## Overlays

- **Context Menu** (`components/context-menu`): Contextual actions for a focused document or record, with native disclosures and opt-in pointer and keyboard placement.
- **Drawer** (`components/drawer`): A side panel for secondary navigation or contextual actions.
- **Lightbox** (`components/lightbox`): An opt-in dialog for expanding a series of locally authored images.
- **Modal** (`components/modal`): An interruptive dialog that requires deliberate focus management.
- **Popover** (`components/popover`): A small contextual surface anchored to a trigger.
- **Tooltip** (`components/tooltip`): A short contextual text hint for an adjacent control.

## Feedback

- **Accordion** (`components/accordion`): A stacked disclosure control for expandable sections.
- **Alert** (`components/alert`): A status message for success, warning, error, or neutral feedback.
- **Collapsible** (`components/collapsible`): A native disclosure for showing and hiding one independent section of content.
- **Countdown** (`components/countdown`): A live countdown driven by a fixed absolute timestamp and a readable static deadline.
- **Empty State** (`components/empty-state`): A clear message for empty collections with optional recovery action.
- **Error State** (`components/error-state`): A recoverable error message with next steps and support context.
- **Notification Center** (`components/notification-center`): A persistent list of consumer notifications with optional local filters and mark-as-read actions.
- **Presence Indicator** (`components/presence-indicator`): An inline symbol and readable text for reported availability.
- **Progress Bar** (`components/progress-bar`): A horizontal progress meter for determinate completion.
- **Progress Indicator** (`components/progress-indicator`): A compact step or status indicator for multi-step flows.
- **Skeleton** (`components/skeleton`): A placeholder surface that indicates loading content.
- **Spinner** (`components/spinner`): A compact indeterminate loading indicator.
- **Status Bar** (`components/status-bar`): A persistent strip of application conditions, contextual metadata and related actions.
- **Toast** (`components/toast`): A non-modal notification for transient feedback.

## Data Display

- **Activity Feed** (`components/activity-feed`): Actor, action and object updates with chronological groups and an optional native category filter.
- **Area Chart** (`components/area-chart`): Show series against a shared baseline; use the stacked example for contributions.
- **Audio Player** (`components/audio-player`): A native audio element with optional playback speed, duration, and transcript.
- **Avatar** (`components/avatar`): A compact visual identity marker for a person, team, or object.
- **Avatar Group** (`components/avatar-group`): An ordered collection of named avatars with an optional overflow count and member details.
- **Badge** (`components/badge`): A compact status, category, or metadata label.
- **Bar Chart** (`components/bar-chart`): Compare discrete categories using grouped, stacked and proportional lengths.
- **Calendar** (`components/calendar`): A bounded schedule with month, week, day and agenda views, explicit calendar dates and locale-aware timed events.
- **Carousel** (`components/carousel`): A grouped media or content sequence with explicit navigation controls.
- **Code Block** (`components/code-block`): A readable code or command block with caption and copy action.
- **Command Strip** (`components/command-strip`): A compact operational metric strip for status, filters, or system state.
- **Comparison Matrix** (`components/comparison-matrix`): A captioned semantic feature matrix with named column and row groups.
- **Data List** (`components/data-list`): Grouped record fields with horizontal and vertical description-list layouts.
- **Data Table** (`components/data-table`): A semantic table with optional sorting, filtering, pagination, selection, column controls, and application-owned data.
- **Donut Chart** (`components/donut-chart`): Show positive contributions to a whole with a readable center total.
- **Ecosystem Map** (`components/ecosystem-map`): A semantic map of projects, packages, docs, and relationships.
- **Filter Builder** (`components/filter-builder`): A nested editor for validated field and value conditions and serializable AND/OR groups.
- **Gantt Chart** (`components/gantt-chart`): A bounded day-based schedule with task ranges, milestones, progress and dependency visualization.
- **Gauge Chart** (`components/gauge-chart`): Show one bounded capacity value with explicit normal, warning and critical thresholds.
- **Heatmap** (`components/heatmap`): Compare activity density across two categorical axes.
- **Image** (`components/image`): A responsive image frame with optional caption.
- **Kanban Board** (`components/kanban-board`): A workflow board with named lanes, counts, and optional pointer and keyboard movement.
- **Line Chart** (`components/line-chart`): Show changes across ordered dates; missing observations split the trend line.
- **List** (`components/list`): A semantic ordered or unordered list with consistent spacing.
- **Media Gallery** (`components/media-gallery`): A responsive collection of captioned images and playable video with optional filters and expansion.
- **Metadata Panel** (`components/metadata-panel`): A compact key-value panel for operational metadata and object facts.
- **Metric Card** (`components/metric-card`): A measured KPI with units, explanatory context and direction-independent comparison outcomes.
- **Rating** (`components/rating`): A rating display or input for qualitative feedback.
- **Roadmap** (`components/roadmap`): A chronological product timeline for milestones, launches, and upcoming work.
- **Scatter Plot** (`components/scatter-plot`): Show two-dimensional relationships and outliers without connecting observations.
- **Sortable List** (`components/sortable-list`): An ordered collection with opt-in drag, keyboard and explicit movement controls.
- **Sparkline** (`components/sparkline`): Give a brief inline trend with a nearby accessible data view.
- **Stats Bar** (`components/stats-bar`): A semantic metric strip for proof points, performance numbers, or portfolio counters.
- **Table** (`components/table`): A semantic table for structured comparison or tabular data.
- **Timeline** (`components/timeline`): Ordered events with timestamps, state labels and native expandable details.
- **Tree Grid** (`components/tree-grid`): A semantic table with optional hierarchical row navigation, expansion and selection.
- **Treemap** (`components/treemap`): Show size contributions grouped by a parent category.
- **Video** (`components/video`): A responsive video embed frame with caption.
- **Virtual List** (`components/virtual-list`): Window an authored text collection and retain an accessible full-list alternative.

## Commerce

- **Address Form** (`components/address-form`): Collect configurable address fields with native browser autocomplete.
- **Checkout Summary** (`components/checkout-summary`): A commerce order summary with totals, taxes, discounts, and trust metadata.
- **Coupon Input** (`components/coupon-input`): Request application-owned coupon operations and show the supplied result.
- **Order History** (`components/order-history`): Display past orders, dates, prices, statuses and invoices in a semantic table.
- **Order Tracking** (`components/order-tracking`): Show estimated delivery, carrier details, chronological milestones and shipment exceptions.
- **Payment Method** (`components/payment-method`): Show masked method summaries, provider context and expiration metadata.
- **Price Display** (`components/price-display`): Present regular prices, sale prices, quantities and intervals with explicit currency.
- **Pricing Calculator** (`components/pricing-calculator`): A minor-unit estimate for plan tiers, quantities, billing periods, add-ons and discounts.
- **Pricing Table** (`components/pricing-table`): A commercial pricing comparison layout with plans and features.
- **Product Card** (`components/product-card`): A semantic commerce product summary with media, price, and actions.
- **Product Detail** (`components/product-detail`): Compose media, price, availability and purchasing options for one product.
- **Product Grid** (`components/product-grid`): A responsive product listing surface.
- **Product Showcase** (`components/product-showcase`): A compact commerce or template showcase adapted from legacy landing-page demos.
- **Promo Banner** (`components/promo-banner`): A dismissible commercial or release announcement banner.
- **Shopping Cart** (`components/shopping-cart`): Show line items, quantities, removal, exact estimates, empty state and checkout.
- **Subscription Manager** (`components/subscription-manager`): Present billing, renewal, usage and cancellation state.
- **Trust Strip** (`components/trust-strip`): A compact proof row for security, shipping, warranties, or social proof.
- **Variant Selector** (`components/variant-selector`): Select dependent product attributes against a supplied availability matrix.

## Content

- **Article Card** (`components/article-card`): An article teaser with a headline, excerpt, image, and editorial metadata.
- **Article Metadata** (`components/article-metadata`): A structured group of publication facts with machine-readable dates and optional editorial status.
- **Author Bio** (`components/author-bio`): An author profile with identity, credentials, biography, and authored profile links.
- **Before and After** (`components/before-after`): An opt-in comparison of two aligned images with a keyboard-operable reveal.
- **Bento Grid** (`components/bento-grid`): A square-cornered modular grid for grouped capabilities, proof points, or portfolio services.
- **Content Block Editor** (`components/block-editor`): Edit, duplicate, reorder, validate, serialize and preview structured content blocks.
- **Business Hours** (`components/business-hours`): A weekly local opening-hours schedule with special dates, overnight periods and a current-state badge.
- **Card** (`components/card`): A bounded content region for a single object, summary, or grouped action.
- **Case Study Card** (`components/case-study-card`): A concise customer project summary with a challenge, intervention, and documented outcome.
- **Changelog** (`components/changelog`): A dated release history grouped by version and change category.
- **Comment Thread** (`components/comment-thread`): Show nested collaboration comments and an optional consumer-owned reply, editing and resolution flow.
- **Content Section** (`components/content-section`): A responsive editorial section with copy, actions, and an optional media or proof panel.
- **CTA** (`components/cta`): A conversion block with a clear next action.
- **Feature Grid** (`components/feature-grid`): A responsive list of capabilities or benefits.
- **Footer** (`components/footer`): A semantic page footer for navigation, metadata, and legal links.
- **Footnotes** (`components/footnotes`): Numbered citations, linked explanatory notes, and explicit return destinations.
- **Hero** (`components/hero`): A first-viewport introduction for product, documentation, and launch pages.
- **Location Card** (`components/location-card`): A branch or office summary with contact details, directions, and accessibility information.
- **Message Thread** (`components/message-thread`): Present chronological messages with sender, time, attachments, and delivery states.
- **Newsletter Signup** (`components/newsletter-signup`): A focused email capture block with semantic form controls and compact supporting copy.
- **Page Header** (`components/page-header`): A page-specific introduction with breadcrumbs, headings, metadata and local actions.
- **Partners Strip** (`components/partners-strip`): A logo or partner proof row with semantic list structure and theme-safe styling.
- **Process Steps** (`components/process-steps`): An ordered explanation of a customer journey or repeatable process.
- **Quote** (`components/quote`): A pull quote or testimonial block with citation.
- **Recent Posts** (`components/recent-posts`): A semantic article-list component for blog previews and latest insights.
- **Resource Links** (`components/resource-links`): A compact link collection for docs, examples, templates, and external references.
- **Service Card** (`components/service-card`): A service offer with scope, included benefits, optional price, and a conversion action.
- **Stack** (`components/stack`): A vertical layout primitive for consistent spacing.
- **Team Grid** (`components/team-grid`): A responsive people grid for profiles, roles, and compact bios.
- **Testimonial Rail** (`components/testimonial-rail`): A scroll-safe testimonial layout for customer quotes and builder proof.

## Tools

- **Agent Card** (`components/agent-card`): Agent identity, assigned work, capabilities and application-reported metrics.
- **Approval Panel** (`components/approval-panel`): Pending review of a specific proposed action, its affected scope and decision evidence.
- **Calculator Panel** (`components/calculator-panel`): A form-driven calculation panel with visible assumptions, results and an optional breakdown.
- **Diff Viewer** (`components/diff-viewer`): Show unified or split document changes with line numbers and expandable context.
- **Evidence Receipt** (`components/evidence-receipt`): Content-addressed receipt presentation with explicit provenance and an externally supplied verification result.
- **Execution Trace** (`components/execution-trace`): Show hierarchical execution spans, duration, state, inputs and evidence, with a chronological view.
- **Generator Panel** (`components/generator-panel`): A form-forward tool panel for small generators, prompts, and preview controls.
- **JSON Viewer** (`components/json-viewer`): Inspect parsed JSON keys and values using native disclosures, type labels and search.
- **Log Viewer** (`components/log-viewer`): Inspect timestamped structured log records with local search, severity, and opt-in follow-tail.
- **Permission Matrix** (`components/permission-matrix`): Semantic role and capability comparison with optional permission-change requests.
- **Terminal Viewer** (`components/terminal-viewer`): Render command output as bounded text with a small allowed ANSI style set.
- **Verification Gate** (`components/verification-gate`): A set of required verification checks and a conservative derived overall status.
- **Workflow Graph** (`components/workflow-graph`): Render a bounded directed workflow and its textual dependency list.

## Behavior-enabled composition

- Dropdown Menu + Icon + Button: use a real button with an accessible label; the optional `sitekit.js` layer adds menu focus movement, Escape, outside-click close, and `aria-expanded` state.
- Drawer + Header/Navigation: use a labeled panel, a real close button, and `data-sk-drawer-open` / `data-sk-drawer-close` hooks for a nonmodal secondary panel; Tab follows normal document order.
- Modal + Button: use a native `<dialog>` with `data-sk-modal` and a labeled heading; the optional behavior layer restores focus and traps Tab.
- Popover + Tooltip: use these for contextual information, never for essential content or a replacement for a form label.
- Header + Navigation + Theme: keep landmarks and use `data-sk-theme-toggle` or `data-sk-theme-select` for optional persistence.
- Table + Badge + Metadata Panel: keep table captions and scoped headers; use badges as redundant status labels.

## Compatibility boundary

SiteKit v1 keeps schemas, semantic templates, generated CSS, layout recipes, responsive contracts, and documented progressive hooks stable. Consumers remain responsible for correct downstream content, framework integration, and accessibility testing of their complete compositions.

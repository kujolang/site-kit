# Choosing SiteKit components

Use the generated [component index](../../components.md) for names and categories. The [distribution registry](../../../dist/component-manifest.json) provides the canonical IDs, composition dependencies, variants, property bindings, keyboard guidance and runnable HTML fragments. The [initiative tracker](tracker.json) records which expansion candidates have passed acceptance. Refer to each component's example and documentation when authoring HTML.

## Local discovery

Run the optional SiteKit developer CLI in a built SiteKit checkout or from a project with a managed installation that includes the generated component registry. In a source checkout, use `node packages/sitekit-cli/bin/sitekit.cjs` in place of `sitekit` if the package is unavailable on PATH.

```sh
sitekit components list --json
sitekit components list --category Commerce
sitekit components list --static-only
sitekit components list --requires-js
sitekit components search "workspace"
sitekit components show app-shell
sitekit components example button-group --json
sitekit components schema table-of-contents --json
sitekit components dependencies page-header
```

Use `--registry ./vendor/sitekit/component-manifest.json` for an unmanaged vendored copy. The `schema` command reads and verifies the source schema from a SiteKit checkout. The JavaScript and static filters use explicit classification, so consult the existing documentation for unclassified entries and for the fallback of each enhanced component. The optional project-local Kujo adapter installs with `sitekit kujo install` and can route `kujo sitekit components` from the project root.

## Select by surface

| Surface | Starting composition | Boundary |
| --- | --- | --- |
| Static site and local business | [Hero](../../../components/hero/hero.md), [Card](../../../components/card/card.md), [Content Section](../../../components/content-section/content-section.md), [Form](../../../components/form/form.md), Footer | Use semantic HTML for opening hours, addresses and service lists until dedicated contracts are accepted. |
| Documentation | [Documentation Workspace recipe](../../documentation-recipes.md), Table of Contents, [Code Block](../../../components/code-block/code-block.md), Keyboard Shortcut, Collapsible | Choose Breadcrumbs for parent-page links and Table of Contents for links within the current page. |
| Analytics or finance | App Shell, Page Header, [Stats Bar](../../../components/stats-bar/stats-bar.md), [Table](../../../components/table/table.md), Scroll Area, [Date Input](../../../components/date-input/date-input.md) | Use a captioned data table for precise values. Check the registry for a chart or advanced table before using any proposed identifier. |
| CMS, CRM or collaboration | App Shell, Page Header, Avatar Group, [Tabs](../../../components/tabs/tabs.md), [Metadata Panel](../../../components/metadata-panel/metadata-panel.md), [Rich Text Editor](../../../components/rich-text-editor/rich-text-editor.md), Status Bar | The application owns document state, permissions, persistence and conflicts. |
| Commerce | [Product Grid](../../../components/product-grid/product-grid.md), [Product Card](../../../components/product-card/product-card.md), [Checkout Summary](../../../components/checkout-summary/checkout-summary.md), [Pricing Table](../../../components/pricing-table/pricing-table.md), Aspect Ratio | Use SiteKit for the presentation layer around authoritative product, checkout and payment services. |
| Developer or agent workspace | App Shell, Status Bar, [Code Block](../../../components/code-block/code-block.md), Metadata Panel, [Badge](../../../components/badge/badge.md), Table | Present status and evidence supplied by the application. Use explicit unknown or pending text when provenance or decisions are missing. |

### Wave 1 candidates

| Component | Choose it for | Related choice |
| --- | --- | --- |
| [App Shell](../../../components/app-shell/app-shell.md) | Persistent landmarks and application work areas | Header and Footer for a document-style layout |
| [Aspect Ratio](../../../components/aspect-ratio/aspect-ratio.md) | Reserving a responsive media frame | Image or Video for a complete captioned media component |
| [Avatar Group](../../../components/avatar-group/avatar-group.md) | Several named participants and an overflow disclosure | Avatar for one identity, Team Grid for full profiles |
| [Bottom Navigation](../../../components/bottom-navigation/bottom-navigation.md) | A few peer destinations with active context | Navigation for a wider link set |
| [Button Group](../../../components/button-group/button-group.md) | Attached commands with ordinary Tab order | Toolbar for arrow-key movement, Segmented Control for a selected mode |
| [Collapsible](../../../components/collapsible/collapsible.md) | Independent disclosure using native details | Accordion for a set of related disclosures |
| [Keyboard Shortcut](../../../components/kbd/kbd.md) | Documenting keys, chords or sequences | Code Block for text commands |
| [Mega Menu](../../../components/mega-menu/mega-menu.md) | Grouped links and featured content within site navigation | Navigation for shorter link lists, Dropdown Menu for commands |
| [Page Header](../../../components/page-header/page-header.md) | A page title, breadcrumbs and its local actions | Header for site-wide navigation, Hero for a campaign introduction |
| [Scroll Area](../../../components/scroll-area/scroll-area.md) | Keyboard-reachable scrolling inside a region | Normal page scrolling for general reading |
| [Sidebar](../../../components/sidebar/sidebar.md) | Nested application navigation and a compact desktop rail | Bottom Navigation for a few mobile destinations, Drawer for an overlay |
| [Status Bar](../../../components/status-bar/status-bar.md) | Persistent application status in a compact strip | Alert for prominent feedback, Progress Bar for one progress value |
| [Table of Contents](../../../components/table-of-contents/table-of-contents.md) | Navigating headings within a document | Breadcrumbs for parent pages |
| [Toolbar](../../../components/toolbar/toolbar.md) | Three or more workspace actions with an enhanced arrow-key focus sequence | Button Group for attached actions with ordinary Tab navigation |

### Author a page

1. Vendor the entire `dist/` directory and keep its sibling font files and licenses. Load `sitekit.css` in the document head. Add `sitekit.js` only when the selected contract needs an enhancement.
2. Start with the canonical HTML fragment. Preserve semantic elements, labels, documented classes and hooks. Use unique instance IDs and matching targets. Prefix IDs in detached repeat instances with the existing helper when using SiteKit JavaScript.
3. Supply trusted structure and escape text from application data. Keep application actions, submission, payment, permissions and verification authoritative in the host. Check the documented variant syntax before setting attributes.
4. Verify the result with native keyboard navigation, script-free fallbacks, narrow reflow, all supported themes and the browser matrix.

## MCP discovery handoff

The public [Kujolang catalog server](https://github.com/kujolang/kujolang-mcp) currently exposes project, skill and workflow records. `get_catalog_item` with slug `sitekit` gives project-level discovery. Component-level registry search and retrieval belong to a separately reviewed integration there. The reusable [MCP framework](https://github.com/kujolang/mcp) and Kujo core need no changes for the local SiteKit CLI or vendored registry.

- Pin a reviewed SiteKit commit and the generated registry digest alongside the existing catalog provenance, using a build-time import. Validate schema version, unique IDs, bounded input and records before generating native and Worker artifacts.
- Propose a separate read-only component collection with category, classification and JavaScript filters. Keep list/search output compact and reserve full authoring contracts, dependencies and canonical example fragments for exact-ID retrieval.
- Retain the existing project lookup contract. Treat published examples as branded source artifacts, escape them in renderers, and resolve source links from the pinned revision. Design the server to work without runtime network fetches or arbitrary path inputs.
- Require native/Worker parity, deterministic sync and output, missing-ID and unknown-filter tests, source/hash checks and a review of response and tool boundaries before a separately authorized release.

## Public showcase handoff

The separately maintained [showcase repository](https://github.com/kujolang/sitekit.kujolang.ai) vendors the full distribution and a pinned source registry. From a clean, built and committed SiteKit checkout, refresh it with the showcase's documented `python3 scripts/sync_sitekit.py /path/to/site-kit`. Follow the showcase's existing local static rendering workflow and keep public route identities stable. Upstream SSG route migration has its own scope.

- Derive counts and filters from the imported manifests in `scripts/build_site.py` and remove its fixed 86-component assertion and display values. Render optional registry fields safely, including composition variants with an example ID and no selector or notes.
- Keep `/components/<slug>/`, `/previews/<slug>/` and `/api/components/<slug>.json` stable. Extend the existing catalog and playground with classification, JavaScript and optional-module filters and source-backed dependencies. Load optional scripts in the previews that use them.
- Dogfood accepted shell, navigation and control components incrementally. Preserve working static links and examples, reviewed snippet copying, keyboard focus and existing SEO routes. Check both the old pinned baseline and new pin through `npm run build`, `npm run check` and `npm test`. Require separate authorization for production deployment.

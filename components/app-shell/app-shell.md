# Application Shell

Use Application Shell for a reporting, administration, or developer workspace. It lays out top navigation, primary links, the page's work area, related context, and a footer. A simple content page can use a regular page container.

## Use in a page

Copy [the application template](app-shell.html) into the page body and load `dist/sitekit.css`. It composes [Header](../header/header.md), [Navigation](../navigation/navigation.md), and [Skip Link](../skip-link/skip-link.md). The layout example in [the original shell](../../layouts/app-shell.html) remains an independent reference. Theme colors and spacing follow SiteKit tokens, including consumer overrides.

Use one `main` on the page. If embedding a workspace in an existing `main`, use a named `section` for the primary content as shown in the [flow example](example.html). Name the top navigation and sidebar differently. The first skip link targets the content ID. When embedding multiple instances, assign unique IDs and update every corresponding link and label reference.

## Regions and responsive layout

| Region | Markup |
| --- | --- |
| Shell | `div.sk-app-shell` |
| Top navigation | Optional `header.sk-app-shell__header` containing a named `nav` |
| Workspace | `div.sk-app-shell__workspace` |
| Primary sidebar | Optional `nav.sk-app-shell__primary` inside the workspace, before the content |
| Primary content | `main.sk-app-shell__content`, or a named section for an embedded workspace |
| Context | Optional named `aside.sk-app-shell__context` inside the workspace, after the content |
| Footer | Optional `footer.sk-app-shell__footer` after the workspace |
| Status | Optional `.sk-app-shell__status` in the footer. Add `role="status"` on the specific text that changes. |

The shell supports page flow and viewport modes. Page flow is the default and is suitable for embedded and standalone workspaces. The workspace stacks in source order below the core medium width. Above it, the primary content takes most of the width, and the optional side regions occupy columns only when present. For an [Application Sidebar](../sidebar/sidebar.md), use both `.sk-app-shell__primary` and `.sk-sidebar` on the same direct workspace child. Its compact mode gives the released column width to the workspace.

Set `data-variant="viewport"` on the standalone shell to give each workspace region its own scrollbar on sufficiently wide and tall screens. The header and footer remain in view. Give each scrolling region `tabindex="0"` and a visible focus indicator so people can scroll with the keyboard. When using ordinary page flow, put `tabindex="-1"` on the skip target so it can receive focus without introducing another Tab stop.

Viewport mode is intended for the page's only application frame. Keep header and footer content compact at large text sizes; use page flow for extensive header or footer content. Short and narrow viewport fallbacks use document scroll. It inherits the browser's native scroll and forced-colors behavior.

## State and integration

This component has no initialization, emitted events, or JavaScript requirement. The application sets the current destination with `aria-current="page"` and owns background-task state. Place status, loading, warning, or error messages inside the region to which they apply. Announce concise status changes and keep high-frequency events out of live regions.

Use the [flow preview](example.html) or [viewport preview](example-viewport.html) with the local stylesheet. The [schema](app-shell.schema.json) records variants, slot bindings and responsive behavior. [WAI-ARIA APG landmark guidance](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/)

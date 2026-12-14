# Application Sidebar

Application Sidebar provides named, persistent navigation for a workspace. Use [Navigation](../navigation/navigation.md) when a small group of top-level links can fit in the header.

## Use in a workspace

Load `dist/sitekit.css` and copy the [expanded example](example.html). Use the sidebar independently, or give the sidebar’s own `nav` both `.sk-app-shell__primary` and `.sk-sidebar` as a direct child of an [Application Shell](../app-shell/app-shell.md) workspace. This lets the shell reclaim space when the sidebar is compact. Prefix destination IDs and their fragment links when repeating an example on a page.

The default variant shows full labels. To let a user switch to compact mode, place a visible checkbox label with class `.sk-sidebar__mode` in the header. Space toggles the checkbox; CSS updates the current instance. The [rail example](example-rail.html) is always compact via `data-variant="rail"`. In a compact sidebar, a label only becomes visually hidden when the item has an icon. Its text remains available as the link's accessible name. Use distinctive icons and provide a visible alternative for people who do not recognize them. Rail links use the pinned [Tabler sprite](../../icons/README.md); the standalone example inlines glyphs from it so it also works off disk.

| Region | Markup |
| --- | --- |
| Header | `.sk-sidebar__header` for identity or a labeled checkbox |
| Body | `.sk-sidebar__body`, containing a heading and one or more list groups |
| Group | A list or a native `details` whose `summary` names a nested list |
| Destination | `a.sk-sidebar__item` containing optional decorative `.sk-icon`, meaningful `.sk-sidebar__label` and optional count |
| Footer | `.sk-sidebar__footer` for help and utilities |

Use `aria-current="page"` on the active route. The active item shows an inline border even when its label is visually hidden. Consumer-generated links own their route and current state. Include visible status text if a badge's significance would otherwise be unclear. Tab reaches each control, and Enter or Space toggles a native group. Groups remain labeled in compact mode. There are no library events; observe native checkbox `change` or group `toggle` if needed.

## Mobile and optional persistence

Application Shell stacks the sidebar before primary content on narrow screens. That works with CSS alone. For a mobile-only secondary panel, place the sidebar markup within [Drawer](../drawer/drawer.md), add the Drawer opener and dismissal controls, and load `dist/sitekit.js` for Drawer behavior. A standalone static menu remains the simplest fallback. Drawer is a nonmodal presentation; use an application-owned modal flow when navigation must trap focus. The Sidebar does not relocate markup or synchronize duplicated navigation.

To remember compact mode, set the checkbox's initial `checked` state from a consumer preference and listen for its native `change` event. Scope the preference by workspace, allow storage failures, and store only the Boolean. Nothing is persisted by default. Both display modes inherit theme tokens and work without JavaScript. See [the schema](sidebar.schema.json) and [the template](sidebar.html).

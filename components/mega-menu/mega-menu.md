# Mega Menu

Mega Menu groups many site destinations by task or content category. Use [Navigation](../navigation/navigation.md) for a simple list of links. Use a desktop application menu for command semantics.

## Markup and behavior

Load `dist/sitekit.css` and copy the [runnable catalog example](example.html). Use a named `nav.sk-mega-menu` with a list of direct links and native disclosure groups. Set `open` to present a group initially expanded. Omit it when links should start collapsed. Separate panels remain independent unless the consumer deliberately assigns a shared native `name`. Prefix IDs when repeating the sample and update the corresponding ID references.

| Region | Markup |
| --- | --- |
| Direct link | Optional `a.sk-mega-menu__direct` for critical destinations |
| Disclosure | `details.sk-mega-menu__item` with a named `summary` |
| Panel | `.sk-mega-menu__panel` containing sections with visible group headings |
| Link group | `.sk-mega-menu__links` with ordinary links and optional descriptions |
| Featured content | Optional `.sk-mega-menu__feature` with its own label and link |

Tab follows the document order, and Enter or Space changes the native expanded state. Closed groups are skipped in keyboard navigation. Use ordinary links so visitors retain expected browser link behavior. If an external action closes a focused panel, focus its summary before closing. Observe native `toggle` events if the application needs to mirror open state.

Panel display is in normal flow. The columns respond to available width and stack on small screens. The panel avoids trapping focus or covering other content, and a pointer hover does not open or close it. The current version has one visual variant, uses semantic theme tokens and requires no library script. Mobile navigation can include the same structure inside an existing header or drawer. See the [schema](mega-menu.schema.json) and [source template](mega-menu.html). [WAI-ARIA APG disclosure guidance](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)

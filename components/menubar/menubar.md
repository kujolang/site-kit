# Menubar

Menubar arranges a desktop application's command groups. Use Navigation for site links and Context Menu for record-specific actions. Copy the [workspace example](example.html), keeping the labeled `[data-sk-menubar]` list and the native `details` and `summary` markup for every command group.

## Options and behavior

Add links or buttons inside each menu list. Add a nested `details[data-sk-menu-branch]` inside a list item for a submenu. Mark decorative separators using `data-sk-menu-divider`. Keep disabled buttons disabled. If an action shows a shortcut, render a visible Keyboard Shortcut label and bind its actual key through the application.

Load SiteKit CSS and the optional shared classic script `modules/context-menu.js`. Then call `SiteKitModules.menubar(root)`. The returned cleanup restores the authored disclosure states and native tab stops. Outside a script-capable context, commands use ordinary native links, buttons and disclosures.

The enhanced bar uses one Tab stop. Left and Right move among the top-level groups in reading direction. Up, Down, Enter and Space open the current group. Within a menu, Up, Down, Home and End move focus among available items. The horizontal arrows open or leave submenus, or advance to the adjacent top-level category. Escape restores focus to the closed branch. The bar wraps, and lists expand in flow at narrow widths.

The module moves focus and manages local opening state. An action marked `data-sk-menu-action` emits the bubbling `sk:menu-action` event, and the application decides whether and how to perform it. The component uses the active theme's surface, text, border and focus tokens.

[WAI-ARIA APG menubar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/)

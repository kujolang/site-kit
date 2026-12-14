# Context Menu

Use Context Menu for actions on a specific selected record or visible target. Keep the visible **Document actions** disclosure so touch, keyboard and script-free users have a direct route to the actions. Use Toolbar for application-wide controls.

Copy the [runnable example](example.html) and load SiteKit CSS. The focusable context target uses `data-sk-context-target`. Every level uses `details[data-sk-menu-branch]`, an accessible `summary`, and a direct child list. Compose links, consumer-owned buttons, nested details and optional `data-sk-menu-divider` list items.

## Opt in

Load `modules/context-menu.js` from the vendored distribution as a classic script. Call the `context-menu` initializer on `SiteKitModules` with the root after inserting it. The return value restores native roles, authored open state and event handlers. Reinitializing a live root returns the same disposer. Script-free disclosure, links and native disabled buttons remain available.

The focused target accepts Shift+F10 and the Context Menu key. A mouse context click opens at the pointer. Up and Down move through enabled actions, and Home or End moves to the ends. The direction-aware horizontal arrow opens a nested branch. The opposite arrow or Escape closes one branch and returns focus to its trigger. Tab leaves the widget and outside pointer interaction closes it.

Use native disabled buttons or set `aria-disabled="true"` on unavailable actions. For a command button, set `data-sk-menu-action` and listen for the bubbling `sk:menu-action` event on the root. The application owns dispatch and effects. A link retains its normal navigation. The menu uses theme tokens and clamps pointer placement to the viewport. Native summary remains available when devices do not expose a dedicated context gesture.

[WAI-ARIA APG menu pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/)

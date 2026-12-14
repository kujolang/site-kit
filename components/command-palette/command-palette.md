# Command Palette

Open a searchable action list inside a native modal. Use the palette for a short route to known commands and destinations. Keep essential navigation in ordinary labeled links or a sidebar.

## Authoring and loading

- Copy the [grouped report example](example.html) or [shortcut example](example-shortcuts.html) into a page with the SiteKit stylesheet. Every dialog, input and result-list ID must be unique within a document.
- The authored palette root contains a hidden native launcher, a labeled dialog, listbox, search input, close button and live status. Author fallback navigation with ordinary local links. Use `data-sk-command-id` for stable command keys, `data-sk-command-category` on a group, and optional `data-sk-command-keywords` and `data-sk-command-shortcut` on a link.
- Load `dist/modules/command-palette.js` explicitly. The classic script registers an initializer and has no automatic behavior. Core SiteKit JavaScript is optional.

```html
<link rel="stylesheet" href="./sitekit/sitekit.css">
<script src="./sitekit/modules/command-palette.js"></script>
```

```js
const root = document.querySelector(".sk-command-palette");
const dispose = SiteKitModules["command-palette"](root, {
  providers: [
    (query, { signal }) => signal.aborted || !/billing/i.test(query) ? [] : [
      { id: "billing", label: "Open billing settings", category: "Workspace", shortcut: "G then B" },
    ],
  ],
  recent: ["reports"],
});
root.addEventListener("sk:command", event => {
  if (event.detail.id === "billing") document.querySelector("#report-settings").scrollIntoView();
});
// Call dispose() before removing or rebuilding this palette.
```

## Configuration, state and events

Each provider receives the query and an abort signal. Return an array or promise of records with `id`, `label`, optional `category`, `keywords`, `shortcut`, and `disabled`. The module renders all provider values as text. A provider response has no URL or executable field. The consumer implements those actions through the bubbling and cancelable `sk:command` event, whose detail contains `id`, `label`, and `query`. Cancel the event to leave the palette open and suppress default navigation. The module recognizes five providers and at most 200 unique commands. Local command IDs take priority over provider duplicates. Loading, no matches and provider failure appear in the live status. Pending requests are aborted when replaced, closed or disposed. Providers should stop their own work when signaled.

Recent commands are session-local to the component. The `recent` option seeds up to five IDs and no data is saved automatically. `hotkey` can be a single key or `null` to disable the keyboard launcher. The default shortcut is scoped to the palette root. Set `shortcutTarget` to a containing application region for workspace-wide use or to `document` for a single document-wide palette. `messages` overrides status strings and accepts a `count(n)` formatter. Keep the keycap label aligned with configuration.

## Accessibility and responsiveness

The browser supplies modal focus containment. The module focuses the search input and gives arrow-key movement through enabled options. Enter invokes the active result. Escape or the close button dismisses and restores focus. State and group information are explicit text and semantics. Theme tokens style the panel, current option and backdrop. The bounded result surface scrolls and wraps narrow content.

The fallback navigation remains available with the optional module absent and on disposal. Authored fallback links should use real destinations, and consumers should keep business authorization and command execution in their own code. Command shortcut labels in result rows do not register bindings. Use a short command list and keep provider labels meaningful in the active locale.

See [Modal](../modal/modal.md), [Keyboard Shortcut](../kbd/kbd.md), the [WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and the [cmdk component anatomy](https://github.com/dip/cmdk).

# Workspace Tabs

Open several local documents in one workspace. Use ordinary Tabs for a fixed set of views and ordinary Navigation for routes that leave the workspace.

## Authoring and loading

- Copy the [three-document example](example.html) or the [overflow example](example-overflow.html) into a semantic page with SiteKit CSS.
- The strip holds fragment links with unique IDs. Each `href` targets a direct child of the panels region marked `data-sk-workspace-panel`. Give each tab a literal title. The optional `data-pinned` and `data-dirty` flags preserve useful text in the fallback, visual state and accessible tab name.
- Include the native selection and action controls inside the hidden `data-sk-workspace-actions` region. The module owns their availability. The static fallback presents the fragment links and all their readable sections.
- Load the classic `dist/modules/workspace-tabs.js` script at the point where the application opts in. Core SiteKit JavaScript has no dependency on this script.

```js
const workspace = document.querySelector(".sk-workspace-tabs");
const dispose = SiteKitModules["workspace-tabs"](workspace, {
  activeId: "workspace-notes",
  canClose: ({ id }) => savedDocuments.has(id),
});
workspace.addEventListener("sk:workspace-activate", event => {
  history.replaceState(null, "", "#" + encodeURIComponent(event.detail.id));
});
// Call dispose() before replacing the workspace.
```

## Interaction, state and events

Use Tab to reach the active document along with the controls that follow the strip. Arrow keys activate the next or previous document and account for right-to-left order. Home and End move to the first and last documents. Alt+Shift+Left or Right and the ordinary movement buttons reorder documents within their pinned or unpinned group. The All documents selector supplies an alternative to scrolling the tab strip. Delete or Close document requests closing. The selected neighbor takes focus after the active document closes.

The host can append a matching fragment link and panel, remove both, or update `data-dirty` and `data-pinned`. The module refreshes when these authored elements change. The active item starts from `activeId` or the first eligible tab. A pinned document must be unpinned before closing. Closing a dirty document additionally requires `canClose(detail)` to synchronously return true. Apps with asynchronous confirmation can cancel the request, show their own dialog and make the confirmed application change afterward.

Bubbling `sk:workspace-activate`, `sk:workspace-pin`, `sk:workspace-reorder`, `sk:workspace-before-close` and `sk:workspace-close` events report `id`, `pinned` and `dirty`. The before-close event is cancelable. The widget owns its visible workspace presentation, while persistence, navigable document IDs and dirty decisions remain consumer state. Disposing disconnects observers and restores the native roles, visibility and focus treatment of the remaining markup. User-driven ordering and closed-document removal survive disposal. The optional `messages` object can replace state, feedback and pin labels.

## Presentation and limitations

The component scrolls only the tab strip on narrow screens and groups its action controls below. When the strip overflows, a track shows the visible portion and updates as you scroll. Selecting a document from the chooser reveals its tab without moving the page. Tokens follow the active theme. Pinned and unsaved states use text as well as styling. The enhancement expects up to 100 open documents with existing, locally rendered panels. It does not fetch document bodies or enforce application permissions.

See [Tabs](../tabs/tabs.md), the [WAI-ARIA tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) and [VS Code UX guidelines](https://code.visualstudio.com/api/ux-guidelines/overview).

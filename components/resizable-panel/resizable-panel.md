# Resizable Panel

Use this component to give readers working room for two related panes, such as a report and its notes. Use [Application Shell](../app-shell/app-shell.md) for a page frame or ordinary CSS Grid when sizing never changes.

## Use

Copy the [horizontal example](example.html) or [vertical example](example-vertical.html) and load `dist/sitekit.css`. The same markup presents the two panes in document order without script. Opt in locally to the resize interaction:

```html
<script src="./sitekit/modules/resizable-panel.js"></script>
<script>
  const initialize = SiteKitModules['resizable-panel'];
  const removeResize = initialize(document.querySelector('.sk-resizable-panel'));
</script>
```

Place the primary pane, focusable named separator, and secondary pane in the split wrapper in that order. Give the primary pane a unique ID and name both panes. Place optional collapse and reset buttons in the controls wrapper. Use `tabindex="0"` when a scrolling pane has no reliably reachable focus target. A pane can contain an independently initialized group.

`data-orientation="horizontal"` arranges the panes side by side. Use `vertical` to place them above and below each other. Above the small container breakpoint, the available size excludes the separator. The minimum, maximum and default in `data-panel-min`, `data-panel-max` and `data-panel-default` are percentages of that space assigned to the first pane. The second gets the remainder. Require `0 < minimum ≤ default ≤ maximum < 100`; defaults are 20, 50 and 80 percent respectively. Set `--sitekit-panel-height` on a vertical group when its host needs to reserve another height.

## Interaction and state

Drag the visible handle with mouse, stylus or touch, or focus it and use the arrow keys corresponding to the split axis. Arrow keys move by two percentage points and Shift+Arrow moves by ten. Home and End reach the size bounds. A collapse button enables the matching fully collapsed endpoint and remains reachable to restore it. When the primary pane can collapse, Enter switches between collapsed and its last expanded allocation. Reset applies the authored default. Horizontal pointer and key movement follow right-to-left layout when applicable.

The separator exposes orientation, primary pane ID and current/minimum/maximum percentages. The module announces a committed change through the bubbling `sitekit:panelresize` event with `{ first, second }` percentage values. It emits once per completed drag or keyboard/button change. Intermediate visual drag updates do not emit events. A canceled drag keeps the most recent size.

The script only manages two direct panes per group. Compose nested instances for more panes. A group below the small container breakpoint stacks its panes and hides the handle. Collapse controls remain available so a previously collapsed pane can be restored. In forced colors, the named focusable handle and its decorative grip identify the separator. Themes are inherited, and resizing has no animation.

## Persistence and lifecycle

Pass a unique `{ storageKey: 'workspace-report-pane' }` to store only the first-pane percentage. Storage is optional, invalid saved values fall back to the authored default, and denied storage keeps resizing usable. Avoid sharing keys between unrelated workspaces.

The initializer returns a disposer. Reinitializing an active group returns the same disposer. Disposal removes its listeners and restores author markup and pane sizing. It leaves the optional user preference in storage. See the [schema](resizable-panel.schema.json). [WAI-ARIA APG window splitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/)

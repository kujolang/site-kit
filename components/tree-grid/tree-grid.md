# Tree Grid

Use Tree Grid for hierarchical records with tabular metadata, such as documentation files, folder ownership, or parent and child tasks. Use [Tree View](../tree-view/tree-view.md) for one hierarchy without columns, or [Table](../table/table.md) when the rows have no parent/child relationship.

## Markup and fallback

Copy the [documentation repository](example.html) into a page that loads SiteKit CSS. Author one captioned native table with scoped column and row headers. Every body row uses a unique `data-tree-id` and a `data-tree-label`. Children identify their parent with `data-tree-parent`. Write rows in depth-first reading order, with parents before their children. Include readable parent context in the row header for consumers who use the plain table.

Provide a native button with `data-sk-tree-toggle` inside each expandable row's identifying cell. Mark enhanced-only content with `data-sk-tree-grid-controls hidden`. Use `data-tree-open` to open branches initially after enhancement. Without the module, the table presents all authored rows, including the child rows, with ordinary table semantics.

For selection, add `data-selectable` to the component. Supply an optional labeled native checkbox with `data-sk-tree-select` for each selectable row. Mark its column header and cells with both `data-sk-tree-grid-selection` and the controls hook. Use native disabled on a row checkbox when selection is unavailable. Omit `data-selectable` for the [browsing-only variant](example-readonly.html).

## Enhance and control the grid

Load `modules/tree-grid.js` as a classic script.

```js
const root = document.querySelector('.sk-tree-grid');
const tree = SiteKitModules['tree-grid'](root);
console.log(tree.state());
```

The grid has one roving row tab stop. Up and Down move through visible rows, while Home and End reach the first and last rows. The branch-forward arrow expands the row or moves to its first child. The opposite arrow closes an expanded row or moves to its parent. Those arrows follow reading direction. Enter toggles an expandable row. Space toggles selection where available. The module announces expansion and selection changes and describes each row’s level and sibling position.

The toggle and checkbox controls remain available to pointer users and through the named row semantics. For a small number of columns, place additional metadata in table cells. The focused scroll wrapper keeps wide tables locally scrollable as the document reflows.

`sk:tree-grid:toggle` bubbles with `{ id, expanded }`. `sk:tree-grid:selection` bubbles with `{ selected }` as an array of row IDs. `tree.state()` returns expanded and selected ID lists, including selections under collapsed branches. Call `tree()` to restore native markup before replacing the data or removing the instance. The application owns any persistent selection, hierarchy and permissions.

See the [source schema](tree-grid.schema.json), [examples](examples.json) and [WAI-ARIA Tree Grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/).

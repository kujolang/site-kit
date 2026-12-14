# Kanban Board

Use Kanban Board to organize a set of work cards into named workflow columns. Use [Sortable List](../sortable-list/sortable-list.md) for a single sequence, or [Data Table](../data-table/data-table.md) for records that need sortable columns.

## Author a board

Load SiteKit CSS and copy the [publishing board](example.html). The source order sets the logical order of lanes and their cards. Render every lane as a named section using `data-sk-reorder-lane`. Give the native list a `data-sk-reorder-list` ID and a meaningful name. Cards use `data-sk-reorder-item` IDs unique throughout the board. Reuse [Card](../card/card.md) for the card surface and give each card title a heading appropriate to its lane.

The optional `data-sk-reorder-count` text shows each lane’s count. Use `data-sk-reorder-empty` for a readable empty-lane message. Render those values in the initial HTML for the scriptless preview. More lanes use the same markup. At narrow sizes the grid stacks in document order.

## Movement and status

Load the shared classic script at `modules/sortable-list.js`, then initialize the board.

```js
const root = document.querySelector('.sk-kanban-board');
const board = SiteKitModules['kanban-board'](root);
root.addEventListener('sk:reorder:move', ({ detail }) => {
  saveBoardOrder(detail.order);
});
```

A pointer can drop a card before or after another card or onto a lane. The handle supports Alt with Up or Down within a lane and Alt with Left or Right across lanes. Horizontal shortcuts follow the reading direction. Explicit named Up, Down, Previous column and Next column buttons support the same operations. Column buttons append the card to its destination lane. A live message announces successful moves, and the board keeps keyboard focus with the card.

Use `data-sk-reorder-disabled` on a card or `data-sk-reorder-locked` on a lane. Consumers can cancel the bubbling `sk:reorder:beforemove` to enforce a workflow rule or own the DOM update. Both movement events expose the item ID, input source and source/destination coordinates. `sk:reorder:move` also supplies the current ordered IDs. Call `board.refresh()` after replacing cards or changing their availability. Call `board()` when removing the mounted board. See [Sortable List](../sortable-list/sortable-list.md) for the shared event and lifecycle contract.

SiteKit's responsibilities are interaction and rendering. The consuming application owns assignments, transitions and persistence. The script-free board presents lanes, cards and authored counts as native sections and lists. Enhanced controls fit narrow layouts and follow SiteKit theme tokens.

See the [schema](kanban-board.schema.json), [source fragment](kanban-board.html) and the [Pragmatic drag and drop accessibility guidance](https://atlassian.design/components/pragmatic-drag-and-drop/accessibility-guidelines/).

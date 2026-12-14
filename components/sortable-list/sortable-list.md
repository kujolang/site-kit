# Sortable List

Use Sortable List when people set an ordered sequence, such as a review queue or plan. Use [List](../list/list.md) for content whose order stays fixed. Use [Kanban Board](../kanban-board/kanban-board.md) when cards move between workflow columns.

## Markup and optional script

Copy the [review sequence](example.html) into a page that loads SiteKit CSS. Add `data-sk-reorder` to the named component and `data-sk-reorder-list` with a list ID to the ordered list. Each direct list item needs a unique `data-sk-reorder-item` ID. Use a readable `data-reorder-label` for announcements. The ID may serve as the label when it is readable.

A handle uses `data-sk-reorder-handle`. Labeled buttons can use `data-sk-reorder-move="up"` or `"down"`. Hide the movement controls initially with `data-sk-reorder-controls hidden`. Provide a hidden status paragraph with `data-sk-reorder-status` and `role="status"`. Add `data-sk-reorder-disabled` to an item whose controls should be unavailable, or `data-sk-reorder-locked` to a list whose items should be read-only.

Load `modules/sortable-list.js` as a classic script.

```js
const root = document.querySelector('.sk-sortable-list');
const reorder = SiteKitModules['sortable-list'](root);
const sequence = reorder.state();
```

The browser handles physical pointer gestures from each Move button. Alt with Up or Down moves the focused handle’s item, and the Up and Down buttons offer the same operations. The module keeps focus on the moved item’s action when available and otherwise focuses its Move handle. The status region announces the destination. Dropping outside a list or cancelling a pointer gesture leaves the original order visible.

## Integrate application state

The root emits the bubbling, cancelable `sk:reorder:beforemove` with `id`, `source` and `from` and `to` coordinates. Coordinates contain the list ID and zero-based index. Cancel it to prevent the DOM change, including when the application wants to apply the proposed order itself. The bubbling `sk:reorder:move` carries the same coordinates plus `order` as an array of list IDs and their ordered item IDs. Persist that state through the consuming application.

Use `reorder.state()` to read the current markup and `reorder.refresh()` after changing list items, controls or lock state. Call `reorder()` to dispose the instance and restore authored control visibility. Refresh and reinitialize with the current rendered order. Mounting the same root twice returns its active cleanup.

The list wraps its controls, inherits the current theme and works offline. Without JavaScript the ordered content is readable and movement controls stay hidden. SiteKit moves existing DOM nodes and leaves any application-side authorization, persistence and network handling to the consumer.

See the [source schema](sortable-list.schema.json) and [canonical fragment](sortable-list.html).

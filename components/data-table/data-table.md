# Data Table

Use Data Table for a captioned set of records that needs sorting, filtering or selection. Use [Table](../table/table.md) when readers only need to look up values.

## Basic markup

Copy the [client-side assignments](example.html) fragment. Load the vendored stylesheet and opt into the classic script at `modules/data-table.js`. Every row has a unique, nonempty `data-sk-table-row` identifier. Use `data-sk-table-column` on each column header and its cells, with the same key in each row. Keep the identifying row header visible. Set `data-align` to `end` or `center` for logical alignment. Use `data-sticky` for a bounded scrolling viewport with sticky headers. Each row can expose expandable detail through native `details` in its identifying cell.

```js
const table = SiteKitModules['data-table'](document.querySelector('.sk-data-table'));
console.log(table.state());
```

The initializer returns a callable cleanup. Reinitializing the same mounted element returns the same controller. Dispose before replacing the entire table. Each mounted table has its own query, sorting, page, column, and selection state.

## Client-side behavior

The client variant filters the authored text of data cells with a case-insensitive search and paginates authored rows. `data-page-size` defaults to 20. Each named sort button alternates ascending and descending. Sort comparison uses locale-aware text by default. Set `data-sort-type="number"` on the header and supply a plain decimal `data-sort-value` on cells for numeric order. Text sort values can also override the displayed label. Missing or invalid sort values stay last.

Use a labeled checkbox per row with `data-sk-table-select-row`, and an optional labeled header checkbox with `data-sk-table-select-page`. The header checkbox selects the visible page. Selected IDs persist across sorting, filtering and paging; disabled row checkboxes remain unavailable. Use `data-sk-table-column-toggle` on labeled visibility checkboxes. Use `data-sk-table-bulk="clear"` to remove selection locally; other values dispatch a bulk request for the application to handle.

The host supplies a status paragraph with `data-sk-table-status` and `role="status"`. The module presents the result count, page, empty or loading status, and selection count. A focused pager that becomes disabled moves focus to the result message. Sorting exposes the current order through `aria-sort`, with a visible underline on the current header's sort button.

## Externally managed results

Open the [offline external results demo](demo-external.html) after building SiteKit, or copy the [external result fragment](example-external.html) and set `data-mode="external"`, the page size and initial `data-total`. The table displays the current result page supplied by the application. On `sk:data-table:change`, use the event's `detail.state` to request the next dataset. The data source owns sorting, matching and access rules. When a response arrives, replace the existing body’s child rows with semantic DOM nodes, then call `table.update({ total, page, busy: false })`. Toggle loading with `table.update({ busy: true })`. Use durable row IDs across pages and reject stale out-of-order responses in the consumer. Update does not emit a new request.

```js
root.addEventListener('sk:data-table:change', ({ detail }) => {
  if (['page', 'filter', 'sort'].includes(detail.reason)) {
    loadAssignmentPage(detail.state, table);
  }
});
root.addEventListener('sk:data-table:bulk', ({ detail }) => {
  showBulkReview(detail.action, detail.state.selected);
});
```

Both events bubble. State includes `query`, `sort`, `page` (one-based), `pageSize`, `total`, `busy`, `selected` row IDs and `visibleColumns`. The change event identifies a filter, sort, page, selection or columns update. An action event carries the authored action ID. Buttons inside native row details own their normal browser behavior.

## Responsive and static use

Controls wrap, supported theme tokens cascade, and wide cells scroll inside a named region. Use native table semantics, browser focus, and descriptive control labels. With no JavaScript, render the initial rows, caption and row details. Enhanced controls remain hidden. The client variant paginates existing DOM rows and is suited to bounded collections. Supply a page at a time for large or application-managed collections. SiteKit stores selections in memory and makes no requests. Build rows as native DOM or escape server-rendered data.

See the [source schema](data-table.schema.json), [client fragment](example.html), [external fragment](example-external.html) and [TanStack Table features](https://tanstack.com/table/latest/docs/overview).

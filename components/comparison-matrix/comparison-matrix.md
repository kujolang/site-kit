# Comparison Matrix

A captioned semantic feature matrix with named column and row groups.

## Selection

Compare products, service tiers, or providers across the same features and dimensions.

Use Pricing Table for a sales-first plan comparison or Table for tabular data that is not organized as a matrix.

## Implementation

Copy the [default example](example.html) or the [detailed example](example-detailed.html) into a semantic page that loads `sitekit.css`. The [template](comparison-matrix.html) provides the canonical structure.

The detailed variation uses the alternate example’s authored elements.

## Composition regions

- **table**. A captioned table with scoped column and row headers, one or more row groups, and explicit capability values.
- **region**. A named keyboard-reachable scrolling container for compact layouts.

## Accessibility, responsiveness and themes

Use a named scrolling region and a captioned table with scoped row, row group, and column headers.

Tab reaches the named scrolling region. Native arrow keys scroll the region where needed.

Keep two-dimensional comparisons inside a bounded local scrolling region. The component uses semantic SiteKit tokens across supported themes.

## State and fallback

The consuming application supplies content and any authoritative state. Native HTML remains usable without JavaScript. Use ordinary events from the composed links and controls.

## Limits

Use explicit values such as Included, Add-on, Unavailable or Unknown. A scrollable table preserves two-dimensional comparison at narrow widths. For especially complex header relationships, use explicit headers and unique IDs in addition to testing keyboard and assistive technology.

## Related components

[table](../table/table.md), [pricing-table](../pricing-table/pricing-table.md).

For compact plan rows, use `data-stack-plans` on the table and repeat the column name inside each cell as an aria-hidden `sk-comparison-matrix__plan` label. Keep the real column headers in the table. Matrices without the opt-in attribute retain horizontal scrolling.

# Virtual List

Use Virtual List for large homogeneous rows without embedded interactive descendants. Use Data Table for interactive tabular collections.

## Example

Copy the [runnable example](example.html) and load SiteKit CSS. Keep the visible caption and the authored source data when customizing.

## Enhancement

Load the classic `modules/virtual-list.js` file when using the optional interaction and call the `virtual-list` initializer under `SiteKitModules` with the root. The returned disposal callback restores the fallback.

Pass plain string rows or authored noninteractive list items, optional rowHeight in CSS pixels, and overscan. The viewport preserves scroll position as the DOM window moves. The full-list control renders up to 5,000 bounded plain-text rows with ordinary semantics and no virtualization.

# JSON Viewer

Use JSON Viewer for nested structured values. Use Data List for a record with curated fields.

## Example

Copy the [runnable example](example.html) and load SiteKit CSS. Keep the visible caption and the authored source data when customizing.

## Enhancement

Load the classic `modules/log-viewer.js` file when using the optional interaction and call the `json-viewer` initializer under `SiteKitModules` with the root. The returned disposal callback restores the fallback.

Put valid JSON as escaped plain text in the source region. The module parses at most 100,000 characters, renders up to 500 paths, and caps nesting from a documented maxDepth option. Malformed input retains its original text. Search and copying operate on plain values.

The example keeps raw data in a native disclosure that works without JavaScript. Expand Raw JSON to inspect the entire payload, including paths beyond the structured view limits.

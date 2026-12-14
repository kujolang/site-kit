# Diff Viewer

Use Diff Viewer for a supplied difference and Code Block for unchanged standalone source.

## Example

Copy the [runnable example](example.html) and load SiteKit CSS. Keep the visible caption and the authored source data when customizing.

## Enhancement

Load the classic `modules/log-viewer.js` file when using the optional interaction and call the `diff-viewer` initializer under `SiteKitModules` with the root. The returned disposal callback restores the fallback.

Author a unified table or use the [split example](example-split.html). Include textual addition and removal labels. The optional control copies the original lines and toggles visible whitespace. The application provides differences and source metadata.

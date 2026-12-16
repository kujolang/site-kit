# Log Viewer

Use Log Viewer for structured records and Terminal Viewer for CLI output.

## Example

Copy the [runnable example](example.html) and load SiteKit CSS. Keep the visible caption and the authored source data when customizing.

## Enhancement

Load the classic `modules/log-viewer.js` file when using the optional interaction and call the `log-viewer` initializer under `SiteKitModules` with the root. The returned disposal callback restores the fallback.

Supply records with time, level, source, text and optional details. The module retains at most 5,000 rows and renders up to 480; emit sk:log-records with a record array for incoming entries. The original list stays usable without code. Follow-tail is opt-in.

Author each record with a `data-source` attribute on the list item and separate `data-sk-log-message` and `data-sk-log-source` spans. This keeps source, timestamp and severity out of the message when the enhanced view is initialized.

# Terminal Viewer

Use Terminal Viewer when viewing unactionable CLI output. Use Code Block for portable examples.

## Example

Copy the [runnable example](example.html) and load SiteKit CSS. Keep the visible caption and the authored source data when customizing.

## Enhancement

Load the classic `modules/log-viewer.js` file when using the optional interaction and call the `terminal-viewer` initializer under `SiteKitModules` with the root. The returned disposal callback restores the fallback.

Pass optional text or dispatch sk:terminal-output with text. It renders safe SGR colors, drops other control strings, never opens links, and caps the stream at 32,000 characters. Copy uses the visible plain text.

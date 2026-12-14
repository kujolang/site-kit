# Content Block Editor

Use Block Editor for bounded portable content blocks and Rich Text Editor within complex text block integrations.

Copy the [workspace example](example.html), load SiteKit CSS and keep the visible labels and source reading order. For optional behavior load `modules/block-editor.js` as a classic script and call the initializer under `SiteKitModules` using the canonical component identifier. Keep its cleanup callback.

## State and events

Options accept authored blocks and a trusted types registry of labeled render callbacks, field names and optional validate callbacks. Built-in types are heading, paragraph and quote. Editing keeps 30 undo snapshots and at most 100 blocks. Controls work with ordinary keyboard navigation. Listen for sk:block-change, or call serialize and validate on the returned disposer. The module keeps original static content as progressive fallback and supports a read-only preview.

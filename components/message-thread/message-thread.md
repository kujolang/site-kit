# Message Thread

Use Message Thread for sequential conversations. Use Comment Thread when replies are tied to parent records.

Copy the [workspace example](example.html), load SiteKit CSS and keep the visible labels and source reading order. For optional behavior load `modules/message-composer.js` as a classic script and call the initializer under `SiteKitModules` using the canonical component identifier. Keep its cleanup callback.

## State and events

Optionally pass a messages array with author, time, body, delivery and bounded attachments. Consumers can emit sk:thread-messages at the root with incoming records. Content is literal text. The thread announces incoming counts and preserves the reader’s scroll position. Attachments are restricted to labeled HTTP/HTTPS destinations.

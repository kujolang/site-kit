# Comment Thread

Use Comment Thread for an ongoing discussion anchored to a document or review. Use Message Thread for sequential conversation.

Copy the [workspace example](example.html), load SiteKit CSS and keep the visible labels and source reading order. For optional behavior load `modules/message-composer.js` as a classic script and call the initializer under `SiteKitModules` using the canonical component identifier. Keep its cleanup callback.

## State and events

The native disclosure and reply list remain available without script. Pass an application-owned submit function in the options to enable editing, replying and resolution. The handler authorizes the proposed operation and returns an accepted result with the confirmed text, comment record, or resolved state. Labels and mentions are plain authored content.

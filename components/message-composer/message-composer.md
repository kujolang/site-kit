# Message Composer

Use Message Composer to collect a message while preserving draft edits and native field semantics.

Copy the [workspace example](example.html), load SiteKit CSS and keep the visible labels and source reading order. For optional behavior load `modules/message-composer.js` as a classic script and call the initializer under `SiteKitModules` using the canonical component identifier. Keep its cleanup callback.

## State and events

The form remains disabled without a trusted asynchronous send callback. The callback receives body, a bounded file array and an abort signal. Set an optional initial draft and listen for sk:composer-draft to manage draft state. The module only clears the unchanged accepted draft. Compose Mention Picker for entity selection.

# Mention Picker

Use Mention Picker when selected entities need identity rather than plain nickname text.

Copy the [workspace example](example.html), load SiteKit CSS and keep the visible labels and source reading order. For optional behavior load `modules/mention-picker.js` as a classic script and call the initializer under `SiteKitModules` using the canonical component identifier. Keep its cleanup callback.

## State and events

The initializer can accept local entities with id, label and token or an async search callback receiving the query and an abort signal. Use arrow keys to choose, Enter to insert, and Escape to close. The returned sk:mention-selected event contains the entity ID and insertion token. The fallback remains an ordinary textarea.

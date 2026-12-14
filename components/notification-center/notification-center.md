# Notification Center

Use Notification Center for durable messages a person can revisit. Use [Toast](../toast/toast.md) for transient feedback on an immediate action.

Copy the [example](example.html) and load the stylesheet. Render a named region and one list item per notification with a unique identifier, category, authored read state, title, timestamp and any destination. The notification title and state stay visible as text. The consuming application owns message storage, retention and authoritative read state. The component makes no network requests and does not persist notification content in browser storage.

Include the authored hidden controls, count, empty state and status slots to enable local filtering and mark-as-read actions. Load `dist/modules/notification-center.js` locally and call `SiteKitModules['notification-center']` with the component root. The category and unread filters intersect. Mark all applies to the full rendered collection. Each action sets local state to read and emits the bubbling `sitekit:notificationsread` event with `{ ids }` for the consuming application. Dispose and re-render to accept external state or roll back a declined update. Disposal restores all item visibility and leaves local read state rendered.

Native Tab navigation reaches links and controls. If marking a notification removes the focused action, focus returns to the category filter. The count and empty message describe the currently rendered collection. The enhanced list accepts up to 1,000 already-rendered items and wraps inside the parent layout. Without JavaScript, all authored links and visible states remain available. See the [schema](notification-center.schema.json).

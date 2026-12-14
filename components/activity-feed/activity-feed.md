# Activity Feed

Use Activity Feed for project updates, workspace discussions and audit history where the actor, action and object should be immediately readable. Use Timeline for a curated sequence of milestones and Notification Center for user-addressed notifications that have read state.

Copy the [project feed](example.html) and load SiteKit CSS. Group related entries under labeled headings and use an ordered list so source order follows the intended chronology. Give each activity a timestamp and human-readable action. Apply `data-sk-activity` to a record with a category string and use matching filter option values.

The optional `modules/activity-feed.js` classic script enables the existing native select. Call the `activity-feed` initializer under `SiteKitModules` with the component root and retain the cleanup callback. The filter swaps visibility of authored items and empty groups, updates a polite result count and reveals the empty state when appropriate. Reinitialize after replacing a feed's records. For large or externally paginated histories, supply only the current page and manage search and filters in the application.

Without JavaScript the filter is omitted and all authored entries remain readable. The component does not request or persist data. Native links and the select retain keyboard and pointer actions. Text, dates and links wrap at narrow widths. Use explicit status text when composing Badge and an accessible label when composing Avatar.

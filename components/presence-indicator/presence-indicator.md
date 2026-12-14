# Presence Indicator

Use Presence Indicator to show the reported availability of a person or agent next to an identity. Use [Badge](../badge/badge.md) for arbitrary state and [Alert](../alert/alert.md) for an announcement requiring attention.

Copy the [five-state example](example.html) and load the SiteKit stylesheet. Use `data-presence="online"`, `"offline"`, `"away"`, `"busy"` or `"unknown"`, and include the matching text in ordinary markup. The symbol is decorative and varies by shape. A missing or unexpected attribute gets the unknown symbol; supply truthful unknown text when no current observation exists. Localize the text at the consumer boundary.

The component is inline, wraps long text and remains readable without CSS or JavaScript. It has no focus stop or events. An application owns status freshness, changes and presence disclosure. To announce intentional changes, update a narrowly scoped status region; avoid making whole user lists live. Theme colors and forced color behavior come from the surrounding page. See the [schema](presence-indicator.schema.json).

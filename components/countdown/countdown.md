# Countdown

A live countdown driven by a fixed absolute timestamp and a readable static deadline.

## Selection

Communicate a real submission deadline, release window or event start.

Use a time element alone when live time remaining is incidental. Keep the deadline fixed across visits.

## Authoring

Copy the [default example](example.html) or [utc deadline example](example-utc-deadline.html) into a page with SiteKit CSS. The [template](countdown.html) supplies the canonical structure.

- **deadline**. A visible time element carrying an absolute ISO 8601 time with UTC offset.
- **value**. An initially hidden visual countdown value.
- **status**. A polite announcement reserved for expiration.

## Optional enhancement

Load `dist/modules/countdown.js` as a classic script and initialise the selected root explicitly.

```js
const dispose = SiteKitModules["countdown"](document.querySelector(".sk-countdown"));
// Call dispose() before removing the component.
```

Set the timestamp and optional `data-expired-label`. `format(seconds)` customizes the countdown text. `now()` may supply a deterministic clock for tests.

## Interaction, states and fallback

JavaScript calculates from the absolute deadline at each tick and refreshes on returning to the page. The fixed deadline is always visible. The widget announces expiration once and stops ticking.

Native controls retain their standard keyboard interactions and the active theme’s visible focus. Labels and values wrap without requiring a framework.

## Limits and events

Invalid or offset-free timestamps leave the static deadline intact. The browser clock determines local presentation unless the consuming application provides a trusted clock. The countdown does not enforce server deadlines.

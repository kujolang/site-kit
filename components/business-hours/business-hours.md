# Business Hours

A weekly local opening-hours schedule with special dates, overnight periods and a current-state badge.

## Selection

Publish a location's ordinary, overnight and holiday operating periods.

Use Appointment Scheduler for real availability or a time element for one fixed event.

## Authoring

Copy the [default example](example.html) or [exception hours example](example-exception-hours.html) into a page with SiteKit CSS. The [template](business-hours.html) supplies the canonical structure.

- **week**. Named weekdays with one or more time periods.
- **exceptions**. Calendar dates replacing ordinary hours, including closed dates.
- **status**. An optional current opening indicator.

## Optional enhancement

Load `dist/modules/countdown.js` as a classic script and initialise the selected root explicitly.

```js
const dispose = SiteKitModules["business-hours"](document.querySelector(".sk-business-hours"));
// Call dispose() before removing the component.
```

Set `data-time-zone` to an IANA zone. Use `data-weekday` names in lowercase English and `data-date` for local calendar exceptions. Each period uses 24-hour `data-open` and `data-close` attributes. `now()` and `messages` can provide a deterministic clock and localized status.

## Interaction, states and fallback

The schedule remains visible without JavaScript. The optional module evaluates the local day and wall-clock time, including breaks and spans across midnight. A calendar exception takes priority over standard hours and suppresses previous-day carryover for that date.

Native controls retain their standard keyboard interactions and the active theme’s visible focus. Labels and values wrap without requiring a framework.

## Limits and events

Use `00:00` to `24:00` for an explicit full day. Unlisted days are closed. Make every known exception explicit. The status cannot confirm availability, reservations, or unscheduled closures.

The shared [Countdown](../countdown/countdown.md) module supplies the clock and disposal lifecycle.

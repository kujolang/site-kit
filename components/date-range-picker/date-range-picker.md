# Date Range Picker

Use a date range for a start and an end that belong to one interval. Use [Date Input](../date-input/date-input.md) for a single known date or [Date Picker](../date-picker/date-picker.md) for a single date with a custom calendar grid.

Start with the [example](example.html). Each endpoint is independently labeled and uses the browser's date entry and calendar for the device locale. Configure native minimum, maximum and steps on each input. The submitted values are ordinary ISO dates. Configure `data-locale` to localize the optional range summary without changing the submitted values. The summary uses calendar dates without converting them into another timezone.

Load the stylesheet and `dist/modules/date-range-picker.js`, then call `SiteKitModules['date-range-picker']` with the component root. Provide `{ disabledDates }` as a bounded array of explicit `YYYY-MM-DD` values. A period including any listed day is invalid. Native date popups remain available, and excluded dates are enforced after selection, since browser calendars do not allow individual days to be marked unavailable. The component uses two native calendars and an inclusive range summary.

Optional buttons carry authored, absolute `data-date-from` and `data-date-to` values. Verify both values before applying the preset. Disabled or read-only native controls keep their current values. Valid changes emit `sitekit:daterangechange` with `{ start, end }` as ISO strings. A returned disposer restores authored behavior and leaves entered values in place.

Tab visits each native field and button. Long date strings and controls wrap in source order and inherit the active theme. Without the module, both date fields still submit and native individual min/max constraints still apply. Validate interval order and unavailable dates at the consuming application as well. See the [schema](date-range-picker.schema.json).

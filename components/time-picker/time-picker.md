# Time Picker

Use a native `input[type="time"]` for a local time of day. Use [Date Input](../date-input/date-input.md) for a date or compose separate controls when the server needs both a date and a timezone.

Copy the [24-hour example](example.html) or [12-hour example](example-twelve.html) and load the stylesheet. Configure `min`, `max` and step in seconds through the native input. Give the control a visible label. The value submitted by a valid form is the native 24-hour value. The operating system and browser choose the native input control presentation and expose its normal keyboard and mobile interactions.

To show a configurable presentation alongside the native field, include the hidden `data-time-display` output, load `dist/modules/time-picker.js`, then call `SiteKitModules['time-picker']` with the component root. The companion uses `data-format="12"` for 12-hour or `"24"` for 24-hour formatting, and optionally `data-locale` for a BCP 47 locale. Invalid locale syntax falls back to the browser locale. The companion shows valid times and hides empty or invalid values. Seconds are shown when present. When setting native values programmatically, dispatch an `input` or `change` event to refresh the presentation. Disposal restores the original output and leaves the entered value.

The output displays only a wall-clock time. The form or application must provide any date, time zone and scheduling interpretation separately. Native input constraints, focus, disabled state and browser locale remain available without the module. Themes apply through the standard tokens. See the [schema](time-picker.schema.json).

# Appointment Scheduler

Use Appointment Scheduler to request a time from a known list of consumer-supplied slots. Use [Time Picker](../time-picker/time-picker.md) for an open time field without availability information.

Copy the [example](example.html) and load the stylesheet. Each radio represents one externally supplied slot, with a stable ID as the field value, an explicit offset or UTC timestamp in its `time` element and a positive service duration in minutes. Disable unavailable options and identify them visibly. Give the form a useful name and provide timezone choices. A static form has ordinary radio and submit interactions; its authored time labels should include their original timezone. Provide your own form action and authoritative availability check before accepting bookings.

With the stylesheet and `dist/modules/appointment-scheduler.js` loaded locally, call `SiteKitModules['appointment-scheduler']` with the appointment form. Native radio navigation still applies. Changing the zone displays the same instants in that zone with the supplied locale. Selecting a time displays its formatted start, service duration and timezone in the summary. The component does not recalculate or infer availability. Re-render the supplied choices when your application's availability changes.

Pass `{ request(detail, { signal }) { ... } }` to manage asynchronous submission. While pending, duplicate submits are ignored. Successful completion acknowledges the request, while rejected requests remain editable and retryable. Without a callback, the form emits `sitekit:appointmentrequest` with `{ slotId, start, durationMinutes, timezone }` and remains local. The consuming application owns confirmation, authorization and reservation state.

The enhanced list accepts at most 500 supplied slots. The returned disposer removes listeners, restores authored slot labels and aborts the consumer's provided signal. Fields and actions wrap in reading order and inherit theme tokens. See the [schema](appointment-scheduler.schema.json).

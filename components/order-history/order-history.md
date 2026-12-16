# Order History

Use Order History for multiple purchases and Order Tracking for a single shipment.

Copy the [runnable example](example.html) and load SiteKit CSS. Preserve labels, spoken amounts and links at narrow widths. Theme colors and spacing follow the host.

## Integration

Preserve caption and scoped headers. Provide descriptive invoice links or application actions, explicit currency and textual states. Long rows scroll in the labeled region.

No optional module is required.

## Narrow layouts

Add `data-sk-stacked` to the table and repeat each localized column heading in a `<span class="sk-order-history__label" aria-hidden="true">` at the start of each body cell, including row headers. Keep the scoped headers and roles from the example so assistive technology retains the table relationships when rows stack. Tables without this opt-in scroll inside the named region.

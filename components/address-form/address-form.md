# Address Form

Use Address Form for shipping or billing. Use Form for unrelated profile details.

Copy the [runnable example](example.html) and load SiteKit CSS. Preserve labels, spoken amounts and links at narrow widths. Theme colors and spacing follow the host.

## Integration

Update shipping or billing autocomplete prefixes consistently. Optional country records map region and postal to a label and required flag, or false to omit the field. Default address fields leave optional region and postal code flexible. The application owns validation and actual address verification.

Load the classic `modules/address-form.js` file for its interaction. Call the `address-form` initializer under `SiteKitModules` with the component root and options. The returned function disposes that instance.

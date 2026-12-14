# Coupon Input

Use Coupon Input inside a checkout that can validate codes.

Copy the [runnable example](example.html) and load SiteKit CSS. Preserve labels, spoken amounts and links at narrow widths. Theme colors and spacing follow the host.

## Integration

Preview controls remain disabled until the component receives a trusted asynchronous change callback. The callback receives action, code and an abort signal and returns a state and plain-text message. Pending feedback does not imply successful redemption.

Load the classic `modules/coupon-input.js` file for its interaction. Call the `coupon-input` initializer under `SiteKitModules` with the component root and options. The returned function disposes that instance.

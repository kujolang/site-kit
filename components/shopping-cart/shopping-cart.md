# Shopping Cart

Use Shopping Cart between product selection and checkout. Compose it in Drawer for an overlay.

Copy the [runnable example](example.html) and load SiteKit CSS. Preserve labels, spoken amounts and links at narrow widths. Theme colors and spacing follow the host.

## Integration

Supply integer minor units for each line, currency and discountMinor options. Quantity and removal changes emit sk:cart-change with estimated values. Controls use ordinary form markup when the enhancement is absent. The application owns final totals, pricing, checkout and stock.

Load the classic `modules/shopping-cart.js` file for its interaction. Call the `shopping-cart` initializer under `SiteKitModules` with the component root and options. The returned function disposes that instance.

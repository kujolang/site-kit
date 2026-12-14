# Variant Selector

Use Variant Selector for dependent options and Select for an independent choice.

Copy the [runnable example](example.html) and load SiteKit CSS. Preserve labels, spoken amounts and links at narrow widths. Theme colors and spacing follow the host.

## Integration

Pass a variants array with id, attributes and an authoritative available boolean. Match attribute keys to data-sk-variant-axis values. A selected unavailable option stays visible for correction. The module emits sk:variant-change with selections and variant ID. Native named selects remain available without JavaScript. Add text labels to any color swatches.

Load the classic `modules/variant-selector.js` file for its interaction. Call the `variant-selector` initializer under `SiteKitModules` with the component root and options. The returned function disposes that instance.

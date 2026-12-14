# Pricing Calculator

A minor-unit estimate for plan tiers, quantities, billing periods, add-ons and discounts.

## Selection

Show an itemized price estimate before the consumer's checkout or quote process.

Use Pricing Table for fixed plan comparison. Create actual orders and authoritative payable amounts in the application.

## Authoring

Copy the [default example](example.html) or [yearly example](example-yearly.html) into a page with SiteKit CSS. The [template](pricing-calculator.html) supplies the canonical structure.

- **plan**. Plan and billing-period selects, integer seats and an optional discount selector.
- **addons**. Optional flat or per-unit add-on choices.
- **result**. Estimated total, itemized entries, and readable assumptions.

## Optional enhancement

Load `dist/modules/calculator-panel.js` as a classic script and initialise the selected root explicitly.

```js
const dispose = SiteKitModules["pricing-calculator"](document.querySelector(".sk-pricing-calculator"));
// Call dispose() before removing the component.
```

Author each plan and add-on with integer `data-monthly-minor` and `data-yearly-minor` amounts in the selected currency. Add `data-per-unit` on per-seat add-ons. Express discounts in basis points through `data-discount-bps`.

## Interaction, states and fallback

The module calculates the estimate entirely in integer minor units and applies a single discount rounded to the nearest minor unit. The static example names its starting assumptions and retains form controls. Use the billing period to interpret both plan and add-on amounts.

Native controls retain their standard keyboard interactions and the active theme’s visible focus. Labels and values wrap without requiring a framework.

## Limits and events

The component does not process payments, taxes, or authoritative subscription changes. The bubbling `sk:calculation` detail includes `amountMinor` as a decimal string, plus `currency` and `period`. Currency display uses locale-aware formatting.

The shared [Calculator Panel](../calculator-panel/calculator-panel.md) supplies the form and result lifecycle.

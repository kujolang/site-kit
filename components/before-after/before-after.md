# Before and After

An opt-in comparison of two aligned images with a keyboard-operable reveal.

## Selection

Show visible change in a service, repair or design comparison.

Use Media Gallery for unrelated images or when layers cannot be meaningfully aligned.

## Authoring

Copy the [default example](example.html) or [vertical example](example-vertical.html) into a page with SiteKit CSS. The [template](before-after.html) supplies the canonical structure.

- **images**. Aligned before and after images with distinct accessible alternatives.
- **caption**. Plain text describing the comparison.
- **controls**. Hidden native range control and the displayed reveal amount.

## Optional enhancement

Load `dist/modules/before-after.js` as a classic script and initialise the selected root explicitly.

```js
const dispose = SiteKitModules["before-after"](document.querySelector(".sk-before-after"));
// Call dispose() before removing the component.
```

Set `data-orientation="horizontal"` or `data-orientation="vertical"`. Author a range over 0–100 and choose the starting value. `formatValue(value)` localizes the display.

## Interaction, states and fallback

Without the module both images are shown in source order. The module overlays the after image and connects the native input to the divider. Drag along the image axis or use the range’s native arrow keys and standard commands.

Native controls retain their standard keyboard interactions and the active theme’s visible focus. Labels and values wrap without requiring a framework.

## Limits and events

Align the subject and source dimensions before supplying media. Retain the distinct image descriptions and caption. The widget dispatches the bubbling `sk:comparison-change` event with the numeric reveal value. It does not modify either source image.

## Example media

The source example uses local WebP fixtures in `examples/media`. The generated manifest includes the images inline for offline use. Replace them with your own image URLs and matching alternative text.

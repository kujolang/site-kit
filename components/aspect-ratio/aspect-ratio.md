# Aspect Ratio

A responsive frame that reserves a predictable aspect ratio for media.

## Selection

Reserve space for responsive images, videos and embedded content.

Use Image or Video alone when the media’s intrinsic ratio and existing frame are sufficient.

## Basic and advanced implementations

Copy the markup from the [basic example](example.html) or the [advanced example](example-advanced.html) into a semantic page that loads the SiteKit stylesheet.

## Variants and configuration

- **ratio** accepts `wide`, `square`, `portrait`, `custom`. Default `wide`. Set data-ratio. Use the custom value with a consumer-defined --sitekit-aspect-ratio.

- **fit** accepts `contain`, `cover`. Default `contain`. Set data-fit="cover" to crop images and videos. Omit data-fit to contain.

## Slots

- **media**. A single img, picture, video, iframe or SVG with its own accessible name and playback rules.

## States and events

Use contain for essential details. Cover crops images and video without stretching them. Missing assets use the browser’s normal alternate content.

The component defines no custom events. Use native DOM events and the documented contracts of composed components.

## Accessibility and keyboard use

The frame is a generic wrapper. Media retains its own semantics and accessible name.

Tab reaches native media controls and interactive embeds in document order.

## Responsive and theme behavior

The frame shrinks to its parent’s inline size and reserves height from its ratio. Keep captions outside the frame.

Appearance uses SiteKit’s active theme tokens and native focus styling.

## JavaScript and fallback

The component requires only the core stylesheet.

CSS and native media controls handle the complete component. The frame works without scripts.

## Dependencies

[image](../image/image.md), [video](../video/video.md).

## Limitations

The frame reserves an outer ratio. It cannot control layout, navigation or access inside another document. Set a title and applicable security attributes on each iframe. Validate custom ratios and URLs before inserting consumer data.

## Reference

[shadcn/ui Aspect Ratio](https://ui.shadcn.com/docs/components/aspect-ratio).

## Example media

The source example uses local WebP fixtures in `examples/media`. The generated manifest includes the images inline for offline use. Replace them with your own image URLs and matching alternative text.

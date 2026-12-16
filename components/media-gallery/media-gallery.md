# Media Gallery

A responsive collection of captioned images and playable video with optional filters and expansion.

## Selection

Group visual or video assets in one publication or application.

Use Image or native Video for a single asset and Carousel for a sequence with stepwise navigation.

## Authoring

Copy the [default example](example.html) or [columns example](example-columns.html) into an HTML page using the core SiteKit stylesheet. The source [template](media-gallery.html) defines the markup.

- **items**. A semantic list of captioned image and video figures.
- **filter**. An optional native category chooser and result status.
- **viewer**. Shared Lightbox markup for larger image or video viewing.

## Optional module

Load `dist/modules/lightbox.js` as a classic script. It registers a scoped initializer and does not initialise markup automatically.

```js
const dispose = SiteKitModules["media-gallery"](document.querySelector(".sk-media-gallery"));
// Call dispose() before replacing this component.
```

Set `data-layout="columns"` for column-flow presentation or use the responsive grid. `filterCount(n)` customizes the filter count.

Use the shared [Lightbox](../lightbox/lightbox.md) viewer structure and mark inline items with `data-sk-gallery-kind`. `a[data-sk-lightbox-item]` may contain a thumbnail or reference the video in its enclosing figure. Keep captions visible in source.

## Interaction, states and fallback

Native links and video controls work without scripts. The optional module enables filtering and expands matching results. Its shared dialog restores focus to the activated link.

The layout wraps controls and follows the active SiteKit theme. Native controls retain visible focus.

## Limits

Columns flow down each column in source order. Supply captions or an equivalent text alternative for meaningful audio or visual content. Authored video caption tracks are copied into the opened viewer.

## References

[PhotoSwipe gallery patterns](https://photoswipe.com/) and [native video content](https://html.spec.whatwg.org/multipage/media.html#the-video-element).

## Example media

The source example uses local WebP fixtures in `examples/media`. The generated manifest includes the images inline for offline use. Replace them with your own image URLs and matching alternative text.

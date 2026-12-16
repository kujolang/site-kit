# Lightbox

An opt-in dialog for expanding a series of locally authored images.

## Selection

Inspect authored images at a larger scale with native modal focus containment and zoom.

Use plain Image when an image and caption are already comfortably readable in the page.

## Authoring

Copy the [default example](example.html) or [single image example](example-single-image.html) into an HTML page using the core SiteKit stylesheet. The source [template](lightbox.html) defines the markup.

- **items**. Ordinary links with inline images and optional figure captions.
- **dialog**. A labeled native modal, scrollable media frame, captions, navigation and close controls.

## Optional module

Load `dist/modules/lightbox.js` as a classic script. It registers a scoped initializer and does not initialise markup automatically.

```js
const dispose = SiteKitModules["lightbox"](document.querySelector(".sk-lightbox"));
// Call dispose() before replacing this component.
```

Options include `zoom: false` to disable zoom and `count(index, total)` to localize announcements.

Use ordinary authorized links marked `data-sk-lightbox-item`. The module uses their nested image or may use an authored `data-media-src` to open a separate asset. Provide `data-media-alt` for meaningful images when their enlarged description differs. Supply caption text in the closest figure.

## Interaction, states and fallback

Escape and Close viewer dismiss the modal and restore focus. Previous, Next and Left/Right move through available items. Zoom enlarges the media and focuses a scrollable region. The canonical links point to inline images when the module is absent.

The layout wraps controls and follows the active SiteKit theme. Native controls retain visible focus.

## Limits

The optional initializer accepts up to 80 valid authored items. It assigns validated URLs through DOM media properties. Keep external media URLs and caption tracks trusted.

## References

[PhotoSwipe gallery anatomy](https://photoswipe.com/) and the [WAI-ARIA dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

## Example media

The source example uses local WebP fixtures in `examples/media`. The generated manifest includes the images inline for offline use. Replace them with your own image URLs and matching alternative text.

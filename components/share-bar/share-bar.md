# Share Bar

Ordinary sharing links with optional native sharing and clipboard actions.

## Selection

Give readers a direct way to share a public page or copy its link.

Use a Link for page navigation. Restrict share destinations to public content.

## Authoring

Copy the [default example](example.html) or [alternate links example](example-alternate-links.html) into an HTML page using the core SiteKit stylesheet. The source [template](share-bar.html) defines the markup.

- **links**. Ordinary sharing or permalink anchors selected by the consumer.
- **actions**. Hidden Share and Copy link buttons.
- **status**. Polite status for clipboard and sharing outcomes.

## Optional module

Load `dist/modules/share-bar.js` as a classic script. It registers a scoped initializer and does not initialise markup automatically.

```js
const dispose = SiteKitModules["share-bar"](document.querySelector(".sk-share-bar"));
// Call dispose() before replacing this component.
```

Set `data-sk-share-url` or `url` to an explicit public HTTP or HTTPS URL. Set `data-sk-share-title` or `title` for share text. Use `messages` to localize feedback.

## Interaction, states and fallback

Ordinary links are always available. The module exposes sharing and clipboard buttons only when the browser offers those capabilities. Each operation follows a user gesture. Success and denial have visible feedback, and a canceled share is quiet.

The layout wraps controls and follows the active SiteKit theme. Native controls retain visible focus.

## Limits

The module makes no request itself and includes no tracking scripts. Default URLs omit query strings and fragments. Keep private links, access tokens and credentials out of share targets.

## References

[W3C Web Share API](https://w3c.github.io/web-share/).

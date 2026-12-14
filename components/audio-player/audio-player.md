# Audio Player

A native audio element with optional playback speed, duration, and transcript.

## Selection

Present an app-provided audio recording with playback and text alternatives.

Use Video for moving images. This pattern is aimed at playback and narration.

## Authoring

Copy the [default example](example.html) or [inline transcript example](example-inline-transcript.html) into an HTML page using the core SiteKit stylesheet. The source [template](audio-player.html) defines the markup.

- **media**. Labeled native audio with controls and accessible alternatives.
- **speed**. Hidden playback speed selection, duration and status.
- **transcript**. A text alternative appropriate to the recording.

## Optional module

Load `dist/modules/audio-player.js` as a classic script. It registers a scoped initializer and does not initialise markup automatically.

```js
const dispose = SiteKitModules["audio-player"](document.querySelector(".sk-audio-player"));
// Call dispose() before replacing this component.
```

Author rate options between 0.5× and 3×. Override `formatDuration(seconds)`, `unknownDuration`, and `error` to localize presentation.

## Interaction, states and fallback

The browser supplies play, pause, seek and volume where supported. The module synchronizes a native speed select and reports duration and load errors. Playback requires a user action.

The layout wraps controls and follows the active SiteKit theme. Native controls retain visible focus.

## Limits

Controls and codecs vary by browser and operating system. Provide supported formats and a complete transcript for speech and other meaningful sounds.

## References

[HTML audio and native controls](https://html.spec.whatwg.org/multipage/media.html#the-audio-element).

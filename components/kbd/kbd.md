# Keyboard Shortcut

Native keycaps for documentation and inline keyboard instructions.

## Selection

Represent a key, simultaneous chord, or ordered key sequence in instructions.

Use Code Block for commands that users enter as text. Register keyboard behavior separately.

## Basic and advanced implementations

Copy the markup from the [basic example](example.html) or the [advanced example](example-advanced.html) into a semantic page that loads the SiteKit stylesheet.

The [sequential shortcut example](example-sequence.html) demonstrates movement between key sequences.

## Variants and configuration

- **chord** is demonstrated in the linked examples.

- **sequence** is demonstrated in the linked examples.

## Slots

- **keys**. Native kbd elements with localized key names. Nest keycaps in a single kbd to group a chord.

## States and events

Keycaps are informational. Write platform names and localized instructions in ordinary text.

The component defines no custom events. Use native DOM events and the documented contracts of composed components.

## Accessibility and keyboard use

Use kbd for user input, including nested kbd to group simultaneous keypresses. Put the human-readable action beside the chord.

The keycaps have no focus stop. Shortcuts are implemented by the documented application.

## Responsive and theme behavior

Each short keycap stays whole. Instructions wrap between words, keycaps and sequence groups.

Appearance uses SiteKit’s active theme tokens and native focus styling.

## JavaScript and fallback

The component requires only the core stylesheet.

Native kbd and ordinary text communicate the same instructions without styling or scripts.

## Dependencies

[code-block](../code-block/code-block.md).

## Limitations

The consuming application owns shortcut registration and conflict handling. Keep the full key name visible when a modifier symbol could be unclear.

## Reference

[HTML Standard kbd element](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-kbd-element).

# Masked Input

Use Masked Input when a consuming application owns a defined string shape, such as an inventory or report identifier. International contact and address details need ordinary [Text Input](../text-input/text-input.md) unless the application can explicitly choose the relevant format.

Copy the [letter-and-digit example](example.html) or [digit-and-space example](example-digits.html). Configure `data-mask` with `#` for a Unicode decimal digit, `A` for a Unicode letter, and `*` for either. Other characters are literals. Prefix a reserved symbol with a backslash to make it literal. Supply at least one placeholder and no more than 128 mask characters. The visible input needs a meaningful native label and an example of the expected format.

Load the stylesheet and local `dist/modules/masked-input.js`, then call `SiteKitModules['masked-input']` with the component root. On edit or paste the module normalizes the allowed characters and positions the caret relative to its logical input. Composition is left alone until it commits. Backspace and Delete can cross separating literals. An incomplete nonempty mask shows a text error. The hidden named control contains the raw characters without literals; the visible control is the only editable field.

Tab and text movement remain native. Read-only and disabled controls preserve their native editing restrictions. The field inherits the theme, and long hints wrap within the container. Plain HTML without enhancement submits the visible string. Handle that fallback and validate the domain-specific format in the receiving application. The returned disposer restores the original name and literal pattern and leaves visible text in place. See the [schema](masked-input.schema.json).

# OTP Input

Use a single named input for a verification code. This preserves native keyboard selection, clipboard behavior and `autocomplete="one-time-code"`. Use [Text Input](../text-input/text-input.md) when the value has no code-specific shape.

Copy the [numeric example](example.html) or [alphanumeric example](example-alphanumeric.html) and load the SiteKit stylesheet. Set matching `minlength`, `maxlength` and `pattern` for fixed-length codes. Use a text input with `inputmode="numeric"` for digits so leading zeros are retained. The optional [OTP Input module](otp-input.js) normalizes pasted codes and removes nonmatching characters after edits, including after composition. It keeps case and handles ASCII digits or ASCII letters and digits according to `data-mode`. Consumer validation can add a stricter `pattern` as needed.

Load `dist/modules/otp-input.js` as a local script and call `SiteKitModules['otp-input']` with the component root for each instance. Use the returned disposer to remove listeners without changing the entered value. The input itself remains usable without the script and participates in standard form validation and submission. Tab, arrows, Home, End and selection keep native behavior. Paste normalization sends a native `input` event when it inserts text.

Provide a visible label and length/format instruction. Style readable errors via the parent Form. Disabled and read-only fields preserve their native behavior. Colors, sizing and type inherit the active theme. Code validation, expiration, eligibility and resends belong to the consuming application. The component does not store or transmit submitted values. See the [schema](otp-input.schema.json).

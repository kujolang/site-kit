# Tag Input

Collect a short list of independently editable names such as report labels or article topics. Use Multi Select when users choose from a fixed option catalog.

## Setup and configuration

Copy the [basic example](example.html) or the [suggestion example](example-suggestions.html) into a page with SiteKit CSS. The named textarea is the script-free fallback and stores one tag per line. Its label should explain that format. The hidden editor contains a labeled text input, an Add tag button, an optional native datalist, the tag list and a status region. The empty `data-sk-tag-fields` node receives successful form inputs.

Load the classic `dist/modules/tag-input.js` script and initialise the intended root.

```js
const dispose = SiteKitModules["tag-input"](document.querySelector(".sk-tag-input"), {
  maximum: 8,
  reorder: true,
  suggestions: ["Planning", "Documentation", "QA"],
  validate: tag => tag.startsWith("#") ? "Enter the label without a hash." : true,
});
```

Set `data-max-tags` or the initializer's `maximum`. The default is 20 and the ceiling is 100. An input `maxlength` constrains new tags. Tags trim outer whitespace and normalize Unicode to NFC. Set `caseSensitive` to keep differently cased spellings distinct. `validate(tag)` may return true, false or a localized error string. A native datalist lets authors offer suggestions while preserving free text. `messages` and `saveLabel` allow local state text.

## Form behavior and events

Enter or Add tag commits the current value, and Edit uses that same field for correction. Escape cancels editing. Remove deletes one value. Optional Earlier and Later actions change the submission order. Visible controls use standard keyboard behavior. The live status reports the tag count and duplicate, length or limit errors.

The enhanced component submits one input per committed tag using the textarea's original field name. It observes native form reset and retains the current values when disposed back to the textarea. A disabled or read-only textarea remains in its native mode. Call the returned disposal function before removing the root. The bubbling `sk:tag-change` event reports `tags` and a `reason` of `add`, `edit`, `remove`, `move`, or `reset`.

Style comes from SiteKit tokens and the existing Text Input, Textarea and Button contracts. The editor wraps inside narrow forms. The consumer authorizes and validates all submitted values. This widget does not fetch or persist tags. Text and suggestions are inserted as text. Keep notes and errors understandable in the active language.

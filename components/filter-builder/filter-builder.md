# Filter Builder

Use Filter Builder for several configurable conditions and nested AND/OR groups. Use [Text Input](../text-input/text-input.md) or [Select](../select/select.md) for a single criterion.

Load the vendored stylesheet and opt into the classic script at `modules/filter-builder.js`. Copy the [nested assignment filters](example.html) to start with an authored group, or the [empty filters](example-empty.html) to start with no conditions. Both fragments show the authored static summary when the script is absent.

## Configure fields

Define fields in the template with `data-field`, `data-type` and a space-separated `data-operators` allowlist. Use direct text for the field label. Each choice is a child with `data-choice` and its displayed label. Alternatively, pass `fields` to the initializer as records with `id`, `label`, `type`, `operators`, and `choices` as `[value, label]` pairs for choice fields. Identifiers use lowercase letters, digits and hyphens and start with a letter. The initializer rejects duplicate IDs and unsupported operators.

| Field type | Available operators |
| --- | --- |
| `text` | `contains`, `equals`, `not-equals`, `is-empty` |
| `number` | `equals`, `not-equals`, `greater-than-or-equal`, `less-than-or-equal` |
| `choice` | `equals`, `not-equals` |

Set the initial JSON in `data-sk-filter-value` or provide `value` on initialization. A group uses `{ kind: 'group', combinator: 'and' | 'or', children: [...] }`. A rule uses `{ kind: 'rule', field, operator, value }`. String values are plain text, numeric values are finite, and `is-empty` uses `null`. An empty root represents no conditions. Every nested group needs at least one item before the filter can be applied.

```js
const root = document.querySelector('.sk-filter-builder');
const filter = SiteKitModules['filter-builder'](root);
root.addEventListener('sk:filter-builder:apply', ({ detail }) => {
  searchAssignments(detail.filter);
});
```

## State and events

`filter.value()` returns the current valid definition or `null` for an incomplete draft. `filter.setValue(definition)` validates and replaces the draft. An invalid input definition leaves the current editor intact. Calling `filter()` disposes the editor and restores the authored static state. Multiple instances have independent state. The module bounds field options, text values and group nesting. The default limits are four nested group levels and 40 conditions and groups combined. The consumer can set `maxDepth` from 0 through 12 and `maxItems` from 1 through 250.

The live status announces invalid drafts or successful application. `sk:filter-builder:change` emits `{ valid, filter }` on control commits or structure edits. `sk:filter-builder:apply` emits `{ filter }` only when valid, including an optional enclosing form submission. Put a `name` on the hidden input for form serialization. It remains disabled when the draft is invalid. The optional “Inspect applied filter” disclosure shows the latest definition as escaped text.

Tab follows source order and retains native control behavior. Adding a row or group focuses its first control. Removing one returns focus to the parent group. Applying an invalid draft focuses its first incomplete control. Controls wrap at narrow widths and follow the current theme. The library serializes only structured data. The consuming application controls expression interpretation and any authorization or database access.

See the [source contract](filter-builder.schema.json), [examples](examples.json) and [React Query Builder](https://react-querybuilder.js.org/) for related interaction design.

# Property Grid

Use Property Grid to edit categorized configuration, such as document settings, account preferences, or object metadata. Use [Form](../form/form.md) for a short standalone task, and [Metadata Panel](../metadata-panel/metadata-panel.md) for a read-only summary.

## Copyable markup

Copy the [publishing profile](example.html) and load the SiteKit stylesheet. The grid can be a complete native form or a named section inside an existing form. Use native `details` and `summary` for expandable groups. Add a `.sk-property-grid__fields` container and wrap each label/control pair in `.sk-property-grid__row`.

| Property | Input |
| --- | --- |
| Short text | Native text input with `maxlength`, `required` or `pattern` as needed |
| Number | Native number input with explicit `min`, `max` and `step` |
| Choice | Native select with labeled options |
| Boolean | Native checkbox with a meaningful label |
| Color | Native color input. Describe the property's purpose in text. |
| Read-only data | Native input with `readonly`, or ordinary text when selection or form integration is unnecessary |

Use `.sk-property-grid__help` for visible binding or range instructions and connect it using `aria-describedby`. Keep default groups containing required data open at submission, or reveal their invalid controls in the consuming form. When the consuming application reports a field error, place visible text adjacent to the field, connect its description, and set `aria-invalid="true"`. Native form reset restores authored values.

## Layout and integration

Rows use a label and field column when space permits. At narrower widths they stack in source order. Native controls retain Tab order, focus styling, browser input, accessibility names and browser validation. Groups toggle with Space or Enter. Styles follow the active tokens without requiring scripts or optional assets. Use unique label and description IDs when repeating a grid. Application JavaScript can subscribe to native `input`, `change` and `submit` events and validate values against its own configuration contract.

See the [schema](property-grid.schema.json), [form fragment](property-grid.html) and [publishing profile](example.html).

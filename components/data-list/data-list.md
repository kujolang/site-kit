# Data List

Use Data List for labeled record fields in a page, inspector or profile. Its grouped, orientation-aware rows suit application records. Use Metadata Panel for a small supporting metadata block and Table for comparison across records.

Copy the [record example](example.html) and load SiteKit CSS. Give the outer section a visible heading and matching `aria-labelledby`. Group related fields in a section and use a native `dl` per group. Each field uses a wrapper with one `dt` and one or more `dd` values. Include links and actions after the value with specific accessible names.

Use `data-layout="horizontal"` for aligned label and value columns on wider viewports. Narrow viewports and the [vertical example](example-vertical.html) stack both parts in reading order. Theme tokens control spacing and borders. Status text, valid time elements and long unbroken values remain readable in each layout.

No script or extra distribution file is needed. Native links and controls participate in the normal Tab order and emit their ordinary browser events. Empty or unknown fields should carry the application's human-readable value or be omitted when they have no meaning.

# Transfer List

Use Transfer List to move values between an available collection and the set assigned to a form. Use a native [Select](../select/select.md) for small collections when moving between two views adds little value.

Copy the [example](example.html) and load the stylesheet. The named source select has `multiple` and unique options in canonical order. Mark initial assignments with `selected` and locked entries with `disabled`. The source remains the only named form value and is also the complete no-script interface. Screen readers receive a label for the fieldset, each native list and each search.

Load `dist/modules/transfer-list.js` as a local script and call `SiteKitModules['transfer-list']` with the component root. This reveals two native multiple-select views with independent searches and a count for each. Native selection keys follow the browser. Tab from a list to the move controls. The selected action moves highlighted visible enabled options. Bulk actions affect all visible enabled items on the active side. Disabled options stay where authored. The component restores focus to the originating list if a move disables its button.

Each committed move emits the bubbling `sitekit:transferchange` event with `{ values }`, in canonical source order. Native disabled options remain excluded from form submission. The native form reset restores the authored assignments. An empty filtered collection shows a zero count. If no selection can be submitted from a required control, the available list receives focus and the status explains the issue.

The component accepts up to 1,000 entries per instance. Size both collection labels and searches to fit the surrounding layout. Native focus and theme tokens govern the views in all display modes. The returned cleanup restores the ordinary named multiple select with its last assignments. An application decides how to persist them. See the [schema](transfer-list.schema.json).

# Range Slider

Use Range Slider for a bounded numeric interval whose minimum and maximum can both change. Use [Slider](../slider/slider.md) when selecting a single value.

Copy [the example](example.html), replace labels and units, and load the stylesheet. Both required number inputs carry the same native `min`, `max`, and `step` but different nonoverlapping form names and ordered initial values. They provide accessible alternatives to the handles and submit the chosen bounds. Keep the named number fields present even when the handles are enabled.

Load `dist/modules/range-slider.js` and call `SiteKitModules['range-slider']` with the component root to attach the two foreground handles. Use the returned disposer to remove listeners and restore the static state. Pointer interaction uses the thumb targets. Tab reaches each native slider and arrow keys follow browser step behavior. Moving a slider stops at the other handle. If the handles coincide, the focused slider or an equivalent named numeric input still provides access to either bound. Keep labels and the interval instruction visible. The selected interval uses a distinct track segment and exact numeric values.

Numeric inputs permit a temporary invalid draft. An unordered pair shows an error and fails native validation until corrected. Editing one slider restores the last coherent values for both numbers before applying the selected bound. An accepted committed change emits `sitekit:rangechange` with numeric `{ minimum, maximum }` from the enhanced root. Locked number fields disable their corresponding handle. The optional module only changes interaction state local to this interval.

In plain HTML the native fields support keyboard entry and min/max/step checks. Validate relative ordering on the consuming application or form endpoint when using the fallback. The current track is horizontal and tokens and forced-color system colors control its rendering. See the [schema](range-slider.schema.json).

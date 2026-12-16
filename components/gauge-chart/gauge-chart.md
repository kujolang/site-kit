# Gauge Chart

Show one bounded capacity value with explicit normal, warning and critical thresholds. Use Progress Bar when a task has a measurable end or Metric Card for a plain KPI.

## Use the component

Copy the [runnable example](example.html) and load SiteKit CSS. The figure caption names the measure and its series. Keep a native data table with row headings and one column per series. Provide raw numbers in cell text or `data-value` and put formatted presentation in text. Author pre-rendered SVG that represents those same values for script-free use.

Set numeric data-min, data-max, data-warning and data-danger attributes. Thresholds describe the supplied values. A value beyond the range remains in the data table and its mark stops at the range end.

## Optional rendering

Load the shared classic script `modules/line-chart.js` and call the `gauge-chart` initializer on `SiteKitModules` with the figure root. The optional second argument accepts a locale and a trusted number-formatting function. Neither data nor strings are evaluated as code. The module reads up to 120 rows and four series and never removes the source table. Larger datasets need aggregation or paging in the application. Invalid, missing and out-of-range numbers do not produce nonfinite SVG coordinates.

The chart uses a responsive SVG and semantic colors from the active theme. The keyboard inspector is a native range with a text result. The caption and table supply meaning independent of shape, color and input method. The cleanup function restores the authored static plot, and consumers can reinitialize after replacing the source rows. The module does not submit or fetch data.

- [critical example](example-critical.html)

Use `data-unit="%"` for a percentage or omit it for raw counts. If the custom formatter already includes the unit, omit the suffix. Thresholds are marked on the arc and listed numerically beside the state key.

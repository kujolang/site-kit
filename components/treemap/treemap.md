# Treemap

Show size contributions grouped by a parent category. Use Bar Chart for precise comparison or Tree View for navigating an arbitrary-depth hierarchy.

## Use the component

Copy the [runnable example](example.html) and load SiteKit CSS. The figure caption names the measure and its series. Keep a native data table with row headings and one column per series. Provide raw numbers in cell text or `data-value` and put formatted presentation in text. Author pre-rendered SVG that represents those same values for script-free use.

Give every row a data-group value naming its parent. This renderer partitions the outer rectangle by parent totals and each parent by its immediate items. It supports a single parent level.

## Optional rendering

Load the shared classic script `modules/line-chart.js` and call the `treemap` initializer on `SiteKitModules` with the figure root. The optional second argument accepts a locale and a trusted number-formatting function. Neither data nor strings are evaluated as code. The module reads up to 120 rows and four series and never removes the source table. Larger datasets need aggregation or paging in the application. Invalid, missing and out-of-range numbers do not produce nonfinite SVG coordinates.

The chart uses a responsive SVG and semantic colors from the active theme. The keyboard inspector is a native range with a text result. The caption and table supply meaning independent of shape, color and input method. The cleanup function restores the authored static plot, and consumers can reinitialize after replacing the source rows. The module does not submit or fetch data.

The default example covers the primary data contract.

Put a short leaf name in the row heading’s `data-value` and retain the full path in its text. Small tiles that cannot accommodate a label are identified in the adjacent key. Keep the complete data table available.

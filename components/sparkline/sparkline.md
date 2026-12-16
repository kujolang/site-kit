# Sparkline

Give a brief inline trend with a nearby accessible data view. Use Line Chart when axes or several series are central to the task.

## Use the component

Copy the [runnable example](example.html) and load SiteKit CSS. The figure caption names the measure and its series. Keep a native data table with row headings and one column per series. Provide raw numbers in cell text or `data-value` and put formatted presentation in text. Author pre-rendered SVG that represents those same values for script-free use.

Provide observations in authored source order. A missing value breaks a line, and multiple numeric columns are distinct series.

## Optional rendering

Load the shared classic script `modules/line-chart.js` and call the `sparkline` initializer on `SiteKitModules` with the figure root. The optional second argument accepts a locale and a trusted number-formatting function. Neither data nor strings are evaluated as code. The module reads up to 120 rows and four series and never removes the source table. Larger datasets need aggregation or paging in the application. Invalid, missing and out-of-range numbers do not produce nonfinite SVG coordinates.

The chart uses a responsive SVG and semantic colors from the active theme. The keyboard inspector is a native range with a text result. The caption and table supply meaning independent of shape, color and input method. The cleanup function restores the authored static plot, and consumers can reinitialize after replacing the source rows. The module does not submit or fetch data.

The default example covers the primary data contract.

The enhanced figure places the source table in a native disclosure beneath the trend. Use the summary to reveal it. Without JavaScript, or after disposal, the data remains visible. Keep the latest value and its period in the caption when using an inline trend.

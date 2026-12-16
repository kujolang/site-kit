# Line Chart

Show changes across ordered dates; missing observations split the trend line. Use Bar Chart for categories or Area Chart to communicate cumulative magnitude.

## Use the component

Copy the [runnable example](example.html) and load SiteKit CSS. The figure caption names the measure and its series. Keep a native data table with row headings and one column per series. Provide raw numbers in cell text or `data-value` and put formatted presentation in text. Author pre-rendered SVG that represents those same values for script-free use.

Provide observations in authored source order. A missing value breaks a line, and multiple numeric columns are distinct series.

## Optional rendering

Load the shared classic script `modules/line-chart.js` and call the `line-chart` initializer on `SiteKitModules` with the figure root. The optional second argument accepts a locale and a trusted number-formatting function. The module renders up to 120 rows and four series. Above those limits it displays a notice and leaves the original plot and full table in place. Aggregate or page larger datasets in the application. Compact axis ticks leave room for scale labels, and the inspector and data table retain precise values.

The chart uses a responsive SVG and semantic colors from the active theme. The keyboard inspector is a native range with a text result. The caption and table supply meaning independent of shape, color and input method. The cleanup function restores the authored static plot, and consumers can reinitialize after replacing the source rows. The module does not submit or fetch data.

The default example covers the primary data contract.

## Chart styling

The shared renderer draws rounded intervals and a distinct zero line. Pair visual series keys with the matching column headings. Maintain the same series order when supplying a static SVG. In a custom theme, override `--sitekit-series-first`, `--sitekit-series-second`, `--sitekit-series-third` and `--sitekit-series-fourth` on the figure. Preserve contrast against the card and retain the line patterns or marker shapes. The table remains the precise alternative to compact axis labels.

# SiteKit 186 candidate report

The candidate adds **100 schema-backed contracts** to the audited 86 for **186 total**. The source registry, distribution registry and initiative tracker agree on the identifiers. The [wave inventory](PROGRESS.md) lists all 100 additions, with source and verification paths in the [machine-readable tracker](tracker.json).

| Wave | Delivered source |
| --- | --- |
| 1 | Twenty application foundations and workspace navigation contracts, including App Shell, Resizable Panel, Command Palette and Workspace Tabs |
| 2 | Twenty advanced form and data management contracts, including native-first form controls, Data Table, Filter Builder and Tree Grid |
| 3 | Twenty visualization and developer or agent operations contracts, including a shared chart renderer with semantic data alternatives and consumer-owned approval and evidence interfaces |
| 4 | Twenty marketing and publishing contracts, including calculation, comparison, media, editorial metadata and structured editing |
| 5 | Twenty commerce, scheduling and collaboration contracts, including local cart interaction, agenda and schedule views, messaging and permission presentation |

## Consumption and compatibility

The [distribution](../../../dist) retains its HTML-first stylesheet, core opt-in JavaScript, sprite, font paths and themes. The registry declares optional modules and application-facing contracts. The base runtime does not load advanced modules. Charts share a single optional renderer. The archive includes module digests and the existing consumer layout. The [selection guide](SELECTION.md) covers CLI discovery and the separately scoped MCP work. The [reference application catalog](../../../examples/reference-applications/index.html) includes twelve offline compositions that combine canonical fragments. Preview locally by opening the index after building. The compositions supply local fixture callbacks and leave authoritative actions with a consuming application.

## Measured assets

| Asset | Baseline bytes | Candidate bytes | Baseline gzip bytes | Candidate gzip bytes |
| --- | ---: | ---: | ---: | ---: |
| Core CSS | 127,658 | 220,245 | 14,636 | 26,510 |
| Optional core JS | 41,442 | 44,911 | 10,201 | 10,962 |
| Advanced optional modules | 0 | 303,762 across 44 files | 0 | 93,179 summed across files |

Node 24.22.3, Darwin x64. Gzip level 9. [Baseline methodology](performance-baseline.json) and [individual asset sizes](evidence/candidate-186-assets.json) bind to explicit revisions. These sizes measure files. Per-component runtime budgets, before-and-after timings by wave and full interaction profiling remain open.

## Verification and release readiness

- Scoped integrated Chromium checks passed 39 cases. A later 33-case Chromium, Firefox and WebKit regression covered charts, collections, domain components and reference pages. The final [vendor pin](https://github.com/kujolang/site-kit/tree/d4f8c5efccd204bada11de75cfcc78e8e1c58ef6) passed nine focused approval and verification cases across the same three engines.
- [Scoped browser evidence](evidence/scoped-browser-186.json) records 79 passing cases for an independently built slice and two browser-specific skips. The schedule suite included dark-theme axe, keyboard and mobile reflow checks. Other contribution tests and inspection apply to the checked cases and tested revisions.
- The vendor pin passed the complete local static suite. Its 69-file archive reproduced SHA-256 `b1e4882454ff6f17493c9482425567942d8e3c0be46f3e0618786e9911567742`. Double generation matched the tracked files with digest `ece73521c39e5f2fec1f39ffc35c286191469933794b3df709566e6e80973e7e`.
- The [first hosted browser failure](https://github.com/kujolang/site-kit/actions/runs/49335960942/job/151817757819) exposed two variant fixtures that omitted their opt-in runtime and a lab-only accessibility issue with labels on generic variant-group containers. The variant fixtures now load the declared module when the binding requires it. The lab uses named groups only when variants exist.
- Local ShipCheck returned 14 passed and two warnings for absent Kujo package files in a Node package. Workcell and hosted ShipCheck passed on the first 186-component integration revision. RunLedger recorded the integrated verification attempt as `2026-12-14-codex-sitekit-186-integrated-candidate-verification-001`.
- Release acceptance still requires resolving remaining browser, visual, accessibility, performance and independent-review evidence across the full registry. Assistive-technology verification and representative 400% zoom review remain open. The tracker keeps all 100 additions in verification.
- Chart captions and data tables name the series. A keyed visual legend and time-proportional spacing for irregular timestamps remain open. The Line Chart plots observations in authored category order.
- The compatible additions are candidates for the next minor release under the repository versioning policy. Development archives retain the existing version. Release preparation stops at candidate assets until the open gates pass and publication or deployment is authorized.
- To roll back a consumer, restore its last checksummed SiteKit vendor directory intact and restore any consumer paths and markup changed to use new contracts. Reverify the consumer with its existing compatibility checks. The [consumer upgrade guide](../../consumer-upgrades.md) covers pinned adoption and rollback.

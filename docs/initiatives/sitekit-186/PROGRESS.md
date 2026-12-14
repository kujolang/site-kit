# Initiative progress

Generated from [tracker.json](tracker.json) by `render-progress.cjs`. See the [prospective acceptance scenarios](acceptance-scenarios.json) for component-specific checks.

| Status | Components |
| --- | ---: |
| Planned | 0 |
| Specified | 0 |
| In implementation | 0 |
| In review | 0 |
| In verification | 100 |
| Blocked | 0 |
| Remediation required | 0 |
| Accepted | 0 |

## Proposed dependency graph

Each row points to the components it may compose.

### Wave 1

| Identifier | Component | Status | Proposed dependencies |
| --- | --- | --- | --- |
| SK-001 | `resizable-panel` | In verification | — |
| SK-002 | `sidebar` | In verification | `drawer`, `navigation` |
| SK-003 | `app-shell` | In verification | `sidebar`, `status-bar` |
| SK-004 | `toolbar` | In verification | `button-group`, `dropdown-menu` |
| SK-005 | `button-group` | In verification | `button`, `dropdown-menu` |
| SK-006 | `aspect-ratio` | In verification | — |
| SK-007 | `scroll-area` | In verification | — |
| SK-008 | `collapsible` | In verification | — |
| SK-009 | `avatar-group` | In verification | `avatar` |
| SK-010 | `kbd` | In verification | — |
| SK-041 | `command-palette` | In verification | `modal`, `combobox`, `kbd` |
| SK-042 | `mega-menu` | In verification | `navigation`, `collapsible` |
| SK-043 | `workspace-tabs` | In verification | `tabs` |
| SK-044 | `context-menu` | In verification | `dropdown-menu` |
| SK-045 | `menubar` | In verification | `dropdown-menu`, `kbd` |
| SK-046 | `bottom-navigation` | In verification | — |
| SK-047 | `table-of-contents` | In verification | — |
| SK-048 | `page-header` | In verification | `breadcrumbs`, `button-group` |
| SK-049 | `status-bar` | In verification | — |
| SK-050 | `wizard` | In verification | `form`, `progress-indicator` |

### Wave 2

| Identifier | Component | Status | Proposed dependencies |
| --- | --- | --- | --- |
| SK-011 | `otp-input` | In verification | `text-input` |
| SK-012 | `tag-input` | In verification | `combobox` |
| SK-013 | `transfer-list` | In verification | — |
| SK-014 | `multi-select` | In verification | `combobox` |
| SK-015 | `password-input` | In verification | `text-input` |
| SK-016 | `time-picker` | In verification | — |
| SK-017 | `date-range-picker` | In verification | `date-input`, `date-picker` |
| SK-018 | `range-slider` | In verification | `slider` |
| SK-019 | `masked-input` | In verification | — |
| SK-020 | `currency-input` | In verification | `text-input` |
| SK-031 | `data-table` | In verification | `table`, `pagination`, `checkbox` |
| SK-032 | `kanban-board` | In verification | — |
| SK-033 | `filter-builder` | In verification | — |
| SK-034 | `data-list` | In verification | `metadata-panel` |
| SK-035 | `timeline` | In verification | — |
| SK-036 | `activity-feed` | In verification | `avatar` |
| SK-037 | `sortable-list` | In verification | — |
| SK-038 | `virtual-list` | In verification | — |
| SK-039 | `property-grid` | In verification | — |
| SK-040 | `tree-grid` | In verification | `table`, `tree-view` |

### Wave 3

| Identifier | Component | Status | Proposed dependencies |
| --- | --- | --- | --- |
| SK-021 | `line-chart` | In verification | — |
| SK-022 | `bar-chart` | In verification | — |
| SK-023 | `donut-chart` | In verification | — |
| SK-024 | `heatmap` | In verification | — |
| SK-025 | `area-chart` | In verification | — |
| SK-026 | `gauge-chart` | In verification | — |
| SK-027 | `sparkline` | In verification | — |
| SK-028 | `metric-card` | In verification | `sparkline` |
| SK-029 | `scatter-plot` | In verification | — |
| SK-030 | `treemap` | In verification | — |
| SK-091 | `diff-viewer` | In verification | `code-block` |
| SK-092 | `log-viewer` | In verification | `scroll-area`, `virtual-list` |
| SK-093 | `workflow-graph` | In verification | — |
| SK-094 | `terminal-viewer` | In verification | `code-block`, `scroll-area` |
| SK-095 | `json-viewer` | In verification | `collapsible` |
| SK-096 | `agent-card` | In verification | `card`, `badge` |
| SK-097 | `execution-trace` | In verification | `timeline`, `tree-view` |
| SK-098 | `approval-panel` | In verification | `button-group` |
| SK-099 | `evidence-receipt` | In verification | — |
| SK-100 | `verification-gate` | In verification | `evidence-receipt` |

### Wave 4

| Identifier | Component | Status | Proposed dependencies |
| --- | --- | --- | --- |
| SK-051 | `case-study-card` | In verification | `card`, `image` |
| SK-052 | `before-after` | In verification | `image`, `slider` |
| SK-053 | `calculator-panel` | In verification | — |
| SK-054 | `service-card` | In verification | `card` |
| SK-055 | `process-steps` | In verification | — |
| SK-056 | `comparison-matrix` | In verification | `table` |
| SK-057 | `pricing-calculator` | In verification | `calculator-panel`, `currency-input` |
| SK-058 | `countdown` | In verification | — |
| SK-059 | `business-hours` | In verification | — |
| SK-060 | `location-card` | In verification | — |
| SK-061 | `lightbox` | In verification | `modal` |
| SK-062 | `media-gallery` | In verification | `image`, `video`, `lightbox` |
| SK-063 | `audio-player` | In verification | — |
| SK-064 | `article-card` | In verification | `card`, `article-metadata` |
| SK-065 | `author-bio` | In verification | `avatar` |
| SK-066 | `article-metadata` | In verification | — |
| SK-067 | `footnotes` | In verification | — |
| SK-068 | `share-bar` | In verification | — |
| SK-069 | `changelog` | In verification | — |
| SK-070 | `block-editor` | In verification | `form-field`, `rich-text-editor` |

### Wave 5

| Identifier | Component | Status | Proposed dependencies |
| --- | --- | --- | --- |
| SK-071 | `shopping-cart` | In verification | `drawer`, `price-display` |
| SK-072 | `product-detail` | In verification | `product-showcase`, `variant-selector`, `price-display` |
| SK-073 | `order-tracking` | In verification | `timeline` |
| SK-074 | `variant-selector` | In verification | `radio-button`, `fieldset` |
| SK-075 | `price-display` | In verification | — |
| SK-076 | `coupon-input` | In verification | — |
| SK-077 | `address-form` | In verification | `form`, `form-field` |
| SK-078 | `payment-method` | In verification | — |
| SK-079 | `order-history` | In verification | `table`, `price-display` |
| SK-080 | `subscription-manager` | In verification | `price-display` |
| SK-081 | `calendar` | In verification | — |
| SK-082 | `appointment-scheduler` | In verification | `time-picker`, `calendar` |
| SK-083 | `comment-thread` | In verification | `avatar`, `textarea` |
| SK-084 | `gantt-chart` | In verification | — |
| SK-085 | `notification-center` | In verification | `badge` |
| SK-086 | `message-thread` | In verification | `avatar` |
| SK-087 | `message-composer` | In verification | `textarea`, `mention-picker` |
| SK-088 | `presence-indicator` | In verification | — |
| SK-089 | `mention-picker` | In verification | `combobox` |
| SK-090 | `permission-matrix` | In verification | `table`, `checkbox` |

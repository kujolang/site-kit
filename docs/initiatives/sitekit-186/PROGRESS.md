# Initiative progress

Generated from [tracker.json](tracker.json) by `render-progress.cjs`. See the [prospective acceptance scenarios](acceptance-scenarios.json) for component-specific checks.

| Status | Components |
| --- | ---: |
| Planned | 86 |
| Specified | 0 |
| In implementation | 0 |
| In review | 0 |
| In verification | 14 |
| Blocked | 0 |
| Remediation required | 0 |
| Accepted | 0 |

## Proposed dependency graph

Each row points to the components it may compose.

### Wave 1

| Identifier | Component | Status | Proposed dependencies |
| --- | --- | --- | --- |
| SK-001 | `resizable-panel` | Planned | — |
| SK-002 | `sidebar` | In verification | `drawer`, `navigation` |
| SK-003 | `app-shell` | In verification | `sidebar`, `status-bar` |
| SK-004 | `toolbar` | In verification | `button-group`, `dropdown-menu` |
| SK-005 | `button-group` | In verification | `button`, `dropdown-menu` |
| SK-006 | `aspect-ratio` | In verification | — |
| SK-007 | `scroll-area` | In verification | — |
| SK-008 | `collapsible` | In verification | — |
| SK-009 | `avatar-group` | In verification | `avatar` |
| SK-010 | `kbd` | In verification | — |
| SK-041 | `command-palette` | Planned | `modal`, `combobox`, `kbd` |
| SK-042 | `mega-menu` | In verification | `navigation`, `collapsible` |
| SK-043 | `workspace-tabs` | Planned | `tabs` |
| SK-044 | `context-menu` | Planned | `dropdown-menu` |
| SK-045 | `menubar` | Planned | `dropdown-menu`, `kbd` |
| SK-046 | `bottom-navigation` | In verification | — |
| SK-047 | `table-of-contents` | In verification | — |
| SK-048 | `page-header` | In verification | `breadcrumbs`, `button-group` |
| SK-049 | `status-bar` | In verification | — |
| SK-050 | `wizard` | Planned | `form`, `progress-indicator` |

### Wave 2

| Identifier | Component | Status | Proposed dependencies |
| --- | --- | --- | --- |
| SK-011 | `otp-input` | Planned | `text-input` |
| SK-012 | `tag-input` | Planned | `combobox` |
| SK-013 | `transfer-list` | Planned | — |
| SK-014 | `multi-select` | Planned | `combobox` |
| SK-015 | `password-input` | Planned | `text-input` |
| SK-016 | `time-picker` | Planned | — |
| SK-017 | `date-range-picker` | Planned | `date-input`, `date-picker` |
| SK-018 | `range-slider` | Planned | `slider` |
| SK-019 | `masked-input` | Planned | — |
| SK-020 | `currency-input` | Planned | `text-input` |
| SK-031 | `data-table` | Planned | `table`, `pagination`, `checkbox` |
| SK-032 | `kanban-board` | Planned | — |
| SK-033 | `filter-builder` | Planned | — |
| SK-034 | `data-list` | Planned | `metadata-panel` |
| SK-035 | `timeline` | Planned | — |
| SK-036 | `activity-feed` | Planned | `avatar` |
| SK-037 | `sortable-list` | Planned | — |
| SK-038 | `virtual-list` | Planned | — |
| SK-039 | `property-grid` | Planned | — |
| SK-040 | `tree-grid` | Planned | `table`, `tree-view` |

### Wave 3

| Identifier | Component | Status | Proposed dependencies |
| --- | --- | --- | --- |
| SK-021 | `line-chart` | Planned | — |
| SK-022 | `bar-chart` | Planned | — |
| SK-023 | `donut-chart` | Planned | — |
| SK-024 | `heatmap` | Planned | — |
| SK-025 | `area-chart` | Planned | — |
| SK-026 | `gauge-chart` | Planned | — |
| SK-027 | `sparkline` | Planned | — |
| SK-028 | `metric-card` | Planned | `sparkline` |
| SK-029 | `scatter-plot` | Planned | — |
| SK-030 | `treemap` | Planned | — |
| SK-091 | `diff-viewer` | Planned | `code-block` |
| SK-092 | `log-viewer` | Planned | `scroll-area`, `virtual-list` |
| SK-093 | `workflow-graph` | Planned | — |
| SK-094 | `terminal-viewer` | Planned | `code-block`, `scroll-area` |
| SK-095 | `json-viewer` | Planned | `collapsible` |
| SK-096 | `agent-card` | Planned | `card`, `badge` |
| SK-097 | `execution-trace` | Planned | `timeline`, `tree-view` |
| SK-098 | `approval-panel` | Planned | `button-group` |
| SK-099 | `evidence-receipt` | Planned | — |
| SK-100 | `verification-gate` | Planned | `evidence-receipt` |

### Wave 4

| Identifier | Component | Status | Proposed dependencies |
| --- | --- | --- | --- |
| SK-051 | `case-study-card` | Planned | `card`, `image` |
| SK-052 | `before-after` | Planned | `image`, `slider` |
| SK-053 | `calculator-panel` | Planned | — |
| SK-054 | `service-card` | Planned | `card` |
| SK-055 | `process-steps` | Planned | — |
| SK-056 | `comparison-matrix` | Planned | `table` |
| SK-057 | `pricing-calculator` | Planned | `calculator-panel`, `currency-input` |
| SK-058 | `countdown` | Planned | — |
| SK-059 | `business-hours` | Planned | — |
| SK-060 | `location-card` | Planned | — |
| SK-061 | `lightbox` | Planned | `modal` |
| SK-062 | `media-gallery` | Planned | `image`, `video`, `lightbox` |
| SK-063 | `audio-player` | Planned | — |
| SK-064 | `article-card` | Planned | `card`, `article-metadata` |
| SK-065 | `author-bio` | Planned | `avatar` |
| SK-066 | `article-metadata` | Planned | — |
| SK-067 | `footnotes` | Planned | — |
| SK-068 | `share-bar` | Planned | — |
| SK-069 | `changelog` | Planned | — |
| SK-070 | `block-editor` | Planned | `form-field`, `rich-text-editor` |

### Wave 5

| Identifier | Component | Status | Proposed dependencies |
| --- | --- | --- | --- |
| SK-071 | `shopping-cart` | Planned | `drawer`, `price-display` |
| SK-072 | `product-detail` | Planned | `product-showcase`, `variant-selector`, `price-display` |
| SK-073 | `order-tracking` | Planned | `timeline` |
| SK-074 | `variant-selector` | Planned | `radio-button`, `fieldset` |
| SK-075 | `price-display` | Planned | — |
| SK-076 | `coupon-input` | Planned | — |
| SK-077 | `address-form` | Planned | `form`, `form-field` |
| SK-078 | `payment-method` | Planned | — |
| SK-079 | `order-history` | Planned | `table`, `price-display` |
| SK-080 | `subscription-manager` | Planned | `price-display` |
| SK-081 | `calendar` | Planned | — |
| SK-082 | `appointment-scheduler` | Planned | `time-picker`, `calendar` |
| SK-083 | `comment-thread` | Planned | `avatar`, `textarea` |
| SK-084 | `gantt-chart` | Planned | — |
| SK-085 | `notification-center` | Planned | `badge` |
| SK-086 | `message-thread` | Planned | `avatar` |
| SK-087 | `message-composer` | Planned | `textarea`, `mention-picker` |
| SK-088 | `presence-indicator` | Planned | — |
| SK-089 | `mention-picker` | Planned | `combobox` |
| SK-090 | `permission-matrix` | Planned | `table`, `checkbox` |

# Component acceptance and release gates

## Per component

Use the [prospective scenario inventory](acceptance-scenarios.json) for the behavior and state checks applicable to each identifier. Record observed results separately in the tracker.

- Validate the schema, canonical identifier, props, required fields, configuration defaults, examples and variants. Source files and generated records agree.
- Provide semantic HTML, documented keyboard behavior, token-based CSS, and representative default, empty, invalid, busy, disabled, and long-content fixtures where relevant.
- Verify touch and keyboard operation, native focus, correct names and states, accessible errors, and no competing listeners across repeated initialization, nested roots, and multiple instances.
- Run existing Chromium, Firefox and WebKit tests, axe, and the relevant 390 × 844, 768 × 1024 and 1440 × 900 browser checks. Record manual reading/focus order checks, 200% and 400% reflow, reduced motion, forced colors and assistive technology scope. Review relevant visual changes.
- Verify static use and optional module omission, offline assets, all supported themes, lifecycle cleanup and consumer-managed state boundaries. Audit safe rendering and record applicable limits.
- Provide advanced use, fallback, dependency, slot, event and configuration guidance alongside complete examples. Include the component in the source registry and showcase.
- Attach benchmark and test evidence to the tracker. Independent code, design and accessibility review is required. Mark skipped cases with the reason and remaining impact.

## Per wave

Regenerate and validate after integrating approved component changes. Measure raw, gzip and Brotli CSS and JS plus optional files, build time, peak memory, and existing widget responsiveness. Measure representative interaction or rendering costs for new stateful paths. Report observed variance before tightening thresholds.

Static waves keep core JS byte-identical. Advanced behaviors load from opt-in files. Account for each change in core CSS with token-based styles used by the wave. Compare tooling against the same runtime and environment using repeated samples before assigning millisecond budgets. Enforce per-widget dataset bounds before claiming large dataset support.

A wave remains in verification while required evidence or review is missing. An integrated source commit can record preliminary evidence without changing the acceptance status.

## Release

Require the full test matrix, source-to-registry and showcase count matches, all 12 applications, deterministic generation and archives, compatibility checks, release notes, version policy, local checksum artifacts, and upgrade and rollback instructions. A minor version is the candidate for compatible additive contracts. The version decision follows integration evidence. Publication and deployment have separate authorization.

# Verification Gate

Show which verification checks are ready, unresolved or failed and link to their supporting evidence. Use Evidence Receipt for a single artifact and Approval Panel for a human decision.

## Example

Copy the [workspace reference](example.html) and load the SiteKit stylesheet. Keep the section title connected to its visible heading. Preserve native labels, links and disclosure semantics. Layout uses theme tokens and wraps long identifiers on narrow screens.

## Integration

With CSS alone the authored status remains authoritative. To derive it from DOM check records load `modules/verification-gate.js`. Use unique data-sk-check identifiers, data-status and the data-required flag. Pass an explicit requiredIds array when some checks may be absent. Missing, duplicate or malformed checks prevent a passing overall result. The trusted allowSkipped callback may explicitly authorize a skipped required check. The widget reports failed, blocked, running, pending, unknown or skipped before success and never executes checks.

Tab reaches individual evidence links while the overall status is announced when it changes.

# Verification Gate

Show which verification checks are ready, unresolved or failed and link to their supporting evidence. Use Evidence Receipt for a single artifact and Approval Panel for a human decision.

## Example

Copy the [workspace reference](example.html) and load the SiteKit stylesheet. Keep the section title connected to its visible heading. Preserve native labels, links and disclosure semantics. Layout uses theme tokens and wraps long identifiers on narrow screens.

## Integration

With CSS alone the authored status remains authoritative. To derive it from DOM check records load `modules/verification-gate.js`. Use unique data-sk-check identifiers, data-status and the data-required flag. Provide the complete, nonempty `requiredIds` array before the gate can report success. Required records seen during the gate lifecycle remain required when their rows disappear. Dispose the gate and initialize it again when applying a new check policy. Missing, duplicate or malformed checks prevent a passing overall result. The trusted allowSkipped callback may explicitly authorize a skipped required check. The widget reports failed, blocked, running, pending, unknown or skipped before success.

Keep a `data-sk-check-status` span for each row so its visible status follows the same value as the aggregate. Tab reaches individual evidence links while the overall status is announced when it changes.

Author blockers before in-progress and completed checks to prioritize unresolved work in reading and keyboard order. Keep this order stable as results arrive to avoid moving focus. Status symbols supplement the visible labels.

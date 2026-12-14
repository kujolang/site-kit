# Approval Panel

Give an authorized reviewer the context and explicit actions needed to approve or reject a proposal. Use an Alert for a notification that needs no decision.

## Example

Copy the [workspace reference](example.html) and load the SiteKit stylesheet. Keep the section title connected to its visible heading. Preserve native labels, links and disclosure semantics. Layout uses theme tokens and wraps long identifiers on narrow screens.

## Integration

The initial form remains disabled until the consuming application supplies a decision handler. For an application integration load `modules/approval-panel.js` and initialize it with a trusted asynchronous `decide` function in the options. The function receives decision, reason and an abort signal and returns an application-confirmed approved, rejected or pending state. Check authentication, authorization, scope and freshness on the application side and perform authoritative effects there. The module does not auto-approve.

Tab reaches evidence, reason and both decisions. Native validation identifies required reasons.

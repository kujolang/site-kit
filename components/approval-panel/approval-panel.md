# Approval Panel

Give an authorized reviewer the context and explicit actions needed to approve or reject a proposal. Use an Alert for a notification that needs no decision.

## Example

Copy the [workspace reference](example.html) and load the SiteKit stylesheet. Keep the section title connected to its visible heading. Preserve native labels, links and disclosure semantics. Layout uses theme tokens and wraps long identifiers on narrow screens.

## Integration

Load `modules/approval-panel.js` and enable the form by supplying both `canDecide: true` for the presented proposal and a trusted asynchronous `decide` function. Native buttons with `type="button"`, name `decision` and value `approve` or `reject` invoke the handler on activation. The handler receives decision, reason and an abort signal, and returns an application-confirmed approved, rejected or pending state. The fieldset locks during the request and stays locked after a confirmed result. To show a fresh request, dispose and render a new panel from the application state. Check authentication, authorization, scope and freshness on the application side and perform authoritative effects there.

Tab reaches evidence, reason and both decisions. Native validation identifies required reasons.

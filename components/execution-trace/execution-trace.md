# Execution Trace

Use Execution Trace to inspect a run and Workflow Graph to describe the design of a workflow.

## Example

Copy the [runnable example](example.html) and load SiteKit CSS. Keep the visible caption and the authored source data when customizing.

## Enhancement

Load the classic `modules/workflow-graph.js` file when using the optional interaction and call the `execution-trace` initializer under `SiteKitModules` with the root. The returned disposal callback restores the fallback.

Provide nested native disclosures and an ordered table with timestamps, durations, state and provenance. Mark incomplete and missing details explicitly. The shared module switches between two authored views and retains both when scripts are absent.

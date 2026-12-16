# Workflow Graph

Use Workflow Graph to explain stages and branches and Execution Trace for actual run spans.

## Example

Copy the [runnable example](example.html) and load SiteKit CSS. Keep the visible caption and the authored source data when customizing.

## Enhancement

Load the classic `modules/workflow-graph.js` file when using the optional interaction and call the `workflow-graph` initializer under `SiteKitModules` with the root. The returned disposal callback restores the fallback.

Provide marked nodes and dependencies in the fallback list or pass nodes and edges with IDs, labels, states, source, destination and optional condition text. Choose horizontal or vertical layout. A native control scales the SVG in a bounded scroll region. Cycles go into a final unresolved lane; the module does not run a workflow.

Leave `options.layout` unset for automatic orientation. The diagram switches to a vertical sequence in narrow containers and reflows when the container changes size. Set `horizontal` or `vertical` to retain an explicit orientation. Keep the full status and dependency list in the source so abbreviated diagram text is never the only account of a stage.

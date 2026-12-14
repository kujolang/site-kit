# Architecture decisions

## Editable source and stable distribution

A component directory owns its schema, semantic template, stylesheet, documentation and runnable example fragments. Classifications are additive schema metadata. The source registry projects the field for classified contracts. Legacy contracts can omit it. Generated category indexes read schema categories and use a stable display order.

The generated distribution remains copyable. Keep existing file paths, selectors, attributes, assets and font paths functional. Build metadata and optional runtime files can be vendored independently of page execution. Include new vendored paths in the build and release manifests when consumers need them. A simple consumer loads only the CSS and its assets. Core behavior retains its existing opt-in lifecycle. High-cost graphs, calendar layouts, editor plugins and virtualization belong behind explicit consumer opt-ins with their own tests and sizes.

[Application component styles](../../../css/application-components.css) set common panel spacing, content hierarchy, form control sizing and data dividers. The generator appends these rules to the component layer. Geometry and interaction states stay with each component. Panel treatments use the active theme’s surface, text and border tokens, and inline primitives remain usable inside prose and compact rows. The application UI font uses the platform sans-serif. Code, keyboard labels and technical content retain their monospace typography.

## Interaction, data and accessibility

Use native disclosure, links, forms, ranges, progress, tables, lists and time values where their behavior matches the contract. Add enhanced focus or keyboard handlers only where the native semantics need help. Components keep their local state within their root and dispose listeners, observers and generated attributes. Use APIs already exposed by SiteKit, including instance ID prefixing, root enhancement and disposal. Keep layout responsive through logical properties, intrinsic sizing and source order.

Consumers own application state and action authorization. Changes to payment, booking, permission, approvals and verification must reflect authoritative consumer input. Use literal, bounded data and safe DOM text over markup interpolation. Require explicit vetted URLs and consumer sanitization at rich-content boundaries. Evidence surfaces retain distinct missing, unknown and failed states. A draft action must remain pending until the application supplies its outcome.

The proposed chart family shares data bounds, a semantic data table or equivalent textual model, theme-aware mark keys and labels, scale conventions and explicit gaps. Author static SVG when the data is bounded, and use optional enhancement solely for navigation and extra details. Define specific quantitative access and missing-data expectations before creating chart folders.

## Reference research

| Reference | Contract used during design review |
| --- | --- |
| [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/) and [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Separate widget semantics and keyboard patterns from conformance criteria. Check focus, pointer alternatives, reflow and status independently. |
| [shadcn/ui](https://ui.shadcn.com/docs/components), [Radix](https://www.radix-ui.com/primitives), and [Base UI](https://base-ui.com/) | Document composition regions, controlled state and keyboard conventions in the schema and examples. Preserve SiteKit's native HTML entry points. |
| [Spectrum](https://spectrum.adobe.com/), [Carbon](https://www.carbondesignsystem.com/) and [PatternFly](https://www.patternfly.org/) | Keep design tokens, status semantics, guidance and data-heavy app patterns discoverable. |
| [Primer](https://primer.style/), [Ant Design](https://ant.design/components/overview/) and [Material UI](https://mui.com/material-ui/all-components/) | Distinguish navigation, operational data controls, feedback, and dense workspace patterns. |
| [USWDS](https://designsystem.digital.gov/) and [GOV.UK](https://design-system.service.gov.uk/) | Include supported examples, clear field errors and recognizable native navigation. |
| [DaisyUI](https://daisyui.com/), [Shoelace](https://shoelace.style/), [Open Props](https://open-props.style/) and [Tabler](https://tabler.io/) | Compare portable styling, optional runtimes and realistic static admin layouts. Keep SiteKit's existing Tabler package and license. |
| [Tremor](https://www.tremor.so/) | Review chart/dashboard catalog boundaries and keep chart-specific features out of small-site scripts. |
| [Flowbite mega menu](https://flowbite.com/docs/components/mega-menu/) | The reference was unavailable through the research tool. Evaluate structured navigation using SiteKit existing patterns and the APG disclosure guidance. |

These references inform interaction decisions. Initiative code and fixture markup are original. The existing licensed assets remain governed by their bundled notices.

## Optional browser modules

An independent classic script at `components/<id>/<id>.js` ships as `dist/modules/<id>.js`. A component stores its own optional state and exposes its initializer under the component identifier on `window.SiteKitModules`. The initializer returns a cleanup callback. Consumers load only the scripts for the widgets they use, then initialize real roots after those roots and scripts have loaded. Repeat calls on a live instance must share one owner and cleanup must permit reinitialization. Core SiteKit does not load or initialize these scripts.

The generated component registry exposes `optionalModule` and the source integrity hash when the corresponding script exists. The distribution manifest and archive include the same digests. The component lab loads the selected module on demand and disposes it when the preview closes. Direct consumers can use a normal script element with the sibling distribution path over local HTTP or from a file on disk. Old distributions lack module records and continue to work with core only.

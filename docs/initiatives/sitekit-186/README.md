# SiteKit 186 initiative

SiteKit 1.2.0 starts at 86 schema-backed contracts. The program targets 100 additional contracts and 12 reference applications. [Progress](PROGRESS.md) reports the current delivery status. [Acceptance](ACCEPTANCE.md) defines the evidence needed before a row can advance to Accepted.

## Baseline audit

The audited source is [main at 5071639871d2dd8c198067125b753e0ab7fc98ac](https://github.com/kujolang/site-kit/tree/5071639871d2dd8c198067125b753e0ab7fc98ac). The original local checkout was behind main, so the initiative uses a separate branch pinned to this exact revision. GitHub returned no open SiteKit issues or pull requests at audit time. Source schema enumeration and the generated registry both reported 86.

| Surface | Baseline contract and evidence |
| --- | --- |
| Source components | A schema, semantic template, token-based stylesheet, Markdown guide, example metadata, and runnable fragments per component. The [inventory](baseline-inventory.json) records all source paths, inferred dependencies and hooks. |
| Roadmap and history | [Changelog](../../../CHANGELOG.md), [prior roadmap](../../roadmap.md), [roadmap inventory](../../roadmap-inventory.md), and [gap closure](../../sitekit-gap-closure/component-manifest.json) cover existing work. The [new gap analysis](gap-analysis.json) classifies all 100 proposals against concrete repository evidence. Zero proposals had an existing canonical schema. |
| Design and theme | [Design guide](../../../DESIGN.md), [standards](../../../standards), core/semantic tokens, three bundled themes, and an explicit bzby compatibility stylesheet. Curated Tabler sprites and Departure Mono are supplied with their existing licenses. |
| Layouts and recipes | Six layout files and 12 recipe manifests. The documentation recipe assets are separate opt-ins. The existing application layout and dashboard recipe seed App Shell. |
| Distribution | Copy [dist](../../../dist) intact. The manifest lists hashes and entrypoints. CSS works independently. Optional core JS handles documented behavior with enhance/dispose lifecycle. Source registry and integrity manifest serve separate consumers. |
| Build and validation | [Root scripts](../../../package.json) generate tokens, theme and component CSS, the design and component indexes, registry metadata, lab records, and the source-vendored distribution. The release archive and npm pack shape have explicit allowlists. |
| Browser and accessibility | [Playwright](../../../playwright.config.mjs) runs Chromium, Firefox, and WebKit. Existing checks include axe, keyboard workflows, theme and viewport matrices, 200% text, file and HTTP consumers, and Chromium visual comparisons. Structural snapshots are JSON and independently generated. |
| Performance | Generation, archive and widget benchmarks exist. See [performance baseline](performance-baseline.json) for exact methods, measured sizes and times. |
| Consumer upgrades | [Upgrade guide](../../consumer-upgrades.md) and [standalone CLI](../../../packages/sitekit-cli) own asset adoption, verification and upgrade. The optional Kujo adapter invokes the installed CLI from a project-local pack. Component discovery is presently source/lab based. |
| Showcase | [Separate repository at eb8265a2](https://github.com/kujolang/sitekit.kujolang.ai/tree/eb8265a2fcd6e4bd7abacd1e47745cb8bbc3a621). Python static generation renders nested routes from the component manifest. Its sync script vendors a clean asset build. Catalog, verification and tests currently assume 86 components in several places. Cloudflare publication is a separate operation. |

## Baseline verification

The [exact-commit hosted CI](https://github.com/kujolang/site-kit/actions/runs/49032151822) completed successfully on Node 22.23.5, 24.22.3 and 26.13.1, including Workcell containment, ShipCheck, tooling, full browser matrix, static consumer checks and generated-output drift. The [Node 26.13.1 report](https://github.com/kujolang/site-kit/actions/runs/49032151822/job/150818434786) recorded 681 passed, 72 configured skips and zero unexpected browser outcomes. Chromium passed 251. Firefox and WebKit each passed 215 with 36 configured skips. Automated accessibility cases in the report passed within their configured scope. No assistive-technology audit was performed during discovery.

Local build, validation and a double-generation integrity check passed with Node 24.22.3. Debug and release artifacts from hosted CI remain attached to the run. Reproduction showed a pre-existing cross-platform archive checksum variance from the gzip OS byte. The underlying tar bytes matched.

## Execution program

| Wave | Scope | Exit checkpoint |
| --- | --- | --- |
| 1 | Application foundations and workspace navigation | Native layout and navigation work without JS. Shared focus, disclosure, resize and overlay contracts support multiple workspaces. |
| 2 | Advanced controls and data management | Form reset, submission, keyboard editing and externally owned data behavior work. Semantic tables retain captions and headers. |
| 3 | Visualization and developer/agent operation surfaces | Bounded visualization preserves semantic data alternatives. Evidence interfaces distinguish consumer-reported state from authority. |
| 4 | Marketing, editorial and media | Native media and no-service fixtures work offline. Editors opt in and expose bounded data contracts. |
| 5 | Commerce, scheduling and collaboration | Currency, calendar and permission presentations integrate with externally owned commerce, booking and authorization state. |

The [tracker](tracker.json) holds proposed component dependencies, acceptance requirements and evidence. Dependencies are composition candidates and may be optional. The architecture team sequences each base primitive before its dependent examples, even when preparation overlaps a later wave. Owners work in separate worktrees on component folders and focused tests. The integration owner controls the registry, token changes, global assets and cross-component tests. An independent reviewer checks each tranche after implementation. Release engineering reruns the exact-commit gates and evaluates remaining limits.

## Software Factory applicability

Software Factory 0.2.0 inspected its pinned Agent Registry and Chain of Command. Its [team selection receipt](factory-team-plan.json) records the actual roles and marks planning as advisory. Its [repository mission adapter](https://github.com/kujolang/software-factory/blob/8c9d6bc2c4716893fdc91d6e14815cd9f7eba92d/docs/REPOSITORY-MISSIONS.md) accepts a narrow dependency-free ESM/server and flat-public-assets layout. SiteKit uses CommonJS build tooling, a lockfile, npm development dependencies, and nested source and distribution asset trees. The local Factory doctor also found an unavailable rootless Workcell socket and less than 2 GiB free. SiteKit's existing qualified hosted CI supplies a separate Workcell gate for a committed revision.

Discovered local tools include Kujo 1.10.0, Workcell 1.3.0, Lens 1.1.1, RunLedger 1.2.1, ShipCheck 1.0.2 and PackWrite 1.1.1. The Factory doctor resolved pinned Dispatch, Spec, Eval, CaseFile and Watchdog dependencies. Use native SiteKit tests as the trusted acceptance commands. ShipCheck and Lens add release and visual evidence when their prerequisites are available. RunLedger can record observed commands and outcomes. A Dispatch graph, PackWrite handoff or Watchdog trace is evidence only when its corresponding operation actually runs.

## Updating the report

Edit the tracker to match source-bound evidence and run `node docs/initiatives/sitekit-186/render-progress.cjs`. The report lists every component and validates that its status belongs to the initiative's status set.

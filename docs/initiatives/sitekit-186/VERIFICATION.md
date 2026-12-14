# Wave 1 candidate verification

The audited baseline has 86 schemas. The candidate adds 14 Wave 1 contracts for 100 total. The [tracker](tracker.json) keeps all 14 in verification. Six Wave 1 contracts and Waves 2–5 remain planned. The [documentation workspace example](../../../examples/reference-compositions/documentation-workspace.html) demonstrates the integrated navigation and shell. It covers part of the requested documentation composition.

## Evidence

| Check | Observed result |
| --- | --- |
| Exact baseline CI | [GitHub Actions](https://github.com/kujolang/site-kit/actions/runs/49032151822) passed all five jobs. The Node 26.13.1 browser artifact recorded 681 expected passes, 72 configured skips and zero failures. |
| Candidate static gates | The pinned Node 24.22.3 `npm run test:static` run on the integrated Wave 1 tranche passed format, six tooling tests, 23 CLI tests, lint, validation, snapshot, smoke, and release content. The release-content check repeated archive generation and verified the 25-entry archive and 27-entry package. Final relational-selector CSS was regenerated and verified separately. |
| Candidate generated assets | At `f081a0f`, `npm run generated:check` rebuilt twice, matched the checked-in files and produced `ed1e97d739bad265bab36c21a5205ef1c5bf8c7adb48caa616cd56499e59b016`. The metadata-only classification correction at `fa993af` also passed with `5e52b57beabc1424781dd1a4649f165e43069da292b532747f3ab80cc3dc9897`. |
| Isolated foundational browser cases | The nine static components passed 18 cases across Chromium, Firefox and WebKit. The separate Native Avatar Group and Button Group remediation matrix passed six. Visual review covered the three supported themes and viewport sizes, including [390px Kujo Light](evidence/foundations-kujo-light-390.png). |
| Isolated navigation browser cases | The four Shell, Collapsible, Sidebar and Mega Menu contracts passed 30 cases across all three engines. The final compact-layout and theme follow-up passed nine more. Review identified and verified fixes for absent shell regions, compact width reclaim and the current sidebar indicator. |
| Integrated candidate browser tests | [81 passed](evidence/candidate-browser.json) across Chromium, Firefox and WebKit at the generated source revision. The run exercised the 14 candidate contracts and the partial documentation workspace, including its missing-script fallback, the compact sidebar and focus restoration. |
| Independent accessibility and visual probes | [Chromium evidence](evidence/independent-browser.json) records 12 probes across three bundles of markup and four themes including opt-in bzby. It includes axe, visible focus, forced colors, reduced motion, RTL and narrow reflow. Captures include [App Shell desktop](evidence/app-shell-kujo-light-1440.png) and [Toolbar at 320px in forced colors and RTL](evidence/toolbar-forced-rtl-chromium-320.png). Screenshots represent reviewed candidate states at the time of capture. |
| Consumer compatibility | The local CLI suite exercised old archive adoption and real Kujo adapter discovery. An independent Chromium trace showed old CSS-only and enhanced loading paths never request the vendored registry. File-copy smoke and release-content checks passed. |
| ShipCheck | `shipcheck gate --dir . --format json` exited 0 in the candidate checkout with 14 passed and two warnings for missing Kujo entrypoint and Kennel metadata in this Node package. |
| Lens | [Chromium HTTP check](evidence/lens-documentation-workspace.json) passed at 390×844, 768×1024 and 1440×900 with zero findings and zero axe violations. The bridge reused the SiteKit Playwright 1.62.1 and installed Chromium. |
| Public showcase preparation | The separate showcase catalog branch derives counts and classification/JavaScript filters from source metadata. Build, route verification and focused three-engine browser checks ran on the pinned 86-component registry and an 87-record mixed fixture. Its existing published pin was preserved. |

The candidate's [performance record](evidence/candidate-performance.json) binds to the source commit, archive hash and deterministic generator fingerprint. CSS rose from 127,658 to 146,948 bytes raw and from 14,636 to 17,274 bytes gzip. Optional core JS rose from 41,442 to 44,911 bytes raw and from 10,201 to 10,962 bytes gzip. The vendored registry is 644,647 bytes raw and 84,910 bytes gzip. The browser does not automatically fetch it. No new optional runtime bundle was introduced. Timings were captured under concurrent browser load and are descriptive.

The [integrated source CI run](https://github.com/kujolang/site-kit/actions/runs/49322459378) tests the generated candidate revision.

## Release readiness

The candidate is an engineering branch. Release approval requires the remaining component contracts, the complete compositions and showcase pin, representative assistive-technology work, 400% zoom review, final rendered visual baselines, per-component timing/DOM evidence and full regression coverage for the final set. Workcell containment is available in repository CI. Local Software Factory execution still lacks a rootless engine and sufficient disk space, and its existing-repository adapter cannot admit this package-managed source tree. The Factory team plan and repository test evidence are separately identified.

The generated archive uses the existing development version and the portable gzip OS field. Its checksum is local candidate evidence. No release, asset version or production deployment was made from the initiative.

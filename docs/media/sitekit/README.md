# SiteKit · What could break?

[Watch](SiteKit.mp4) · [Transcript](transcript.txt) · [English captions](captions.srt) · [Approval Panel](../../../components/approval-panel/approval-panel.md)

An agent proposes renaming two documentation pages. Three incoming links still use the old paths. The reviewer opens the supporting evidence, gives a reason and rejects the proposal.

## Replay the decision

We used SiteKit 1.3.1 at f692752 and Node 24.22.3. Run `npm ci` at the repository root and install Playwright Chromium or set SITEKIT_CHROME to a Chrome executable. Run `node measure.mjs` here and compare the output with [proof.json](proof.json). Add `--capture` to regenerate the five browser stills and shots.json.

The example adapts SiteKit's Approval Panel markup, loads the distributed CSS and module, and supplies a local decision handler. The example application provides the proposed paths and the incoming links. SiteKit presents the evidence. It does not crawl the site or rename pages.

In Chrome, submitting an empty reason made zero calls. After the reviewer entered “Update all three links first.” the application received one rejection. Both buttons were disabled during submission and stayed disabled after the application confirmed rejection. Real integrations must authorize decisions and handle changes in the application.

## Production

The film combines a Bloodshot diagram, Chrome captures with animated pointer and text reveals, the [website artwork](https://kujolang.ai/assets/images/ecosystem/sitekit-interface-system.webp), Departure Mono and the Kujo mark. The player uses the vendored SiteKit distribution.

Run `npm ci` here for the compositor. With FFmpeg installed, run `bash render.sh preview` for stills. To rebuild routes.mp4 and routes.flac from sitekit.blood, set BLOODSHOT to an isolated configured Bloodshot checkout at a08a238 and run `bash bloodshot.sh`.

The original Sound instrumental ducks under eight ElevenLabs v4 Siren cues. Run `node narrate.mjs --plan` to check for local takes. New takes require authorization and credits. Copy script.json to voice.json and run `node narrate.mjs --allow-tts` only for approved generation. With takes available, run `bash render.sh` for the master and `node check.mjs` to verify the demo, export and embedded captions.

# SiteKit · 186 components

[Watch the showcase](SiteKit-Components.mp4) · [Transcript](transcript.txt) · [Captions](captions.srt) · [Open the playground](https://sitekit.kujolang.ai/playground/)

Give an agent the [component index](https://sitekit.kujolang.ai/llms.txt) and the [Tabs contract](https://sitekit.kujolang.ai/api/components/tabs.json). The contract includes example HTML, keyboard guidance and focus requirements. Try the component in both themes at a 390 pixel preview width.

## What the comparison measures

For this one Tabs task, we counted the decoded response text of three public SiteKit 1.3.1 files using js-tiktoken 1.0.21 with o200k_base. The Tabs object matched the corresponding entry in the [complete component catalog](https://sitekit.kujolang.ai/api/components.json).

| Input | Tokens |
| --- | ---: |
| Full component catalog including inline media in examples | 1,020,809 |
| Agent index | 7,089 |
| Tabs contract | 1,755 |
| Index plus Tabs contract | 8,844 |

The two targeted inputs contain 99.1% fewer tokens than sending the entire JSON catalog. This deliberately compares two ways to provide reference material. The full catalog includes large embedded examples. An agent can retrieve individual contracts without loading it. This comparison excludes tool calls, prompts, surrounding docs, output tokens and billing. The 121 design tokens shown separately are named style values.

## Replay and production

Use Node 24.22.3 and FFmpeg. Run `npm ci` here. Run `node measure.mjs` to measure live files and compare with [proof.json](proof.json). Live responses can change. For a saved copy of the public files, set SITEKIT_SNAPSHOT to its root directory and add `--offline`.

To recapture components, run `npm ci` at the repository root. Install Playwright Chromium or set SITEKIT_CHROME to a Chrome executable. Run `node capture.mjs` and `node gallery.mjs` here. These scripts exercise real public previews and the playground. The film edits browser stills into a monochrome sequence with a Bloodshot grid, a simplified agent index, contract excerpts and the Kujo dither artwork. The 390 pixel example uses the playground width control.

Run `bash render.sh preview` for stills. To regenerate matrix.mp4 and matrix.flac from matrix.blood, set BLOODSHOT to an isolated configured Bloodshot checkout at a08a238 and run `bash bloodshot.sh`.

The original Sound instrumental ducks under eight ElevenLabs v4 Siren cues. Run `node narrate.mjs --plan` to check local takes. New takes require authorization and credits. Copy script.json to voice.json and use `node narrate.mjs --allow-tts` only for approved generation. With takes available, run `bash render.sh` and `node check.mjs`. The original [Approval Panel film](../sitekit/README.md) remains separate.

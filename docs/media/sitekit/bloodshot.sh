#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
: "${BLOODSHOT:?Set BLOODSHOT to a configured Bloodshot checkout}"
cp sitekit.blood "$BLOODSHOT/src/examples/flagship/"
(cd "$BLOODSHOT" && ./scripts/bloodshot verify sitekit && ./scripts/bloodshot render sitekit target/sitekit.mp4 --no-audio)
cp "$BLOODSHOT/target/sitekit.mp4" routes.mp4
ffmpeg -v error -y -i "$BLOODSHOT/target/sitekit.wav" -c:a flac routes.flac

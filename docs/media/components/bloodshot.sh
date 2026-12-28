#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
: "${BLOODSHOT:?Set BLOODSHOT to a configured Bloodshot checkout}"
cp matrix.blood "$BLOODSHOT/src/examples/flagship/"
(cd "$BLOODSHOT" && ./scripts/bloodshot verify matrix && ./scripts/bloodshot render matrix target/matrix.mp4 --no-audio)
cp "$BLOODSHOT/target/matrix.mp4" matrix.mp4
ffmpeg -v error -y -i "$BLOODSHOT/target/matrix.wav" -c:a flac matrix.flac

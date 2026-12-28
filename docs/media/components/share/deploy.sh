#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
cp ../K.svg public/
mkdir -p public/sitekit
cp -R ../../../../dist/. public/sitekit/
cp ../SiteKit-Components.mp4 public/SiteKit-Components.mp4
ffmpeg -v error -y -ss 6.6 -i ../SiteKit-Components.mp4 -frames:v 1 -q:v 2 public/poster-mono.jpg
cp public/poster-mono.jpg public/poster.jpg
ffmpeg -v error -y -i ../captions.srt public/captions.vtt
npx --yes wrangler@4.177.0 deploy

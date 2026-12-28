#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p frames
ffmpeg -v error -y -i matrix.mp4 -start_number 0 frames/%d.png
if [[ ${1:-} == preview ]]; then node film.mjs preview; exit; fi
cp script.json voice.json
ffmpeg -v error -y -i score.flac -i matrix.flac -filter_complex '[0:a]loudnorm=I=-20:TP=-3:LRA=7,aresample=48000[score];[1:a]volume=-5dB,adelay=0:all=1[fx];[score][fx]amix=inputs=2:duration=first:normalize=0' -ac 2 -c:a pcm_s24le bed.wav
node narrate.mjs --mix
node film.mjs | ffmpeg -v error -y -f rawvideo -pixel_format rgba -s 1920x1080 -r 24 -i - -i mix.wav -i captions.srt -map 0:v -map 1:a -map 2:s -vf hue=s=0 -c:v libx264 -crf 14 -preset veryfast -pix_fmt yuv420p -af 'loudnorm=I=-16:TP=-2:LRA=8,aresample=48000' -c:a aac -b:a 256k -c:s mov_text -metadata:s:s:0 language=eng -metadata:s:a:0 language=eng -disposition:s:0 0 -movflags +faststart SiteKit-Components.mp4

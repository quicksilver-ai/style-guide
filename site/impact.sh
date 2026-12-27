#!/bin/bash
set -eo pipefail
node impact.mjs | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -s 1920x1080 -r 60 -i - -c:v libx264 -crf 15 -pix_fmt yuv420p -movflags +faststart ../motion/fusion-graph.mp4
ffmpeg -loglevel error -y -sseof -0.2 -i ../motion/fusion-graph.mp4 -frames:v 1 ../motion/fusion-poster.png

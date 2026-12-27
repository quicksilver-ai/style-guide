#!/bin/bash
set -eo pipefail
node storm.mjs | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -s 1920x1080 -r 60 -i - -c:v libx264 -crf 15 -pix_fmt yuv420p -movflags +faststart ../motion/mercury-storm.mp4

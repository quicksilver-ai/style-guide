#!/bin/sh
set -eu
node render.mjs still
node render.mjs | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -s 1920x1080 -r 30 -i - -frames:v 120 -c:v libx264 -crf 15 -pix_fmt yuv420p -movflags +faststart ../motion/intro.mp4

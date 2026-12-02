#!/bin/bash
# usage: m2art_render.sh NAME [slide:OLD=NEW,... ...]  -> /tmp/m2art/NAME.pdf
set -e; NAME=$1; shift
rm -rf /tmp/m2art/$NAME && cp -r "${DECK_SRC:-/home/claude/servier/x/Nervous-system}" /tmp/m2art/$NAME
DECK=/tmp/m2art/$NAME python3 "$(dirname "$0")/strip_slides.py" "$@" >/dev/null
(cd /tmp/m2art/$NAME && rm -f ../$NAME.pptx && zip -qXr ../$NAME.pptx .)
SOFF=$(ls /root/.claude/skills/synced/*/pptx/scripts/office/soffice.py | head -1)
timeout 180 python3 $SOFF --headless --convert-to pdf --outdir /tmp/m2art /tmp/m2art/$NAME.pptx >/dev/null 2>&1
ls /tmp/m2art/$NAME.pdf

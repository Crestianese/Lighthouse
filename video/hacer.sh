#!/bin/bash
# Makes the how-to-play video from guion.json and the rules in ../index.html
#   ./hacer.sh prueba   one still per scene in build/v0.png, v1.png…
#   ./hacer.sh          full video, copied to ../how-to-play.mp4 and .jpg
set -e
export AQUI="$(cd "$(dirname "$0")" && pwd)"; export JUEGO="$AQUI/../index.html"
export CHROME="${CHROME:-$(command -v google-chrome || command -v chromium || true)}"
mkdir -p "$AQUI/build"
python3 -c "import soundfile,scipy,playwright,kokoro_onnx" 2>/dev/null || pip install -q --break-system-packages soundfile scipy playwright kokoro-onnx
cd "$AQUI/build"; rm -rf voz v*.png
python3 "$AQUI/datos.py" .; python3 "$AQUI/voz.py"; python3 "$AQUI/mezcla.py"
if [ "$1" = prueba ]; then python3 "$AQUI/film.py"; exit; fi
python3 "$AQUI/film.py" full
cp how-to-play.mp4 how-to-play.jpg "$AQUI/.."; cp datos.json "$AQUI/datos_video.json"
ffprobe -v error -show_entries format=duration -of csv=p=0 how-to-play.mp4

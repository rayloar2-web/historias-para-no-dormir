#!/usr/bin/env bash
# Prepara el entorno para renderizar (idempotente): voz Kokoro, cairosvg y fuente Inter.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; C="$ROOT/.cache"
mkdir -p "$C/kokoro" "$C/pylib"
if ! fc-list 2>/dev/null | grep -qi "inter"; then (apt-get update -qq && apt-get install -y -qq fonts-inter) || echo "AVISO: falta la fuente Inter"; fi
python3 -c "import numpy, PIL" 2>/dev/null || pip install -q numpy pillow
python3 -c "import onnxruntime" 2>/dev/null || pip install -q onnxruntime
if [ ! -f "$C/pylib/kokoro_onnx/__init__.py" ] || [ ! -d "$C/pylib/cairosvg" ]; then
  pip install -q --target "$C/pylib" kokoro-onnx soundfile cairosvg google-genai
fi
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -s "$C/kokoro/k.onnx" ] || curl -sSL -o "$C/kokoro/k.onnx" "$B/kokoro-v1.0.int8.onnx"
[ -s "$C/kokoro/v.bin" ] || curl -sSL -o "$C/kokoro/v.bin" "$B/voices-v1.0.bin"
ls -la "$C/kokoro"; echo "setup listo"

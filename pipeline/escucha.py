#!/usr/bin/env python3
"""Transcribe voces en la máquina, sin cupo y sin preguntarle a nadie: python3 pipeline/escucha.py a.mp3 b.wav  -> JSON con un texto por archivo.
Si falta: pip install --target .cache/whisperlib faster-whisper (el modelo baja solo de huggingface.co)."""
import json, os, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def escuchar(archivos):   # en proceso aparte: sus librerías no se mezclan con las del que llama
    if not archivos: return []
    r = subprocess.run([sys.executable, os.path.abspath(__file__)] + list(archivos), capture_output=True, text=True, env={**os.environ, "HF_HUB_DISABLE_XET": "1"})
    if r.returncode: raise RuntimeError("no pude escuchar: " + r.stderr[-300:])
    return json.loads(r.stdout.strip().splitlines()[-1])
if __name__ == "__main__":
    sys.path.insert(0, R + "/.cache/whisperlib"); import numpy as np; from faster_whisper import WhisperModel
    m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4, download_root=R + "/.cache/whisper"); T = []
    for f in sys.argv[1:]:
        x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
        T.append(" ".join(s.text.strip() for s in m.transcribe(x, language="es", beam_size=5, condition_on_previous_text=False)[0]))
    print(json.dumps(T, ensure_ascii=False))

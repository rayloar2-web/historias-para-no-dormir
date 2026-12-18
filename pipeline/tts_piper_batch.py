"""Piper por frases con pausas controladas. Uso: tts_piper_batch.py modelo.onnx lote.json length_scale
lote.json = [[texto, ruta_wav], ...]  (ejecutar con PYTHONPATH=.cache/piperlib)
Cada frase (cortada en . ! ? ... , ; :) se sintetiza aparte y se separa con silencios según la puntuación."""
import sys, json, re, wave, random
import numpy as np
from piper import PiperVoice
from piper.config import SynthesisConfig
v = PiperVoice.load(sys.argv[1]); LS = float(sys.argv[3]); SR = v.config.sample_rate
PAUSE = {".": 0.55, "!": 0.5, "?": 0.55, "…": 0.8, ",": 0.22, ";": 0.3, ":": 0.3}
NUM = {"0": "cero", "1": "uno", "2": "dos", "3": "tres", "4": "cuatro", "5": "cinco", "6": "seis", "7": "siete", "8": "ocho", "9": "nueve", "12": "doce", "13": "trece"}
def norm(t):
    t = re.sub(r"\b(\d{1,2}):(\d{2})\b", lambda m: "%s y %s" % (NUM.get(m.group(1), m.group(1)), NUM.get(m.group(2).lstrip("0") or "0", m.group(2))), t)
    t = re.sub(r"\b(\d+)\b", lambda m: NUM.get(m.group(1), m.group(1)), t)
    return t.replace("¡", "").replace("¿", "")
def phrases(text):
    text = text.replace("...", "…")
    out = []
    for m in re.finditer(r"([^.!?…,;:]+)([.!?…,;:]*)", text):
        w, p = m.group(1).strip(), m.group(2)
        if not w: continue
        pz = max((PAUSE[c] for c in p), default=0.0) if p else 0.0
        out.append((w, pz))
    return out
_cache = {}
def speak(w, k):
    key = (w, k)
    if key not in _cache:
        cfg = SynthesisConfig(length_scale=LS * (1.0 + 0.03 * ((k % 3) - 1)), noise_scale=0.5, noise_w_scale=0.6)
        ch = [c.audio_float_array for c in v.synthesize(norm(w), syn_config=cfg)]
        _cache[key] = np.concatenate(ch) if ch else np.zeros(0, dtype=np.float32)
    return _cache[key]
def render(text):
    ps = phrases(text); parts = []; rs = random.Random(len(text))
    for k, (w, pz) in enumerate(ps):
        a = speak(w, k); n = len(a)
        f = min(int(0.012 * SR), n // 2)
        if f: a = a.copy(); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
        parts.append(a)
        if k < len(ps) - 1 and pz: parts.append(np.zeros(int(SR * pz * rs.uniform(0.9, 1.15)), dtype=np.float32))
    return np.concatenate(parts) if parts else np.zeros(1, dtype=np.float32)
for text, path in json.load(open(sys.argv[2])):
    x = np.clip(render(text), -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())

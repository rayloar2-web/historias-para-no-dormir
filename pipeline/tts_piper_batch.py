"""Sintetiza un lote con Piper. Uso: tts_piper_batch.py modelo.onnx lote.json length_scale
lote.json = [[texto, ruta_wav], ...]  (se ejecuta con PYTHONPATH=.cache/piperlib)"""
import sys, json, wave
from piper import PiperVoice
from piper.config import SynthesisConfig
v = PiperVoice.load(sys.argv[1]); ls = float(sys.argv[3])
cfg = SynthesisConfig(length_scale=ls, noise_scale=0.55, noise_w_scale=0.7)
for text, path in json.load(open(sys.argv[2])):
    with wave.open(path, "wb") as w:
        v.synthesize_wav(text, w, syn_config=cfg)

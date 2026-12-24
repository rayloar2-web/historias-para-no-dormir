#!/usr/bin/env python3
"""Voz (atempo) + tiempos por palabra -> build/tiempos.json ; ambiente y efectos -> build/audio.wav"""
import json, os, subprocess, sys, wave
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); B = AQUI + "/build"
sys.path.insert(0, RAIZ + "/pipeline")
from voz import voz_segmentos, alinear
D = json.load(open(AQUI + "/demo.json")); SR = 44100; os.makedirs(B, exist_ok=True)
ANTES, DESPUES = [0.3, 0.2, 0.25], [1.5, 1.0, 2.1]     # aire para la acción antes/después de cada frase

def leer(fn):
    with wave.open(fn) as w: return np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768
dur, pal, voces = [], [], []
for i, texto in enumerate(D["lines"]):
    f = f"{B}/v{i}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{RAIZ}/{D['voice_dir']}/l{i}.mp3", "-af",
                    f"silenceremove=start_periods=1:start_threshold=-45dB,atempo={D['voice_tempo']}", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", f], check=True)
    d, seg = voz_segmentos(f, maxp=0.35); x = leer(f)
    total = round(max(4.5, ANTES[i] + seg[-1][1] + DESPUES[i]) * 24) / 24
    dur.append(total); voces.append(x[:int((seg[-1][1] + 0.25) * SR)])
    pal.append([(w, a + ANTES[i], b + ANTES[i]) for w, a, b in alinear(texto.split(), seg, seg[-1][1])])
ini = np.cumsum([0] + dur)
giro = next(a for w, a, b in pal[2] if w.startswith("¿Y")) / dur[2]
json.dump({"dur": dur, "palabras": pal, "marcas": [{}, {}, {"giro": giro}]}, open(B + "/tiempos.json", "w"), ensure_ascii=False)

N = int(ini[-1] * SR); rng = np.random.default_rng(1); mez = np.zeros(N); voz = np.zeros(N)
def t_(s): return np.arange(int(s * SR)) / SR
def poner(buf, x, en, g=1.0):
    a = int(en * SR); x = x[:max(0, N - a)]; buf[a:a + len(x)] += x * g
def pasabajo(x, f):
    X = np.fft.rfft(x); h = np.fft.rfftfreq(len(x), 1 / SR); X /= np.sqrt(1 + (h / f) ** 4); return np.fft.irfft(X, len(x))
def banda(x, a, b): return pasabajo(x, b) - pasabajo(x, a)
# ambiente grave: dron desafinado + viento
T = t_(ini[-1]); dron = sum(a * np.sin(2 * np.pi * f * T + p) for f, a, p in [(55, 1, 0), (55.7, .8, 1), (82.4, .35, 2), (110.9, .2, 3)]) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.13 * T))
viento = pasabajo(rng.standard_normal(N), 320); viento /= np.abs(viento).max()
mez += dron * 0.028 + viento * (0.06 + 0.035 * np.sin(2 * np.pi * 0.21 * T))
def sub(s=1.6):   # golpe grave
    t = t_(s); f = 34 + 50 * np.exp(-t * 6); return np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t * 2.4) * np.minimum(1, t * 200) + pasabajo(rng.standard_normal(len(t)), 500) * np.exp(-t * 14) * 1.5
def crujido(s=1.3):
    t = t_(s); f = 190 + 90 * np.sin(t * 4.1) + 40 * np.sin(t * 11); fase = np.cumsum(f) / SR; pulsos = (np.mod(fase * 0.33, 1) < 0.08) * rng.uniform(0.4, 1, len(t))
    return banda(pulsos * np.sin(2 * np.pi * fase * 3), 300, 2600) * np.sin(np.pi * t / s) ** 1.5 * 3
def clic():
    t = t_(0.09); return banda(rng.standard_normal(len(t)), 900, 6000) * np.exp(-t * 90) * 2
def zumbido(s):
    t = t_(s); return (np.sign(np.sin(2 * np.pi * 100 * t)) * 0.3 + np.sin(2 * np.pi * 200 * t)) * (0.7 + 0.3 * rng.random(len(t))) * np.minimum(1, t * 30) * np.minimum(1, (s - t) * 30)
def arana(): t = t_(0.12); return banda(rng.standard_normal(len(t)), 200, 1400) * np.exp(-t * 40) * 2
# 1: crujido al bajar, sub cuando abre los ojos, dedos que se apoyan
d = dur[0]; poner(mez, crujido(1.6), 0.22 * d, 0.22); poner(mez, sub(), 0.53 * d, 0.45)
for n in range(5): poner(mez, arana(), (0.755 + n * 0.05) * d, 0.3)
# 2: zumbido y clics de la luz; sub cada vez que vuelve
d = dur[1]; poner(mez, zumbido(d), ini[1], 0.018)
for k, a in enumerate([0.23, 0.46, 0.69]):
    e = ini[1] + a * d; poner(mez, clic(), e, 0.5); poner(mez, clic(), e + 0.24, 0.4); poner(mez, zumbido(0.22), e, 0.07); poner(mez, sub(1.2), e + 0.24, 0.28 + 0.13 * k)
# 3: cascabeles lejanos, crujido del cuello, golpe cuando muestra la cara
d = dur[2]
for n in range(5):
    t = t_(0.5); poner(mez, sum(np.sin(2 * np.pi * f * t) for f in (2093, 2637, 3136)) * np.exp(-t * 9), ini[2] + 0.1 + n * 0.32, 0.012 * (1 - n * 0.12))
poner(mez, crujido(1.8), ini[2] + giro * d, 0.34); poner(mez, sub(2.0), ini[2] + (giro + 0.24) * d, 0.55)
for i, x in enumerate(voces): poner(voz, x, ini[i] + ANTES[i])
voz *= 0.62 / max(1e-6, np.percentile(np.abs(voz[np.abs(voz) > 0.01]), 99))
env = pasabajo((np.abs(voz) > 0.02).astype(float), 3); mez = mez * (1 - 0.3 * np.clip(env, 0, 1)) + voz
mez = np.tanh(mez * 0.95); mez *= min(1, 0.82 / np.abs(mez).max())     # pico <= -1.7 dB
with wave.open(B + "/audio.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mez * 32767).astype("<i2").tobytes())
print("dur", dur, "total", ini[-1], "giro", round(giro, 2), "pico dB", round(20 * np.log10(np.abs(mez).max()), 2))

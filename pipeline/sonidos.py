#!/usr/bin/env python3
"""Biblioteca de grabaciones reales (CC0, pipeline/sonidos/catalogo.json) y su mezcla en estéreo.
python3 pipeline/sonidos.py [palabra]          lista lo que hay
En la historia:
 "ambientes": [{"son": "amb_grillos", "desde": [0, 0], "hasta": [4, 6], "gain": 0.12, "lugar": "afuera"}]   # [línea, palabra]; sin "hasta" = hasta el final
 "cues": [{"type": "real", "son": "puerta_chirria", "line": 4, "word": 5, "dt": 0, "gain": 0.35, "lado": -0.6, "lugar": "lejos", "tono": 0.9}]
 "respiros": [4, 9]   el narrador toma aire antes de esas líneas (hace falta un silencio de 0,45 s o más antes; bajito, con su propio timbre)
 son = nombre exacto (puerta_chirria_2) o familia (puerta_chirria: rota las tomas para no repetir). lado -1 izquierda, 1 derecha. lugar: adentro (tapado, viene de afuera) | lejos | cuarto."""
import json, os, sys, wave, subprocess
import numpy as np
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sonidos"); SR = 48000
FIL = {"adentro": "lowpass=f=900,volume=0.8", "lejos": "highpass=f=200,lowpass=f=2400,aecho=0.8:0.5:60|130:0.3|0.15", "cuarto": "aecho=0.9:0.6:19|31:0.18|0.1"}
CAT = json.load(open(DIR + "/catalogo.json")) if os.path.exists(DIR + "/catalogo.json") else {}
_uso = {}
def elegir(son):
    if son in CAT: return son
    v = sorted(k for k in CAT if k.rsplit("_", 1)[0] == son)
    if not v: sys.exit(f"sonido '{son}' no está. Familias: " + ", ".join(sorted({k.rsplit('_', 1)[0] for k in CAT})))
    _uso[son] = _uso.get(son, -1) + 1; return v[_uso[son] % len(v)]
def leer(son, lugar=None, tono=1.0):
    f = [q for q in (FIL.get(lugar),) if q]
    if tono != 1: f.append(f"rubberband=pitch={tono}")
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{DIR}/{elegir(son)}.mp3", *(["-af", ",".join(f)] if f else []), "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, "<f4").astype(float)
def bucle(x, n):   # repite con cruce de 0,8 s: no se nota la costura
    c = min(int(0.8 * SR), len(x) // 4); y = np.zeros(n + len(x)); p = 0; w = np.sin(np.linspace(0, np.pi / 2, c))
    while p < n:
        z = x.copy(); z[-c:] *= w[::-1]
        if p: z[:c] *= w
        y[p:p + len(z)] += z; p += len(z) - c
    return y[:n]
def respiro(voz, vsr, seg=0.34, semilla=1):
    """Toma de aire hecha con el timbre de la propia voz (promedio de su espectro + ruido), no una grabación de otra persona."""
    N = 1024; h = np.hanning(N); q = [np.abs(np.fft.rfft(voz[k:k + N] * h)) for k in range(0, len(voz) - N, N * 4)]; q = np.array([x for x in q if x.sum() > 1]); e = np.exp(np.mean(np.log(q + 1e-6), 0))
    e = np.convolve(np.pad(e, 12, "edge"), np.ones(25) / 25, "valid"); f = np.fft.rfftfreq(N, 1 / vsr); e = np.sqrt(e) * np.exp(-0.5 * ((f - 1900) / 1500) ** 2)   # el aire suena más arriba que la voz
    n = int(seg * vsr); rs = np.random.default_rng(semilla); y = np.zeros(n + N)
    for k in range(0, n, N // 4): y[k:k + N] += np.fft.irfft(np.fft.rfft(rs.standard_normal(N)) * e, N) * h
    y = y[:n]; u = np.linspace(0, 1, n); y *= np.minimum(1, u / 0.55) ** 1.6 * np.minimum(1, (1 - u) / 0.18); y /= np.max(np.abs(y)) + 1e-9
    return np.interp(np.arange(int(n * SR / vsr)) * vsr / SR, np.arange(n), y)
def pista(S, ini, pal, total, voz, vsr):
    n = int(total * SR); L = np.zeros(n); D = np.zeros(n); cuando = lambda q, fin=0: ini[q[0]] + pal[q[0]][min(q[1], len(pal[q[0]]) - 1)][1 + fin]
    h = int(0.02 * vsr); e = np.array([np.max(np.abs(voz[k:k + h])) for k in range(0, len(voz) - h, h)]) > 0.02; e = np.convolve(e * 1.0, np.ones(15) / 15, "same")
    baja = 1 - S.get("duck", 0.4) * np.interp(np.arange(n) / SR, np.arange(len(e)) * 0.02, np.clip(e * 1.5, 0, 1))   # el ambiente baja solo cuando alguien habla
    for a in S.get("ambientes", []):
        t0 = cuando(a["desde"]) if "desde" in a else 0; t1 = cuando(a["hasta"], 1) if "hasta" in a else total; i, j = int(t0 * SR), min(n, int(t1 * SR)); m = j - i
        if m <= 0: continue
        x = bucle(leer(a["son"], a.get("lugar"), a.get("tono", 1)), m + int(0.011 * SR)); x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * a.get("gain", 0.12) * 0.25; f = min(int(a.get("fundido", 0.35) * SR), m // 2); w = np.ones(m)
        if t0 > 0.05: w[:f] = np.linspace(0, 1, f)
        if t1 < total - 0.05: w[-f:] = np.linspace(1, 0, f)
        w = w * baja[i:j]; L[i:j] += x[:m] * w; D[i:j] += x[-m:] * w   # 11 ms de diferencia entre lados = se siente alrededor
    for q in S.get("respiros", []):
        x = respiro(voz, vsr, 0.30 + 0.05 * (q % 3), q) * S.get("respiro_gain", 0.045); i = int((ini[q] + pal[q][0][1] - 0.05) * SR) - len(x)
        if i > 0: L[i:i + len(x)] += x; D[i:i + len(x)] += x
    for c in S.get("cues", []):
        if c["type"] != "real": continue
        i = int((cuando([c["line"], c.get("word", 0)]) + c.get("dt", 0)) * SR); x = leer(c["son"], c.get("lugar"), c.get("tono", 1)); x = x / (np.max(np.abs(x)) + 1e-9) * c.get("gain", 0.35)
        if i < 0: x = x[-i:]; i = 0
        x = x[:max(0, n - i)]; x = x * (1 - (1 - baja[i:i + len(x)]) * c.get("duck", 1.2)); g = (c.get("lado", 0) + 1) * np.pi / 4; L[i:i + len(x)] += x * np.cos(g) * 1.2; D[i:i + len(x)] += x * np.sin(g) * 1.2
    return np.stack([L, D], 1)
def guardar(f, x):
    with wave.open(f, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
if __name__ == "__main__":
    q = sys.argv[1].lower() if len(sys.argv) > 1 else ""
    for k, d in sorted(CAT.items()):
        if q in (k + d["es"]).lower(): print(f"{k:24} {d['dur']:5.1f} s  {d['es']}")

#!/usr/bin/env python3
"""python3 ritmo.py N — regla del usuario (vigente desde el 28/12/2026, episodio 126): pasa algo cada 2 s y la cámara nunca se queda quieta.
Lee episodios/N_ritmo.json: [[línea, palabra, "qué pasa"], ...] (índices desde 0, un corte solo NO cuenta) y build/N/movimiento.json (lo escribe ep.py fluidez N)."""
import json, os, sys
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); N = sys.argv[1]; MAX = 2.0
QUIETA, VENT = 0.02, 0.5   # la cámara tiene que correrse o girar más que esto en medio segundo
T = json.load(open(f"{AQUI}/build/{N}/tiempos.json")); f = f"{AQUI}/episodios/{N}_ritmo.json"; mal = 0
if os.path.exists(f):
    # [segundo, null, "qué"] para lo que pasa sin palabra
    S = sorted((T["lineas"][l][w][1] if w is not None else float(l), q) for l, w, q in json.load(open(f))); P = [(0.0, "inicio")] + S + [(T["total"], "final")]
    hue = [(a, b) for a, b in zip(P, P[1:]) if b[0] - a[0] > MAX + 1e-6]; mal += len(hue)
    print(f"sucesos: {len(S)} | huecos de más de {MAX:.0f} s: {len(hue)}")
    for (a, qa), (b, qb) in hue: print(f"  {a:.1f}-{b:.1f} s ({b - a:.1f} s): entre «{qa}» y «{qb}»")
else: mal += 1; print(f"FALTA episodios/{N}_ritmo.json (lista de sucesos)")
J = json.load(open(f"{AQUI}/build/{N}/movimiento.json")); C, n = J["cuadros"], int(VENT * J["fps"]); quietas = {}
for i in range(len(C) - n):
    a, b = C[i], C[i + n]
    if a["id"] != b["id"]: continue
    d = float(np.abs(np.array(b["cam"]) - a["cam"]).max()) + (float(np.abs(np.array(b["dir"]) - a["dir"]).max()) * 5 if "dir" in a else 0)
    if d < QUIETA: quietas.setdefault(a["id"], []).append(a["t"])
mal += len(quietas); print("cámara quieta:", ", ".join(f"{k} desde {v[0]:.1f}s ({len(v) / J['fps'] + VENT:.1f}s)" for k, v in quietas.items()) or "nunca")
print("RITMO OK" if not mal else "RITMO MAL"); sys.exit(0)

#!/usr/bin/env python3
"""Cadena de curiosidad (pedido del usuario, 31/12/2026: "generando misterio y curiosidad por saber y quedarse hasta el final").
python3 estilo3d/curiosidad.py N      lee episodios/N_curiosidad.json y pipeline/stories/N_*.json (tiempos reales si ya hay voz; si no, estimados)
JSON: [[línea en que ABRE, "pregunta que se hace el que mira", línea en que se CIERRA o null], ...]   (líneas desde 0; null = queda para el voto o para el final)
Controla: pregunta abierta en 0-3 s · nunca cero abiertas · algo nuevo cada 8 s · una promesa de los primeros 10 s que se paga pasado el 55 % · arranque sin resumen (26 palabras en 10 s; aviso).
Solo cuenta lo anotado: que la pregunta de verdad intrigue lo decide el jurado."""
import glob, json, os, sys
A = os.path.dirname(os.path.abspath(__file__)); N = sys.argv[1]; f = f"{A}/episodios/{N}_curiosidad.json"
if not os.path.exists(f): sys.exit(f"CURIOSIDAD MAL: falta {f}\n" + __doc__)
Q = json.load(open(f)); L = json.load(open(glob.glob(f"{A}/../pipeline/stories/{N}_*.json")[0]))["lines"]; L = [l if isinstance(l, str) else l.get("text", "") for l in L]
t = f"{A}/build/{N}/tiempos.json"
if os.path.exists(t): T = json.load(open(t)); ini = [l[0][1] for l in T["lineas"]]; tot = T["total"]; W = [w[1] for l in T["lineas"] for w in l]
else:
    ini, W, x = [], [], 0.
    for l in L: ini.append(x); n = len(l.split()); W += [x + i / 3.6 for i in range(n)]; x += n / 3.6 + .4
    tot = x; print("(tiempos estimados: todavía no hay voz)")
mal = []
if any(a >= len(ini) or (c is not None and (c >= len(ini) or c < a)) for a, _, c in Q): sys.exit("CURIOSIDAD MAL: línea inexistente o cierre antes de abrir")
E = [(ini[a], ini[c] if c is not None else tot, q) for a, q, c in Q]; fin = tot - 3
if not any(a < 3 for a, _, _ in E): mal.append("ninguna pregunta abierta en 0-3 s")
hueco = [x / 2 for x in range(6, int(fin * 2)) if not any(a <= x / 2 < c for a, c, _ in E)]
if hueco: mal.append(f"sin ninguna pregunta abierta desde {hueco[0]:.0f} s ({len(hueco) / 2:.0f} s en total)")
ev = sorted({0., tot, *[a for a, _, _ in E], *[c for _, c, _ in E]})
for a, b in zip(ev, ev[1:]):
    if b - a > (18 if b == tot else 8.5): mal.append(f"meseta de {b - a:.0f} s sin abrir ni cerrar nada ({a:.0f}-{b:.0f} s)")   # el final incluye la pantalla de votación
if not any(a < 10 and .55 * tot <= c < tot for a, c, _ in E): mal.append("ninguna promesa de los primeros 10 s se paga dentro del video pasado el 55 %")
p = sum(w < 10 for w in W); print(f"{len(E)} preguntas · {tot:.0f} s · {p} palabras en los primeros 10 s" + (" (AVISO: los virales sin narrador usan 20-26; con más, que no sea un resumen)" if p > 34 else ""))
for a, c, q in sorted(E): print(f"  {a:5.1f} -> {'queda abierta' if c >= tot else '%.1f' % c}: {q}")
print("CURIOSIDAD OK" if not mal else "CURIOSIDAD MAL:\n- " + "\n- ".join(mal)); sys.exit(bool(mal))

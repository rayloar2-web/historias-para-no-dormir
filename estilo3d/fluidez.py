#!/usr/bin/env python3
"""python3 fluidez.py N [tomas]  — lee build/N/movimiento.json (lo escribe `node render.cjs ep N --medir`) y lista lo que se ve duro"""
import json, os, sys
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); N = sys.argv[1]; J = json.load(open(f"{AQUI}/build/{N}/movimiento.json")); FPS = J["fps"]
sel = sys.argv[2].split(",") if len(sys.argv) > 2 else None
TIRON = 2.2      # salto de velocidad en un cuadro (unidades/s) que además sobresale del entorno
QUIETA = 0.012   # una parte que no sale de este radio está congelada...
QUIETA_S = 0.8   # ...si pasa más de esto
AMP = 0.05       # temblor: idas y vueltas de menos de esta amplitud
PATINA = 0.3     # u/s en el piso con el pie apoyado
# altura del pie en reposo (local): apoyado = a menos de 5 cm de ahí
PISO = {"pulga": 0.1, "mama": 0.1, "tomi": 0.085, "papa": 0.13, "noel1": 0, "noel2": 0}
corto = {"cab": "cabeza", "torso": "torso", "mano_i": "mano izq", "mano_d": "mano der", "pie_i": "pie izq", "pie_d": "pie der"}
C = J["cuadros"]; tomas = {}
for i, c in enumerate(C): tomas.setdefault(c["id"], []).append(i)
tot = dict(tirón=0, temblor=0, congelado=0, patina=0, junto=0)
for tid, idx in tomas.items():
    if sel and tid not in sel: continue
    lineas, t0 = [], C[idx[0]]["t"]
    for pj in dict.fromkeys(k for i in idx for k in C[i]["pj"]):
        # tramos seguidos con el personaje visible (aparecer o desaparecer no es tirón)
        tramos, cur = [], []
        for i in idx:
            if pj in C[i]["pj"]: cur.append(i)
            elif cur: tramos.append(cur); cur = []
        if cur: tramos.append(cur)
        malos = dict(tirón={}, temblor={}, congelado={}, patina={}, junto={})
        for tr in tramos:
            if len(tr) < 4: continue
            partes = [p for p in corto if all(p in C[i]["pj"][pj] for i in tr)]; paradas = {}
            for p in partes:
                X = np.array([C[i]["pj"][pj][p] for i in tr]); v = np.diff(X, axis=0) * FPS; sp = np.linalg.norm(v, axis=1)
                ts = lambda k: C[tr[k]]["t"] - t0
                if p.startswith("pie"):
                    plano = np.linalg.norm(v[:, [0, 2]], axis=1); piso = PISO.get(pj.split("_")[0], 0.1) * C[tr[0]]["pj"][pj]["esc"]
                    # quien levanta poco el pie (Papá Noel pesado): "apoyado" es pegado al piso y sin subir ni bajar
                    alza = X[:, 1].max() - piso; bajo = alza < 0.15; suelo = X[:, 1] < piso + (0.2 * max(alza, 0) + 0.004 if bajo else 0.05)
                    ap = suelo[:-1] & suelo[1:]
                    if bajo: ap &= np.abs(v[:, 1]) < 0.2
                    mal = ap & (plano > PATINA)
                    if mal.sum() >= 3: malos["patina"][p] = (ts(int(np.argmax(mal))), float(plano[mal].sum() / FPS))
                else:
                    dv = np.linalg.norm(np.diff(v, axis=0), axis=1)
                    for k in range(len(dv)):
                        ent = [dv[j] for j in (k - 2, k - 1, k + 1, k + 2) if 0 <= j < len(dv)]
                        if dv[k] > TIRON and dv[k] > 2.2 * np.median(ent): malos["tirón"].setdefault(p, []).append(ts(k + 1))
                    # temblor: cambios de sentido en ventanas de 1 s
                    for e in range(3):
                        d = np.diff(X[:, e]); s = np.sign(d) * (np.abs(d) > 0.0015); nz = [(k, x) for k, x in enumerate(s) if x]
                        camb = [k for (k, x), (_, y) in zip(nz[1:], nz[:-1]) if x != y]
                        for a in camb:
                            w = [k for k in camb if a <= k < a + FPS]
                            if len(w) > 4 and np.ptp(X[a:w[-1] + 1, e]) < AMP: malos["temblor"].setdefault(p, ts(a)); break
                    a = 0
                    for k in range(1, len(X) + 1):
                        if k == len(X) or np.linalg.norm(X[k] - X[a]) > QUIETA:
                            if (k - a) / FPS > QUIETA_S: malos["congelado"][p] = max(malos["congelado"].get(p, 0), (k - a) / FPS)
                            a = k
                    # cuadro en que cada parte se detiene
                    for k in range(1, len(sp) - 4):
                        if sp[k - 1] > 0.25 and sp[max(0, k - 6):k].max() > 0.5 and (sp[k:k + 4] < 0.12).all(): paradas.setdefault(k, set()).add(p)
            for k, ps in paradas.items():
                if "torso" in ps and "cab" in ps and len(ps) >= min(4, len([p for p in partes if not p.startswith("pie")])): malos["junto"][round(C[tr[k]]["t"] - t0, 1)] = len(ps)
        txt = []
        if malos["tirón"]: txt.append("tirón " + ", ".join(f"{corto[p]} {x[0]:.1f}s" + (f"×{len(x)}" if len(x) > 1 else "") for p, x in malos["tirón"].items()))
        if malos["temblor"]: txt.append("temblor " + ", ".join(f"{corto[p]} {x:.1f}s" for p, x in malos["temblor"].items()))
        if malos["congelado"]: txt.append("congelado " + ", ".join(corto[p] for p in malos["congelado"]) + f" ({max(malos['congelado'].values()):.1f}s)")
        if malos["patina"]: txt.append("patina " + ", ".join(f"{corto[p]} {x:.1f}s ({d:.1f}u)" for p, (x, d) in malos["patina"].items()))
        if malos["junto"]: txt.append("llega todo junto " + ", ".join(f"{t:.1f}s" for t in malos["junto"]))
        for k in tot: tot[k] += len(malos[k])
        if txt: lineas.append(f"  {pj}: " + " | ".join(txt))
    if lineas: print(f"{tid} (desde {t0:.1f}s)\n" + "\n".join(lineas))
print("total (partes afectadas): " + ", ".join(f"{k} {v}" for k, v in tot.items()))

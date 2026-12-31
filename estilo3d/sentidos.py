#!/usr/bin/env python3
"""Ojos y oídos para los agentes (usuario, 31/12/2026). Uso y criterio: .claude/skills/ojos-y-oidos/SKILL.md
python3 estilo3d/sentidos.py ver N a5a,a5b [--hecho]   OJOS: tira de 8 cuadros seguidos por toma + clip con sonido (build/N/ver/ID.jpg y .mp4). --hecho usa el render final en vez de dibujar
python3 estilo3d/sentidos.py oir N [7,10]              OÍDOS: por línea y por diálogo, volumen, tono y qué se entiende sin pistas (transcriptor local)"""
import os, sys, re, json, glob, subprocess, wave, runpy, difflib, unicodedata
import numpy as np
A = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(A); modo, N = sys.argv[1:3]; B = f"{A}/build/{N}"; O = B + "/ver"; os.makedirs(O, exist_ok=True)
sel = sys.argv[3].split(",") if len(sys.argv) > 3 and not sys.argv[3].startswith("--") else None
S = json.load(open(glob.glob(f"{R}/pipeline/stories/{N}_*.json")[0])); T = json.load(open(B + "/tiempos.json")); FPS, PASO = 24, 3
def ver():
    if not sel: sys.exit("decí qué tomas: ver N a5a,a5b")
    hecho = "--hecho" in sys.argv; d = B + ("/cuadros" if hecho else "/prueba")
    if not hecho:   # dibuja 1 de cada 3 cuadros de esas tomas (la cámara y los golpes ya se leen)
        total = int(np.ceil(T["total"] * FPS)); [os.remove(f) for f in glob.glob(d + "/*")]
        r = subprocess.run(["node", "render.cjs", "ep", N, "--dir", "prueba", "--procesos", "2", "--tomas", ",".join(sel), "--cuadros", ",".join(map(str, range(0, total, PASO)))], cwd=A, capture_output=True, text=True)
        if r.returncode or not glob.glob(d + "/*.jpg"): sys.exit("no dibujó: " + (r.stdout + r.stderr)[-600:])
    fs = {}
    for j in sorted(glob.glob(d + "/*.json")): q = json.load(open(j)); fs.setdefault(q["id"], []).append((q["t"], j[:-4] + "jpg"))
    argv = sys.argv; sys.argv = ["m", N, "--nada"]; comp = runpy.run_path(A + "/montar_ep.py")["componer"]; sys.argv = argv
    from PIL import Image, ImageDraw
    for i in sel:
        L = fs.get(i)
        if not L: print(i, "sin cuadros"); continue
        L = L[::PASO] if hecho else L; im = [(t, comp(f)[0].resize((540, 960))) for t, f in L]; k = [round(x) for x in np.linspace(0, len(im) - 1, min(8, len(im)))]
        tira = Image.new("RGB", (4 * 360, 640 * ((len(k) + 3) // 4)))
        for n, x in enumerate(k): t, g = im[x]; g = g.resize((360, 640)); ImageDraw.Draw(g).text((8, 8), f"{i}  {t:.2f} s", fill=(0, 255, 160)); tira.paste(g, (n % 4 * 360, n // 4 * 640))
        tira.save(f"{O}/{i}.jpg", quality=85); t0, t1 = im[0][0], im[-1][0] + PASO / FPS
        p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "540x960", "-r", str(FPS / PASO), "-i", "-", "-ss", f"{t0:.3f}", "-t", f"{t1 - t0:.3f}", "-i", B + "/audio.wav", "-c:v", "libx264", "-crf", "26", "-pix_fmt", "yuv420p", "-c:a", "aac", f"{O}/{i}.mp4"], stdin=subprocess.PIPE)
        [p.stdin.write(g.tobytes()) for _, g in im]; p.stdin.close(); p.wait()
        dif = [float(np.abs(np.asarray(im[q][1].convert("L").resize((90, 160)), float) - np.asarray(im[q + 1][1].convert("L").resize((90, 160)), float)).mean()) for q in range(len(im) - 1)] or [0]
        dice = " ".join(w for li in T["lineas"] for w, a, b in li if t0 <= a < t1)
        print(f"{i} {t0:.2f}-{t1:.2f} s | movimiento medio {np.mean(dif):.1f}, tramos quietos {sum(x < 0.6 for x in dif)}/{len(dif)}, salto mayor {max(dif):.1f} en {im[int(np.argmax(dif)) + (len(im) > 1)][0]:.2f} s | suena: «{dice}» | {O}/{i}.jpg")

def corte(a, b):
    f = f"{O}/c_{a:.2f}.mp3"; subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{max(0, a - 0.04):.3f}", "-t", f"{b - a + 0.1:.3f}", "-i", B + "/audio.wav", f], check=True); return f
def medir(x, sr):
    h = sr // 25; q = [x[k:k + h] for k in range(0, len(x) - h, h)]; r = np.array([np.sqrt(np.mean(z ** 2)) for z in q]); act = r > r.max() * 0.15; f0 = []
    for z, v in zip(q, act):
        if not v: continue
        z = z - z.mean(); ac = np.correlate(z, z, "full")[len(z) - 1:]; lo, hi = sr // 450, sr // 75; m = lo + int(np.argmax(ac[lo:hi]))
        if ac[m] > 0.45 * ac[0]: f0.append(sr / m)
    return 20 * np.log10(np.sqrt(np.mean(r[act] ** 2)) + 1e-9), (np.median(f0) if len(f0) > 3 else 0)
norm = lambda s: re.sub(r"[^a-z ]", "", unicodedata.normalize("NFD", s.lower())).replace("show", "yo").replace("sho", "yo").split()
def oir():
    with wave.open(B + "/audio.wav") as w: sr, ch = w.getframerate(), w.getnchannels(); X = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float).reshape(-1, ch).mean(1) / 32768
    sys.path.insert(0, R + "/pipeline"); from escucha import escuchar; tramos = []
    for i, li in enumerate(T["lineas"]):
        if sel and str(i) not in sel: continue
        dl = [d for d in S.get("dialogos", []) if d["line"] == i]; c = min([d["de"] for d in dl] or [len(li)])
        if c: tramos.append((f"l{i} narrador", li[0][1], li[c - 1][2], " ".join(w for w, _, _ in li[:c])))
        for d in dl: tramos.append((f"l{i} {d['quien']}", li[d["de"]][1], li[d["a"]][2], " ".join(w for w, _, _ in li[d["de"]:d["a"] + 1])))
    R_ = escuchar([corte(q[1], q[2]) for q in tramos])
    med = [medir(X[int(a * sr):int(b * sr)], sr) for _, a, b, _ in tramos]; ref = np.median([m[0] for m in med])
    for (n, a, b, tx), r, (db, f0) in zip(tramos, R_, med):
        ig = difflib.SequenceMatcher(None, "".join(norm(tx)), "".join(norm(r))).ratio(); ojo = [f"SE OYE: {r}"] if ig < 0.85 else []; ojo += [f"VOLUMEN {db - ref:+.0f} dB"] if abs(db - ref) > 5 else []
        print(f"{n} {a:.1f}-{b:.1f} s | entiende {ig * 100:.0f}% | tono {f0:.0f} Hz | {'REVISAR ' + '; '.join(ojo) if ojo else 'bien'}", flush=True)

{"ver": ver, "oir": oir}[modo]()

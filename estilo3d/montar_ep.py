#!/usr/bin/env python3
"""python3 montar_ep.py N [--hoja]   carteles + subtítulos + pista de audio (build/N/audio.wav, la hace ep.py tiempos) -> videos/N_*_3d.mp4"""
import json, os, sys, glob, subprocess
from PIL import Image, ImageDraw, ImageFont
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); N = sys.argv[1]; B = f"{AQUI}/build/{N}"
T = json.load(open(B + "/tiempos.json")); FPS = 24; W, H = 1080, 1920
F = lambda s: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Black.otf", s)
CLAVES = {k.upper() for k in T["claves"]}
limpio = lambda w: w.strip(".,:¿?¡!").upper()
bloques = []
for li in T["lineas"]:
    cur = []
    for w, a, b in li:
        cur.append((w, a, b))
        if len(cur) == 3 or w[-1] in ".,?:!" or sum(len(c[0]) for c in cur) > 13: bloques.append(cur); cur = []
    if cur: bloques.append(cur)
# un solo subtítulo a la vez: cada bloque termina antes de que entre el siguiente
ventanas = [(c[0][1] - 0.03, min(c[-1][2] + 0.45, bloques[i + 1][0][1] - 0.03 if i + 1 < len(bloques) else 1e9)) for i, c in enumerate(bloques)]
assert all(a < b for a, b in ventanas) and all(ventanas[i][1] <= ventanas[i + 1][0] + 1e-9 for i in range(len(ventanas) - 1)), "subtítulos superpuestos"
def texto(d, xy, s, f, col, borde=10, anchor="mm"):
    x, y = xy
    d.text((x + 5, y + 8), s, font=f, fill=(0, 0, 0, 150), stroke_width=borde + 1, stroke_fill=(0, 0, 0, 150), anchor=anchor)
    d.text((x, y), s, font=f, fill=col, stroke_width=borde, stroke_fill=(12, 8, 12), anchor=anchor)
def pop(age): e = min(1, max(0, age) / 0.16); return 0.6 + 0.4 * (1 + 2.2 * (e - 1) ** 3 + 1.2 * (e - 1) ** 2)
def cartel(img, o, t):
    d = ImageDraw.Draw(img, "RGBA"); tp = o["tipo"]
    if "at" in o: x, y = o["at"]; m = 260 if tp == "globo" else 90; x = min(max(x, m), W - max(m, 150)); y = min(max(y, 230 if tp == "globo" else 110), H * 0.8)
    if tp == "num":
        d.ellipse([x - 62, y - 62, x + 62, y + 62], fill=(255, 214, 30), outline=(20, 12, 8), width=10); d.text((x, y + 2), o["txt"], font=F(86), fill=(20, 12, 8), anchor="mm")
    elif tp == "gancho":
        texto(d, (W / 2, 185), T["gancho"][0], F(110), (255, 255, 255), 12); texto(d, (W / 2, 315), T["gancho"][1], F(min(138, int(138 * (W - 70) / d.textlength(T["gancho"][1], font=F(138))))), (255, 56, 48), 13)
    elif tp == "carta":
        d.rounded_rectangle([140, 130, W - 140, 345], radius=30, fill=(255, 214, 30), outline=(20, 12, 8), width=10)
        d.text((W / 2, 188), o["l1"], font=F(54), fill=(160, 20, 20), anchor="mm")
        f = F(80)
        while d.textlength(o["l2"], font=f) > W - 340: f = F(f.size - 4)
        d.text((W / 2, 278), o["l2"], font=f, fill=(20, 12, 8), anchor="mm")
    elif tp == "check":
        r = 85 * pop(o.get("desde", 1)); d.ellipse([x - r, y - r, x + r, y + r], fill=(40, 190, 80), outline=(255, 255, 255), width=10); d.line([(x - r * .5, y), (x - r * .12, y + r * .4), (x + r * .52, y - r * .38)], fill=(255, 255, 255), width=int(r * .24), joint="curve")
    elif tp == "globo":
        s = pop(o.get("desde", 1)); w2, h2 = 215 * s, 90 * s; d.polygon([(x + 40, y + h2 - 6), (x + 150, y + h2 + 75), (x + 130, y + h2 - 6)], fill=(255, 255, 255)); d.rounded_rectangle([x - w2, y - h2, x + w2, y + h2], radius=60, fill=(255, 255, 255), outline=(20, 12, 8), width=9); d.text((x, y), o["txt"], font=F(int(s * min(80, 80 * 380 / d.textlength(o["txt"], font=F(80))))), fill=(20, 12, 8), anchor="mm")
    elif tp == "duda":
        texto(d, (x, y), "?", F(int(210 * pop(o.get("desde", 1)))), (255, 214, 30), 12)
    elif tp == "grande":
        texto(d, (W / 2, 290), o["txt"], F(175), (255, 214, 30), 15)
def subtitulo(img, t, cy):
    for i, c in enumerate(bloques):
        if not ventanas[i][0] <= t < ventanas[i][1]: continue
        ws = [w.upper().strip(".,") for w, _, _ in c]; act = max([k for k, x in enumerate(c) if t >= x[1]] or [0])
        d = ImageDraw.Draw(img, "RGBA"); f = F(88); sp = d.textlength(" ", font=f); filas = [[]]; an = 0
        for k, w in enumerate(ws):
            a = d.textlength(w, font=f)
            if filas[-1] and an + sp + a > W - 190: filas.append([]); an = 0
            an += a + (sp if filas[-1] else 0); filas[-1].append(k)
        for j, fila in enumerate(filas):
            x = (W - sum(d.textlength(ws[k], font=f) for k in fila) - sp * (len(fila) - 1)) / 2; y = H * cy - (len(filas) - 1) * 52 + j * 104
            for k in fila:
                col = (255, 66, 54) if limpio(ws[k]) in CLAVES else (255, 222, 40) if k == act else (255, 255, 255)
                texto(d, (x, y), ws[k], f, col, 10, "lm"); x += d.textlength(ws[k], font=f) + sp
        return
def componer(jpg):
    meta = json.load(open(jpg[:-3] + "json")); t = meta["t"]
    img = Image.open(jpg).convert("RGB").resize((W, H), Image.LANCZOS)
    for o in meta["ov"]: cartel(img, o, t)
    if meta["subHasta"] is None or t < meta["subHasta"]: subtitulo(img, t, meta["sub"])
    return img, meta
if "--hoja" in sys.argv:
    fs = sorted(glob.glob(B + "/uno/*.jpg")); cols = 8; S = Image.new("RGB", (cols * 360, ((len(fs) + cols - 1) // cols) * 640))
    for i, f in enumerate(fs):
        img, m = componer(f); img = img.resize((360, 640), Image.LANCZOS); d = ImageDraw.Draw(img); d.rectangle([0, 0, 76, 30], fill=(0, 0, 0)); d.text((6, 4), m["id"], font=F(20), fill=(0, 255, 160)); S.paste(img, ((i % cols) * 360, (i // cols) * 640))
    S.save(B + "/hoja.png"); print(B + "/hoja.png", len(fs))
else:
    fs = sorted(glob.glob(B + "/cuadros/*.jpg")); src = B + "/audio.wav"; out = f"{RAIZ}/videos/{os.path.basename(glob.glob(f'{RAIZ}/pipeline/stories/{N}_*.json')[0])[:-5]}_3d.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", src, "-map", "0:v", "-map", "1:a", "-r", str(FPS), "-t", "%.3f" % T["total"], "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "6M", "-bufsize", "12M", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    for f in fs: p.stdin.write(componer(f)[0].tobytes())
    p.stdin.close(); assert p.wait() == 0; print(out, len(fs), "cuadros")

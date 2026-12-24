#!/usr/bin/env python3
"""cuadros + subtítulos + audio -> demo3d.mp4 (1080x1920, 30 fps)"""
import json, os, subprocess, glob
from PIL import Image, ImageDraw, ImageFont
AQUI = os.path.dirname(os.path.abspath(__file__)); B = AQUI + "/build"
T = json.load(open(B + "/tiempos.json")); FPS = 24; W, H = 1080, 1920
F = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Black.otf", 96)
ROJAS = {"ABAJO", "CAMA", "CERCA", "PARPADEA", "NO", "VA", "QUIETA"}
bloques, ini = [], 0.0
for d, ps in zip(T["dur"], T["palabras"]):
    cur = []
    for w, a, b in ps:
        cur.append((w, a + ini, b + ini))
        if len(cur) == 3 or w[-1] in ".,?:" or sum(len(c[0]) for c in cur) > 13: bloques.append(cur); cur = []
    if cur: bloques.append(cur)
    ini += d
def subtitulo(img, t):
    for i, c in enumerate(bloques):
        fin = min(c[-1][2] + 0.45, bloques[i + 1][0][1] if i + 1 < len(bloques) else 1e9)
        if not c[0][1] - 0.02 <= t < fin: continue
        ws = [w.upper().strip(".,") for w, _, _ in c]; act = max([k for k, x in enumerate(c) if t >= x[1]] or [0])
        capa = Image.new("RGBA", (W, 340), (0, 0, 0, 0)); d = ImageDraw.Draw(capa); sp = d.textlength(" ", font=F)
        filas = [[]]; an = 0
        for k, w in enumerate(ws):
            a = d.textlength(w, font=F)
            if filas[-1] and an + sp + a > W - 110: filas.append([]); an = 0
            an += a + (sp if filas[-1] else 0); filas[-1].append(k)
        for f, fila in enumerate(filas):
            x = (W - sum(d.textlength(ws[k], font=F) for k in fila) - sp * (len(fila) - 1)) / 2; y = 170 - len(filas) * 56 + f * 112
            for k in fila:
                col = (255, 66, 54) if ws[k].strip("¿?") in ROJAS else (255, 222, 40) if k == act else (255, 255, 255)
                d.text((x + 6, y + 9), ws[k], font=F, fill=(0, 0, 0, 160), stroke_width=11, stroke_fill=(0, 0, 0, 160))
                d.text((x, y), ws[k], font=F, fill=col, stroke_width=10, stroke_fill=(8, 6, 10)); x += d.textlength(ws[k], font=F) + sp
        e = min(1, (t - c[0][1]) / 0.12 + 0.02); s = 0.86 + 0.14 * (1 - (1 - e) ** 3)
        capa = capa.resize((int(W * s), int(340 * s)), Image.BICUBIC)
        img.paste(capa, ((W - capa.width) // 2, int(H * (0.32 if 0.42 * T['dur'][0] < c[0][1] < T['dur'][0] else 0.70) - capa.height / 2)), capa)
    return img
if __name__ == "__main__":
    fs = sorted(glob.glob(B + "/cuadros/*.jpg"))
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", B + "/audio.wav",
        "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", AQUI + "/demo3d.mp4"], stdin=subprocess.PIPE)
    for i, f in enumerate(fs):
        p.stdin.write(subtitulo(Image.open(f).convert("RGB").resize((W, H), Image.LANCZOS), i / FPS).tobytes())
    p.stdin.close(); assert p.wait() == 0; print("demo3d.mp4", len(fs), "cuadros")

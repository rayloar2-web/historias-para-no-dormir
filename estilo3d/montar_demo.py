#!/usr/bin/env python3
"""Compara los cuadros de demo_mov: izquierda ANTES, derecha DESPUÉS -> build/demo_mov/comparacion.mp4
   python3 montar_demo.py [--tiras]   (--tiras: 12 cuadros seguidos por situación, para mirar el movimiento)"""
import glob, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
B = os.path.dirname(os.path.abspath(__file__)) + "/build/demo_mov"; FPS, W, H = 24, 540, 960
if "--mov2" in sys.argv:   # demo_mov2: las cuatro situaciones seguidas, sin comparación
    d = os.path.dirname(B) + "/demo_mov2"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", d + "/cuadros/%05d.jpg", "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p", "-movflags", "+faststart", d + "/demo.mp4"], check=True); print(d + "/demo.mp4"); sys.exit()
F = lambda s: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Black.otf", s)
por = {}
for f in sorted(glob.glob(B + "/cuadros/*.jpg")): por.setdefault(json.load(open(f[:-3] + "json"))["id"], []).append(f)
SIT = [("corre", "corre y frena"), ("mira", "gira y mira"), ("gesto", "se sorprende")]
if "--tiras" in sys.argv:
    for s, _ in SIT:
        ini = {"corre": 12, "mira": 18, "gesto": 22}[s]; paso = {"corre": 1, "mira": 3, "gesto": 2}[s]
        S = Image.new("RGB", (6 * 360, 4 * 640))
        for j, lado in enumerate(("antes", "despues")):
            for k in range(12):
                n = ini + k * paso; S.paste(Image.open(por[f"{s}_{lado}"][n]).resize((360, 640)), (k % 6 * 360, (j * 2 + k // 6) * 640))
                ImageDraw.Draw(S).text((k % 6 * 360 + 8, (j * 2 + k // 6) * 640 + 8), f"{lado} {n}", font=F(24), fill=(0, 255, 160))
        S.save(f"{B}/tira_{s}.jpg", quality=85); print(f"{B}/tira_{s}.jpg")
    sys.exit()
out = B + "/comparacion.mp4"
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"1080x{H + 110}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
for s, titulo in SIT:
    for a, d in zip(por[s + "_antes"], por[s + "_despues"]):
        im = Image.new("RGB", (1080, H + 110), (14, 10, 16)); q = ImageDraw.Draw(im)
        for j, (f, txt, col) in enumerate(((a, "ANTES", (255, 80, 70)), (d, "DESPUÉS", (90, 230, 130)))):
            im.paste(Image.open(f).resize((W, H), Image.LANCZOS), (j * W, 110)); q.text((j * W + W / 2, 45), txt, font=F(56), fill=col, anchor="mm")
        q.text((540, 92), titulo, font=F(26), fill=(230, 225, 215), anchor="mm"); q.line([(540, 110), (540, H + 110)], fill=(14, 10, 16), width=6)
        p.stdin.write(im.tobytes())
p.stdin.close(); assert p.wait() == 0; print(out)

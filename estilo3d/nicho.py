#!/usr/bin/env python3
"""Tiras de un Short ajeno para mirarlo cuadro por cuadro (1 por segundo), sin bajar el video.
python3 estilo3d/nicho.py ID SEGUNDOS_TOTALES URL0 [URL1 ...]   URLs = "sheets" en orden, del nivel más grande de youtube-com videos/video_storyboard (5x5 cuadros por hoja)
-> estilo3d/build/nicho/ID_0.jpg, ID_1.jpg... (25 cuadros por hoja, con el segundo escrito). Si el nivel trae un cuadro cada 2 s: PASO=2 python3 estilo3d/nicho.py ... Material de otros canales: se estudia, no se copia."""
import sys, os, io, urllib.request
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)) + "/build/nicho"; i, us = sys.argv[1], sys.argv[3:]; P = float(os.environ.get("PASO", 1))
for n, u in enumerate(us):
    im = Image.open(io.BytesIO(urllib.request.urlopen(u, timeout=30).read())).convert("RGB"); w = im.width // 5; nf = max(1, round(im.height / (w * 16 / 9))); h = im.height // nf
    if h < 60: sys.exit("usá el nivel con los cuadros más grandes")
    filas = nf; o = Image.new("RGB", (5 * 200, filas * 360))
    for k in range(filas * 5):
        t = im.crop((k % 5 * w, k // 5 * h, k % 5 * w + w, k // 5 * h + h)).resize((200, 360), Image.LANCZOS); ImageDraw.Draw(t).text((5, 5), f"{(n * 25 + k) * P:g} s", fill=(0, 255, 160), stroke_width=2, stroke_fill=(0, 0, 0)); o.paste(t, (k % 5 * 200, k // 5 * 360))
    o.save(f"{D}/{i}_{n}.jpg", quality=85); print(f"{D}/{i}_{n}.jpg")

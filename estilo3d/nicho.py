#!/usr/bin/env python3
"""Tiras de un Short ajeno para mirarlo cuadro por cuadro (1 por segundo), sin bajar el video.
python3 estilo3d/nicho.py ID SEGUNDOS_TOTALES URL0 [URL1 ...]   URLs = "sheets" en orden, del nivel más grande de youtube-com videos/video_storyboard (5x5 cuadros por hoja)
-> estilo3d/build/nicho/ID_0.jpg, ID_1.jpg... (cada una 25 s, con el segundo escrito). Material de otros canales: se estudia, no se copia."""
import sys, os, io, urllib.request
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)) + "/build/nicho"; i, tot, us = sys.argv[1], float(sys.argv[2]), sys.argv[3:]
for n, u in enumerate(us):
    im = Image.open(io.BytesIO(urllib.request.urlopen(u, timeout=30).read())).convert("RGB"); w, h = im.width // 5, im.height // 5
    if h < 60: sys.exit("usá el nivel con los cuadros más grandes")
    filas = min(5, -(-int(min(25, tot - n * 25 + 1)) // 5)); o = Image.new("RGB", (5 * 200, filas * 360))
    for k in range(filas * 5):
        t = im.crop((k % 5 * w, k // 5 * h, k % 5 * w + w, k // 5 * h + h)).resize((200, 360), Image.LANCZOS); ImageDraw.Draw(t).text((5, 5), f"{n * 25 + k} s", fill=(0, 255, 160), stroke_width=2, stroke_fill=(0, 0, 0)); o.paste(t, (k % 5 * 200, k // 5 * 360))
    o.save(f"{D}/{i}_{n}.jpg", quality=85); print(f"{D}/{i}_{n}.jpg")

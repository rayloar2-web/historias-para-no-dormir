#!/usr/bin/env python3
"""python3 mirar.py N id,id,...  -> build/N/mirar.png con esas tomas ya compuestas"""
import sys, glob, json, runpy
from PIL import Image, ImageDraw
ids = sys.argv[2].split(","); sys.argv = ["m", sys.argv[1], "--hoja"]
g = runpy.run_path(__file__.replace("mirar.py", "montar_ep.py"))
fs = [f for f in sorted(glob.glob(g["B"] + "/uno/*.jpg")) if json.load(open(f[:-3] + "json"))["id"] in ids]
S = Image.new("RGB", (min(4, len(fs)) * 540, ((len(fs) + 3) // 4) * 960))
for i, f in enumerate(fs):
    img, m = g["componer"](f); img = img.resize((540, 960)); ImageDraw.Draw(img).text((6, 6), m["id"], fill=(0, 255, 160)); S.paste(img, ((i % 4) * 540, (i // 4) * 960))
S.save(g["B"] + "/mirar.png")

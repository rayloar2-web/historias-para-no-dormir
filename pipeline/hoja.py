"""hoja de contacto: python3 pipeline/hoja.py video.mp4 salida.png t1 t2 ... (6 por fila)"""
import subprocess, sys, io
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
v, o, ts = sys.argv[1], sys.argv[2], sys.argv[3:]
def g(t): return Image.open(io.BytesIO(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(float(t)), "-i", v, "-frames:v", "1", "-vf", "scale=270:480", "-f", "image2pipe", "-c:v", "png", "-"], capture_output=True, check=True).stdout))
c = Image.new("RGB", (6 * 270, -(-len(ts) // 6) * 480))
with ThreadPoolExecutor(4) as p:
    for i, im in enumerate(p.map(g, ts)): c.paste(im, (i % 6 * 270, i // 6 * 480))
c.save(o)

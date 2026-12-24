# arma build/caras/{pulga,mama}.jpg con los cuadros de `node render.cjs ep _caras --uno`
import glob, json, os
from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('build/caras', exist_ok=True)
F = [(f, json.load(open(f[:-3] + 'json'))['id']) for f in sorted(glob.glob('build/_caras/uno/*.jpg'))]
for quien in ('pulga', 'mama'):
    L = [(f, i) for f, i in F if i.startswith(quien)]; W, H, C = 360, 380, 5
    hoja = Image.new('RGB', (W * C, H * ((len(L) + C - 1) // C)), 'black')
    for k, (f, i) in enumerate(L):
        im = Image.open(f).crop((220, 540, 860, 1215)).resize((360, 380))
        ImageDraw.Draw(im).text((8, 8), i[len(quien) + 1:], fill='white'); hoja.paste(im, (W * (k % C), H * (k // C)))
    hoja.save(f'build/caras/{quien}.jpg', quality=90)

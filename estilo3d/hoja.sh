#!/bin/sh
# hoja de 6 cuadros por escena -> build/hoja.png
cd "$(dirname "$0")"; rm -rf build/hoja; for e in 1 2 3; do node render.cjs foto $e 0.04,0.22,0.42,0.6,0.8,0.97 build/hoja >/dev/null 2>&1; done
python3 - <<'P'
import json
from PIL import Image
from montar import subtitulo, T
S=Image.new('RGB',(6*360,3*640))
for e in range(3):
    for i,u in enumerate("0.04 0.22 0.42 0.6 0.8 0.97".split()): S.paste(subtitulo(Image.open(f'build/hoja/e{e+1}_{u}.jpg').resize((1080,1920)), sum(T['dur'][:e])+float(u)*T['dur'][e]).resize((360,640)),(i*360,e*640))
S.save('build/hoja.png')
P

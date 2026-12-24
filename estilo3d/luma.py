import json,glob,sys,numpy as np
from PIL import Image
for f in sorted(glob.glob(f'build/{sys.argv[1]}/uno/*.jpg')):
    a=np.asarray(Image.open(f).convert('L'),float); print(json.load(open(f[:-3]+'json'))['id'],int(a.mean()),end=' | ')

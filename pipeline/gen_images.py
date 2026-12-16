#!/usr/bin/env python3
"""Genera ilustraciones con Gemini (imagen) para un episodio: python3 pipeline/gen_images.py shots.json outdir
shots.json = {"style": "...", "shots": {"name": "prompt", ...}}. Salta las ya generadas. GEMINI_API_KEY desde .env."""
import os, sys, json, time, io
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO, '.cache', 'pylib'))
for l in open(os.path.join(REPO, '.env')):
    if '=' in l and not l.startswith('#'):
        k, v = l.strip().split('=', 1); os.environ.setdefault(k, v.strip().strip('"\''))
from google import genai
from google.genai import types
from PIL import Image
MODEL = os.environ.get('GEMINI_IMAGE_MODEL', 'gemini-3.1-flash-image')
c = genai.Client(api_key=os.environ['GEMINI_API_KEY'])
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
for name, prompt in spec['shots'].items():
    p = os.path.join(out, name + '.png')
    if os.path.exists(p): continue
    for t in range(5):
        try:
            r = c.models.generate_content(model=MODEL, contents=spec['style'] + ' ' + prompt,
                config=types.GenerateContentConfig(response_modalities=['IMAGE'], image_config=types.ImageConfig(aspect_ratio='9:16')))
            for part in r.candidates[0].content.parts:
                if getattr(part, 'inline_data', None) and part.inline_data.data:
                    im = Image.open(io.BytesIO(part.inline_data.data)).convert('RGB'); im.save(p); print('ok', name, im.size); break
            else: raise RuntimeError('sin imagen')
            break
        except Exception as e:
            print('retry', name, str(e)[:100]); time.sleep(15)

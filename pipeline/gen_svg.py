#!/usr/bin/env python3
"""Ilustraciones de terror escritas como SVG por Gemini (texto) y rasterizadas: python3 pipeline/gen_svg.py shots.json outdir
shots.json = {"style": "...", "shots": {"name": "descripcion"}}. Salta las ya hechas. GEMINI_API_KEY desde .env."""
import os, sys, json, re, time
from concurrent.futures import ThreadPoolExecutor
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO, '.cache', 'pylib'))
for l in open(os.path.join(REPO, '.env')):
    if '=' in l and not l.startswith('#'):
        k, v = l.strip().split('=', 1); os.environ.setdefault(k, v.strip().strip('"\''))
from google import genai
from google.genai import types
import cairosvg
MODEL = os.environ.get('GEMINI_SVG_MODEL', 'gemini-3.8-flash')
c = genai.Client(api_key=os.environ['GEMINI_API_KEY'])
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
if 'items' in spec:   # modo catalogo: bases segun tipo, PNJ vestidos sobre el maniqui man.svg
    MAN = open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'man.svg')).read()
    STYLE = ("Cartoon plano nitido de terror comico: contorno #10131f de 8 px, colores planos SIN sombras ni brillos, ojos grandes expresivos, formas grandes legibles en celular. Fondos apagados azul/violeta con saturacion baja; rojo #d8324a solo para peligro, dorado #ffc94a solo para luces. Piel SOLO #f0c39a, #d99a6c o #a86b45. ")
    shots = {}
    for k, d in spec['items'].items():
        if k.startswith('F_'):
            shots[k] = ("Escribe un SVG valido viewBox 0 0 720 1280, solo SVG sin markdown, IDs unicos. FONDO A SANGRE: primer elemento <rect width=720 height=1280>; horizonte en y=576; piso hasta abajo; centro 60% libre; 3 planos de profundidad; luz unica arriba a la izquierda; sin personas, sin caras ni ojos en objetos. Lugar: " + d)
        elif k in spec.get('pnj', []):
            shots[k] = ("Escribe un SVG valido viewBox 0 0 720 1280, solo SVG sin markdown, fondo transparente. Viste este maniqui conservando los ids brazo_atras, piernas, pies, torso, brazo_adelante, cuello, cabeza, ojos, nariz_boca y las proporciones; agrega <g id=\"pelo\"> y <g id=\"accesorio\">. Piel #f0c39a. Colores planos, SIN sombras ni brillos. Personaje de cuerpo entero: " + d + ". Maniqui:\n" + MAN)
        else:
            shots[k] = ("Escribe un SVG valido viewBox 0 0 720 1280, solo SVG sin markdown, fondo totalmente transparente (sin rect de fondo). SOLO el objeto o criatura, centrado, ocupando 80% del alto, sin cara ni ojos salvo que se pida, sin sombra en el piso: " + d)
    spec = {'style': STYLE, 'shots': shots, 'base': ' '}
BASE = ("Escribe un SVG (viewBox 0 0 720 1280, vertical) de una ilustracion de terror cinematografica de calidad profesional. Objetos y personajes deben ser FACILMENTE RECONOCIBLES con anatomia y formas realistas (cara con ojos, nariz, boca, pelo; manos con dedos; muebles con perspectiva), nada de formas abstractas ni bloques. "
        "Fondo completo con detalle (azulejos, sombras, pared, piso), profundidad en 3 capas, iluminacion dramatica con degradados radiales y feGaussianBlur, niebla. Un unico foco claro. "
        "Sin texto salvo el que se pida. Solo un SVG valido, sin markdown. IDs unicos. Escena: ")
def one(item):
    name, desc = item
    BASE_ = spec.get('base') or BASE
    layer = name.startswith('L_')
    cmin = 0.015 if 'items' in globals().get('_x', {}) else 0.05
    p = os.path.join(out, name + '.png')
    if os.path.exists(p): return name, 'skip'
    for t in range(8):
        try:
            r = c.models.generate_content(model=MODEL, contents=BASE_ + spec.get('style', '') + ' ' + desc, config=types.GenerateContentConfig(temperature=0.7))
            s = re.sub(r'^```\w*\n|```\s*$', '', r.text.strip()); s = s[s.find('<svg'):]
            open(os.path.join(out, name + '.svg'), 'w').write(s)
            cairosvg.svg2png(bytestring=s.encode(), write_to=p, output_width=1080, output_height=1920)
            from PIL import Image, ImageStat
            if layer:   # recorte con alfa: la cobertura debe ser razonable
                al = Image.open(p).convert('RGBA').getchannel('A'); cov = sum(al.resize((90, 160)).getdata()) / 255.0 / (90 * 160)
                if not (0.012 < cov < 0.9): os.remove(p); raise RuntimeError('cobertura alfa %.2f' % cov)
                return name, 'ok'
            st = ImageStat.Stat(Image.open(p).convert('L').resize((180, 320))); mean, sd = st.mean[0], st.stddev[0]
            if sd < 7 or (mean > 200 and sd < 40) or mean < 4:   # imagen vacia / blanca / negra: descartar y reintentar
                os.remove(p); raise RuntimeError('imagen mala mean=%d sd=%d' % (mean, sd))
            return name, 'ok'
        except Exception as e:
            err = str(e)[:90]; time.sleep(45 if "429" in err or "503" in err else 10)
    return name, 'FAIL ' + err
with ThreadPoolExecutor(int(os.environ.get("GEN_WORKERS","1"))) as ex:
    for n, st in ex.map(one, spec['shots'].items()): print(n, st, flush=True)

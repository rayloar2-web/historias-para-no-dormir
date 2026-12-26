#!/usr/bin/env python3
"""Revision automatica con Gemini: sube el .mp4 (con audio) y devuelve un reporte JSON de fallos.
Uso: python3 pipeline/gemini_review.py videos/NNN.mp4 [--story pipeline/stories/NNN.json]
Lee GEMINI_API_KEY del .env (raiz del repo, ignorado por git). Salida: <video>.review.json
Exit code 0 = sin fallos graves; 2 = hay fallos graves (corregir y re-renderizar)."""
import os, sys, json, time
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO, '.cache', 'pylib'))
def _env():
    p = os.path.join(REPO, '.env')
    if os.path.exists(p):
        for l in open(p):
            if '=' in l and not l.lstrip().startswith('#'):
                k, v = l.strip().split('=', 1); os.environ.setdefault(k, v.strip().strip('"\''))
_env()
from google import genai
from google.genai import types
MODEL = os.environ.get('GEMINI_MODEL', 'gemini-3.5-flash')
PROMPT = """Eres un editor tecnico de YouTube Shorts de terror (9:16). Revisa este video CON su audio y devuelve SOLO JSON:
{"score": 0-10, "ok": bool, "issues": [{"t": "mm:ss", "type": "sync|corte_muerto|texto_ilegible|animacion_robotica|escena_estatica|audio|ritmo|otro", "severity": "alta|media|baja", "detail": "...", "fix": "accion concreta para el pipeline"}], "summary": "2 lineas"}
Criterios: subtitulos sincronizados con la voz y legibles (contraste, tamano, zona segura inferior); sin cortes muertos (>0.5 s sin cambio ni movimiento); ningun plano totalmente estatico; movimientos con easing natural (no lineales/roboticos); la imagen coincide con lo narrado; gancho claro en los primeros 2 s; ritmo adecuado para Shorts; volumen de ruido de fondo que no tape la voz.
Se estricto: 9-10 solo si esta listo para publicar sin cambios. Si score<9 lista TODO lo que falta para llegar a 10 con timestamps y arreglos concretos (animacion de camara, escena, texto, audio, ritmo).
Marca severity "alta" solo para fallos que arruinan la retencion."""
def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    path = sys.argv[1]; key = os.environ.get('GEMINI_API_KEY')
    if not key: sys.exit('Falta GEMINI_API_KEY en .env')
    story = ''
    if '--story' in sys.argv:
        j = json.load(open(sys.argv[sys.argv.index('--story') + 1]))
        story = '\nGuion (linea -> escena):\n' + '\n'.join('%d. [%s] %s' % (i, s, l) for i, (l, s) in enumerate(zip(j['lines'], j.get('scenes') or ['3D'] * len(j['lines']))))
    c = genai.Client(api_key=key)
    f = c.files.upload(file=path)
    while getattr(f.state, 'name', str(f.state)) == 'PROCESSING':
        time.sleep(3); f = c.files.get(name=f.name)
    r = c.models.generate_content(model=MODEL, contents=[f, PROMPT + story],
        config=types.GenerateContentConfig(response_mime_type='application/json', temperature=0.2))
    try: rep = json.loads(r.text); rep = rep[0] if isinstance(rep, list) and rep else rep
    except Exception: rep = {'raw': r.text, 'ok': False, 'issues': []}
    out = os.path.splitext(path)[0] + '.review.json'
    json.dump(rep, open(out, 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(rep, ensure_ascii=False, indent=1))
    try: c.files.delete(name=f.name)
    except Exception: pass
    sys.exit(2 if any(i.get('severity') == 'alta' for i in rep.get('issues', [])) else 0)
if __name__ == '__main__': main()

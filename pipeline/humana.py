"""Elige a ciegas la toma de voz más humana (Gemini, orden barajado, 8 rondas).
python3 pipeline/humana.py l7_a.mp3 l7_b.mp3 ...   mismo texto, 2 a 5 tomas. Diferencia menor a 1 punto = empate: decide el oído del usuario o la que mejor sirva a la escena."""
import sys,os,json,random,collections
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,R+'/.cache/pylib')
for l in open(R+'/.env'):
    if '=' in l: k,v=l.strip().split('=',1); os.environ.setdefault(k,v.strip('"\''))
from google import genai; from google.genai import types
from concurrent.futures import ThreadPoolExecutor
c=genai.Client(api_key=os.environ['GEMINI_API_KEY'],http_options=types.HttpOptions(timeout=50000)); F=sys.argv[1:]
P='Vas a oír varias tomas numeradas de la misma frase para un cuento. Puntuá cada una de 0 a 10 en "humana" (10 = actor grabado en estudio, 0 = robot): fijate en entonación, respiración, ritmo y artefactos metálicos. Usá notas distintas. Solo JSON: [{"toma":1,"humana":0,"defecto":"corto"}]'
def r(k):
    o=F[:]; random.Random(k).shuffle(o); parts=[]
    for i,f in enumerate(o): parts+=[f'TOMA {i+1}',types.Part.from_bytes(data=open(f,'rb').read(),mime_type='audio/wav' if f.endswith('wav') else 'audio/mp3')]
    for m in 2*(['gemini-3.5-flash','gemini-3.5-flash-lite'] if k%2 else ['gemini-3.8-flash','gemini-3.1-flash-lite']):
        try: return m,[(o[x['toma']-1],x['humana'],x['defecto']) for x in json.loads(c.models.generate_content(model=m,contents=parts+[P],config=types.GenerateContentConfig(response_mime_type='application/json',temperature=.3)).text)]
        except Exception as e: pass
    return None,[]
N=collections.defaultdict(list);D=collections.defaultdict(list)
with ThreadPoolExecutor(4) as ex:
    for m,x in ex.map(r,range(8)):
        print(m,end=' ')
        for f,n,d in x: N[f].append(n);D[f].append(d)
print()
for f in sorted(N,key=lambda q:-sum(N[q])/len(N[q])): print(os.path.basename(f),round(sum(N[f])/len(N[f]),2),N[f],'|',' / '.join(D[f][:3]))

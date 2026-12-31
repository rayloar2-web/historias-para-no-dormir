#!/usr/bin/env python3
"""Voz local gratis (CosyVoice3, Apache-2.0). Uso: python3 pipeline/gen_voice_cosy.py pipeline/stories/NNN_x.json
Genera pipeline/voice/NNN/l{i}.mp3 (usar engine vidiq + voice_dir). Requiere /home/user/voicestudio (ver VOICESTUDIO.md).
  --lineas 3,12 : rehace solo esas. --variante b : escribe l{i}_b.mp3 sin tocar la elegida.
  Dirección por línea en la historia: "voz": {"12": {"dir": "indicación de actuación", "texto": "como se pronuncia", "seed": 7, "speed": 0.95}}
  VOZ HUMANA (31/12/2026): "parrafos": [[0,1],[2,3],[4,6]] en la historia = esas líneas se graban de corrido (la entonación sigue de una frase a la otra) y después se cortan
  en las pausas. "voz_speed": 1.15 (velocidad del motor; con esto va "voice_tempo": 1.0 y "audio": "humana"), "seed_parrafo": {"4": 21}. --parrafos 4 : rehace el que empieza en la 4.
  Párrafos de 2 o 3 líneas y hasta 230 letras. Las frases de una palabra ("Dos. Tres.") lo hacen inventar: en "voz" -> "texto" unilas con comas. Cada línea se transcribe y, si no coincide, prueba hasta 3 semillas."""
import json,subprocess,sys,os,re,shutil
V='/home/user/voicestudio'; M=V+'/models'
s=json.load(open(sys.argv[1])); d=s['voice_dir']; os.makedirs(d,exist_ok=True)
ref='pipeline/voice/ref/ref.wav'; rt=open('pipeline/voice/ref/ref.txt').read().strip()
def num(t):  # horas tipo 3:10 -> "las 3 y 10"
    return re.sub(r'(\d{1,2}):(\d{2})',lambda m:f"las {m[1]} y {m[2]}",t)
A=sys.argv; val=lambda k: A[A.index(k)+1] if k in A else None
sel=[int(x) for x in val('--lineas').split(',')] if val('--lineas') else None; var='_'+val('--variante') if val('--variante') else ''
def cli(t,w,ex): subprocess.run([V+'/cosyvoice.cpp/build/bin/cosyvoice-cli','--cpu','--model',M+'/CosyVoice3-2512_Q8_0.gguf','--speech-tokenizer',M+'/frontend-onnx/speech_tokenizer_v3.int8.onnx','--campplus',M+'/frontend-onnx/campplus.int8.onnx','--prompt-audio',ref,'--prompt-text',rt,'--text',t,'--output',w]+ex,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def cortar(w,txt):  # corta la toma larga en la pausa que mejor coincide con el final de cada línea
    import numpy as np
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',w,'-ac','1','-ar','24000','-f','f32le','-'],capture_output=True,check=True).stdout,'<f4'); h=480
    q=np.array([np.sqrt(np.mean(x[k:k+h]**2)) for k in range(0,len(x)-h,h)])<.006; on=np.flatnonzero(~q); a,b=on[0],on[-1]+1; sil=[]; k=a
    while k<b:
        if q[k]:
            j=k
            while q[j]: j+=1
            if (j-k)*.02>=.16: sil.append(((k+j)/2*.02,(j-k)*.02))
            k=j
        else: k+=1
    L=np.cumsum([len(t) for t in txt]); cor=[a*.02-.04]; pau=[]; hab=np.cumsum(~q[:b])*.02   # tiempo hablado, sin contar silencios
    for c in L[:-1]:
        e=hab[-1]*c/L[-1]; op=[z for z in sil if z[0]>cor[-1]+.4]
        if not op: sys.exit('no encuentro la pausa entre líneas: otra seed_parrafo')
        hz=lambda z:hab[int(z[0]/.02)]-e; z=max(op,key=lambda z:min(z[1],.8)-abs(hz(z))); cor.append(z[0]); pau.append((round(hz(z),2),round(z[1],2)))
    cor.append(b*.02+.06); return [x[max(0,int(p*24000)):int(f*24000)] for p,f in zip(cor,cor[1:])],pau
def oido(f):   # lo que se entiende (Gemini); None si no hay cupo
    global _g
    try:
        if '_g' not in globals():
            sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import gemini_review as g; _g=(g,g.genai.Client(api_key=os.environ['GEMINI_API_KEY']))
        g,c=_g
    except Exception: return None
    for m in ('gemini-3.5-flash-lite','gemini-3.1-flash-lite'):
        try: return c.models.generate_content(model=m,contents=[g.types.Part.from_bytes(data=open(f,'rb').read(),mime_type='audio/mp3'),'Transcribí literal este audio en español. Solo el texto.']).text
        except Exception: pass
def igual(a,b):
    import difflib,unicodedata
    N={'1':'uno','2':'dos','3':'tres','4':'cuatro','5':'cinco'}; n=lambda z:[N.get(w,w) for w in re.sub(r'[^a-z0-9 ]',' ',unicodedata.normalize('NFD',z.lower()).encode('ascii','ignore').decode()).split()]
    return difflib.SequenceMatcher(None,n(a),n(b)).ratio()
solo_p=[int(x) for x in val('--parrafos').split(',')] if val('--parrafos') else None
for a,b in (s.get('parrafos',[]) if sel is None else []):
    fs=[f'{d}/l{i}{var}.mp3' for i in range(a,b+1)]
    if solo_p is not None and a not in solo_p: continue
    if solo_p is None and all(os.path.exists(f) and os.path.getsize(f)>2000 for f in fs) and '--force' not in A: continue
    tx=[num(s.get('voz',{}).get(str(i),{}).get('texto',s['lines'][i])) for i in range(a,b+1)]; w=f'/tmp/cp_{os.getpid()}.wav'
    s0=s.get('seed_parrafo',{}).get(str(a),7+a); mejor=(-1,)
    for sd in (s0,s0+14,s0+28):   # la voz a veces repite o inventa una frase: se escucha y se rehace sola
        cli(' '.join(tx),w,['--seed',str(sd),'--speed',str(s.get('voz_speed',1.15))]+(['--threads',os.environ['CV_THREADS']] if os.environ.get('CV_THREADS') else []))
        try: P,pau=cortar(w,tx)
        except SystemExit as e: print('párrafo',a,b,'semilla',sd,e,flush=True); continue
        tmp=[f'/tmp/cp_{os.getpid()}_{k}.mp3' for k in range(len(P))]
        for f,x in zip(tmp,P): subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar','24000','-ac','1','-i','-',f],input=x.astype('<f4').tobytes(),check=True)
        o=[oido(f) for f in tmp]; n=min((igual(q,t) if q is not None else .5) for q,t in zip(o,tx))
        if n>mejor[0]:
            mejor=(n,sd)
            for f,q in zip(fs,tmp): shutil.copy(q,f)
        for f in tmp: os.remove(f)
        print('párrafo',a,b,'semilla',sd,'peor línea entendida %.2f'%n,'SIN CONTROL (sin cupo de Gemini)' if None in o else '',flush=True)
        if n>=.95 or None in o: break
    if mejor[0]<.95: print('OJO párrafo',a,b,'para mirar: mejor semilla',mejor,flush=True)
    if os.path.exists(w): os.remove(w)
if solo_p is not None: sys.exit()
if s.get('parrafos') and '--force' in A: A.remove('--force')   # lo ya grabado de corrido no se pisa línea por línea
for i,t in enumerate(s['lines']):
    if sel is not None and i not in sel: continue
    out=f'{d}/l{i}{var}.mp3'; o=s.get('voz',{}).get(str(i),{}); t=o.get('texto',t); w=f'/tmp/cv_{os.getpid()}.wav'
    ex=[]
    if o.get('dir'): ex+=['--mode','instruct','--instruction',o['dir']]
    if 'seed' in o: ex+=['--seed',str(o['seed'])]
    if 'speed' in o: ex+=['--speed',str(o['speed'])]
    if os.environ.get('CV_THREADS'): ex+=['--threads',os.environ['CV_THREADS']]
    if os.path.exists(out) and os.path.getsize(out)>2000 and '--force' not in A and sel is None: continue
    subprocess.run([V+'/cosyvoice.cpp/build/bin/cosyvoice-cli','--cpu','--model',M+'/CosyVoice3-2512_Q8_0.gguf','--speech-tokenizer',M+'/frontend-onnx/speech_tokenizer_v3.int8.onnx','--campplus',M+'/frontend-onnx/campplus.int8.onnx','--prompt-audio',ref,'--prompt-text',rt,'--text',num(t),'--output',w]+ex,check=True,capture_output=True)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',w,out],check=True); print(i,flush=True)

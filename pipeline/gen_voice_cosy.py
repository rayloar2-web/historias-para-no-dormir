#!/usr/bin/env python3
"""Voz local gratis (CosyVoice3, Apache-2.0). Uso: python3 pipeline/gen_voice_cosy.py pipeline/stories/NNN_x.json
Genera pipeline/voice/NNN/l{i}.mp3 (usar engine vidiq + voice_dir). Requiere /home/user/voicestudio (ver VOICESTUDIO.md).
  --lineas 3,12 : rehace solo esas. --variante b : escribe l{i}_b.mp3 sin tocar la elegida.
  Dirección por línea en la historia: "voz": {"12": {"dir": "indicación de actuación", "texto": "como se pronuncia", "seed": 7, "speed": 0.95}}"""
import json,subprocess,sys,os,re
V='/home/user/voicestudio'; M=V+'/models'
s=json.load(open(sys.argv[1])); d=s['voice_dir']; os.makedirs(d,exist_ok=True)
ref='pipeline/voice/ref/ref.wav'; rt=open('pipeline/voice/ref/ref.txt').read().strip()
def num(t):  # horas tipo 3:10 -> "las 3 y 10"
    return re.sub(r'(\d{1,2}):(\d{2})',lambda m:f"las {m[1]} y {m[2]}",t)
A=sys.argv; val=lambda k: A[A.index(k)+1] if k in A else None
sel=[int(x) for x in val('--lineas').split(',')] if val('--lineas') else None; var='_'+val('--variante') if val('--variante') else ''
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

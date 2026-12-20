#!/usr/bin/env python3
"""Voz local gratis (CosyVoice3, Apache-2.0). Uso: python3 pipeline/gen_voice_cosy.py pipeline/stories/NNN_x.json
Genera pipeline/voice/NNN/l{i}.mp3 (usar engine vidiq + voice_dir). Requiere /home/user/voicestudio (ver VOICESTUDIO.md)."""
import json,subprocess,sys,os,re
V='/home/user/voicestudio'; M=V+'/models'
s=json.load(open(sys.argv[1])); d=s['voice_dir']; os.makedirs(d,exist_ok=True)
ref='pipeline/voice/ref/ref.wav'; rt=open('pipeline/voice/ref/ref.txt').read().strip()
def num(t):  # horas tipo 3:10 -> "las 3 y 10"
    return re.sub(r'(\d{1,2}):(\d{2})',lambda m:f"las {m[1]} y {m[2]}",t)
for i,t in enumerate(s['lines']):
    out=f'{d}/l{i}.mp3'
    if os.path.exists(out) and os.path.getsize(out)>2000 and '--force' not in sys.argv: continue
    subprocess.run([V+'/cosyvoice.cpp/build/bin/cosyvoice-cli','--cpu','--model',M+'/CosyVoice3-2512_Q8_0.gguf','--speech-tokenizer',M+'/frontend-onnx/speech_tokenizer_v3.int8.onnx','--campplus',M+'/frontend-onnx/campplus.int8.onnx','--prompt-audio',ref,'--prompt-text',rt,'--text',num(t),'--output','/tmp/cv.wav'],check=True,capture_output=True)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/cv.wav',out],check=True); print(i,flush=True)

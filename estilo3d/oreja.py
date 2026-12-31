#!/usr/bin/env python3
"""Radiografía del sonido de un Short (nuestro o ajeno): qué se dice y cuándo, silencios, volumen, tono y qué suena.
python3 estilo3d/oreja.py ARCHIVO.mp3|mp4 [salida.txt] [idioma=es]   Todo local, sin consultar a nadie.
Límites: tono = altura de la voz medida (Hz), no emoción; "suena" es una estimación automática; el habla puede tener palabras mal oídas."""
import os, sys, subprocess
import numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.environ["HF_HUB_DISABLE_XET"] = "1"; sys.path[:0] = [R + "/pipeline"]; S = 16000
f = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else None; idi = sys.argv[3] if len(sys.argv) > 3 else "es"
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ar", str(S), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
def db(a): return 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-6) if len(a) else -120.
def tono(a):   # autocorrelación, mediana de las ventanas con voz
    v = []
    for i in range(0, len(a) - 1024, 512):
        w = a[i:i + 1024] - a[i:i + 1024].mean()
        if db(w) < -40: continue
        c = np.correlate(w, w, "full")[1023:]; k = 40 + int(np.argmax(c[40:230]))
        if c[k] > .5 * c[0]: v.append(S / k)
    return int(np.median(v)) if len(v) > 2 else 0
import json   # el habla va en proceso aparte: sus librerías no se mezclan con las del oído
H = """import sys,json,numpy as np
sys.path.insert(0,sys.argv[1]+"/.cache/whisperlib")
from faster_whisper import WhisperModel
x=np.frombuffer(sys.stdin.buffer.read(),np.float32);m=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4,download_root=sys.argv[1]+"/.cache/whisper")
print(json.dumps([[w.start,w.end,w.word.strip()] for s in m.transcribe(x,language=sys.argv[2],beam_size=5,word_timestamps=True,condition_on_previous_text=False)[0] for w in s.words]))"""
r = subprocess.run([sys.executable, "-c", H, R, idi], input=x.tobytes(), capture_output=True); 
if r.returncode: sys.exit(r.stderr.decode()[-400:])
P = json.loads(r.stdout.decode().strip().splitlines()[-1]); dur = len(x) / S; L = [f"{os.path.basename(f)} · {dur:.1f} s · {len(P)} palabras · volumen medio {db(x):.0f} dB"]
fr = []   # frases: se cortan con pausa > 0,3 s o con punto
for a, b, w in P:
    if fr and a - fr[-1][1] < .3 and fr[-1][2][-1] not in ".?!…": fr[-1][1] = b; fr[-1][2] += " " + w
    else: fr.append([a, b, w])
if P: L.append(f"primera palabra a los {P[0][0]:.1f} s · habla {sum(b - a for a, b, _ in P) / dur * 100:.0f} % del video · {len(P) / max(.1, sum(b - a for a, b, _ in fr)):.1f} palabras por segundo hablado")
for t in (3, 5, 10): L.append(f"0-{t} s: {sum(a < t for a, _, _ in P)} palabras")
L.append("\nFRASES (inicio-fin | pausa antes | volumen | tono | texto)"); ant = 0
for a, b, w in fr: s = x[int(a * S):int(b * S)]; L.append(f"{a:5.1f}-{b:5.1f} | {max(0, a - ant):.1f} | {db(s):.0f} dB | {tono(s) or '-'} Hz | {w}"); ant = b
L.append("\nSILENCIO REAL (menos de -45 dB, 0,2 s o más): " + (lambda q: ", ".join(q) or "ninguno")((lambda g: [f"{a:.1f}-{b:.1f}" for a, b in g if b - a >= .2])((lambda e: [(i[0] * .05, (i[-1] + 1) * .05) for i in np.split(e, np.where(np.diff(e) > 1)[0] + 1) if len(i)])(np.array([i for i in range(int(dur / .05)) if db(x[int(i * .05 * S):int((i + 1) * .05 * S)]) < -45], int)))))
v = [db(x[int(t * S / 2):int((t + 1) * S / 2)]) for t in range(int(dur * 2))]; L.append("GOLPES DE VOLUMEN (sube 9 dB o más en medio segundo): " + (", ".join(f"{t / 2:.1f}" for t in range(1, len(v)) if v[t] - v[t - 1] >= 9 and v[t] > -30) or "ninguno"))
try:
    import reconoce, tempfile, wave; L.append("\nQUÉ SUENA (cada 2 s hasta el 12, después cada 5)"); t = 0
    while t < dur - .5:
        p = 2 if t < 12 else 5; y = x[int(t * S):int((t + p) * S)]
        with tempfile.NamedTemporaryFile(suffix=".wav") as T:
            with wave.open(T.name, "wb") as W: W.setnchannels(1); W.setsampwidth(2); W.setframerate(S); W.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
            L.append(f"{t:3d} s: " + ", ".join(f"{a} {b}" for a, b in reconoce.reconocer(T.name, 4) if b >= .05))
        t += p
except Exception as e: L.append(f"(sin reconocer sonidos: {e})")
T = "\n".join(L); open(out, "w").write(T + "\n") if out else print(T); print(L[0], "->", out) if out else None

#!/usr/bin/env python3
"""python3 estilo3d/voces.py N [k,k]   voz propia para cada diálogo de la historia ("dialogos") -> VOICE_DIR/d{k}.wav
Regla del usuario (31/12/2026): mujeres con voz femenina, hombres con voz masculina, monstruos con susurros que incomoden.
dialogos: [{"line": 7, "de": 11, "a": 14, "quien": "otra", "texto": "...", "dir": "...", "seed": 7}]. Los pone make_video.py en el hueco del narrador (no cambia tiempos).
Referencias sintéticas (Kokoro, licencia libre): no se clona a ninguna persona real."""
import json, os, sys, glob, subprocess, wave, tempfile
import numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R); V = "/home/user/voicestudio"; M = V + "/models"; SR = 24000
TXT = "Anoche, a las tres y diez, la app me avisó movimiento. Abrí la imagen en el celular."
BASE = {"nena": "nena", "mama": "mama", "hombre": "hombre", "otra": "nena", "monstruo": "hombre"}   # de qué referencia parte cada uno

def leer(f):
    with wave.open(f) as w: return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float) / 32768
def guardar(f, x):
    with wave.open(f, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
def ff(x, filtro):
    a, b = tempfile.mktemp(".wav"), tempfile.mktemp(".wav"); guardar(a, x)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", a, "-af", filtro, "-ar", str(SR), "-ac", "1", b], check=True); y = leer(b); os.remove(a); os.remove(b); return y
def recortar(x):
    h = 240; r = np.array([np.sqrt(np.mean(x[k:k + h] ** 2)) for k in range(0, len(x) - h, h)]); on = np.flatnonzero(r > max(r) * 0.03); return x[max(0, on[0] - 2) * h:(on[-1] + 4) * h]
def referencias():
    faltan = [n for n in ("mama", "nena", "hombre") if not os.path.exists(f"pipeline/voice/ref/{n}.wav")]
    if not faltan: return
    sys.path.insert(0, ".cache/pylib"); from kokoro_onnx import Kokoro
    k = Kokoro(".cache/kokoro/k.onnx", ".cache/kokoro/v.bin")
    for n in faltan:
        x = k.create(TXT, voice="em_santa" if n == "hombre" else "ef_dora", speed=0.95, lang="es-419")[0]
        guardar(f"pipeline/voice/ref/{n}.wav", ff(x, "asetrate=29800,aresample=24000,atempo=0.87") if n == "nena" else x)   # nena: tono y timbre más agudos
def susurro(x, orden=26):
    """La misma boca sin cuerdas vocales: LPC por cuadros y ruido en lugar de la voz."""
    N, H = 720, 180; w = np.hanning(N); y = np.zeros(len(x) + N); az = np.random.default_rng(3); pre = np.append(x[0], x[1:] - 0.94 * x[:-1])
    for p in range(0, len(x) - N, H):
        s = pre[p:p + N] * w; r = np.correlate(s, s, "full")[N - 1:N + orden]
        if r[0] < 1e-6: continue
        r[0] *= 1.0005; a = np.linalg.solve(np.array([[r[abs(i - j)] for j in range(orden)] for i in range(orden)]), r[1:orden + 1]); g = np.sqrt(max(r[0] - a @ r[1:orden + 1], 0) / N)
        esp = np.fft.rfft(az.standard_normal(N)) / np.fft.rfft(np.append(1, -a), N); y[p:p + N] += np.fft.irfft(esp, N) * g * w
    return y[:len(x)]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 0.02 * np.max(np.abs(x))] ** 2)) + 1e-9
def efecto(quien, x):
    if quien not in ("otra", "monstruo"): return x
    grave = 0.80 if quien == "monstruo" else 0.72; s = susurro(x); s = s / rms(s); L = len(x)
    baja = ff(x, f"asetrate={int(SR * grave)},aresample=24000,atempo={1 / grave:.4f}"); baja = np.pad(baja, (0, max(0, L - len(baja))))[:L]; baja /= rms(baja)
    x = x / rms(x); mezcla = 1.0 * s + (0.55 * x if quien == "otra" else 0.12 * x) + (0.42 if quien == "otra" else 0.6) * baja     # susurro adelante, la voz copiada y otra más grave debajo
    eco = np.zeros(L); d = int(0.031 * SR); eco[:-d] = s[d:]; mezcla += 0.28 * eco                                                   # el susurro llega un instante ANTES que la voz
    return ff(mezcla / np.max(np.abs(mezcla)) * 0.8, "highpass=f=110,acompressor=threshold=0.1:ratio=3")

# --- voz actuada (usuario 31/12/2026: "voz más humana a los personajes"): "voz_personajes": "actuada" en la historia ---
ACTOR = {   # voz de catálogo de Gemini TTS (gratis, no imita a nadie real) + cómo es el personaje
 "nena": ("Leda", "Actuá como una nena argentina de 8 años, voz aguda y real, {}"), "mama": ("Sulafat", "Actuá como una mamá argentina de 35 años, voz femenina cálida, {}"),
 "abuela": ("Gacrux", "Actuá como una abuela argentina de campo de 75 años, voz femenina gastada, {}"), "hombre": ("Algenib", "Actuá como un hombre argentino de campo de 50 años, voz masculina grave y áspera, {}"),
 "otra": ("Leda", "Susurrá pegada al micrófono, con voz de nena dulce pero vacía, sin emoción humana, inquietante, como algo que imita a una nena, {}"),
 "monstruo": ("Algenib", "Susurrá pegado al micrófono, voz de criatura vieja, grave y rasposa, muy lenta, con aire, amenazante, {}")}
LUGAR = {"vidrio": "lowpass=f=2600,equalizer=f=900:t=q:w=1:g=3", "lejos": "highpass=f=250,lowpass=f=3200,aecho=0.8:0.5:55|110:0.25|0.12", "cuarto": "aecho=0.9:0.6:17|29:0.16|0.09"}
def _clave():
    for l in open(".env"):
        if "=" in l: k, v = l.strip().split("=", 1); os.environ.setdefault(k, v.strip("\"'"))
def actuar(d, salida):
    """Graba el diálogo actuado. Prueba 2 modelos y comprueba lo que se entiende: a veces leen la indicación en voz alta."""
    import base64, urllib.request, urllib.error, difflib, re, unicodedata, time
    _clave(); voz, base = ACTOR[d["quien"]]; dire = base.format(d.get("actua", "hablando natural")) + ". Español rioplatense. Decí solo esto:"; U = "https://generativelanguage.googleapis.com/v1beta/models/"
    def pide(m, c, t=60): return json.load(urllib.request.urlopen(urllib.request.Request(U + m + ":generateContent", json.dumps(c).encode(), {"x-goog-api-key": os.environ["GEMINI_API_KEY"], "Content-Type": "application/json"}), timeout=t))["candidates"][0]["content"]["parts"][0]
    n = lambda z: re.sub(r"[^a-z0-9 ]", " ", unicodedata.normalize("NFD", z.lower()).encode("ascii", "ignore").decode().replace("show", "yo").replace("sho", "yo")).split(); mejor = (0, None)   # "sho" = yo rioplatense, está bien dicho
    for m in ("gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts") * 2:
        try: x = np.frombuffer(base64.b64decode(pide(m, {"contents": [{"parts": [{"text": dire + "\n\n" + d["texto"]}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": d.get("voz", voz)}}}}})["inlineData"]["data"]), "<i2").astype(float) / 32768
        except Exception as e: print("  ", m, getattr(e, "code", type(e).__name__)); time.sleep(5); continue
        x = recortar(x)
        if len(x) / SR > 2.5 + 0.17 * len(d["texto"]): print("  ", m, "leyó la indicación, descarto"); continue
        guardar(salida + ".t.wav", x); a = base64.b64encode(open(salida + ".t.wav", "rb").read()).decode(); os.remove(salida + ".t.wav"); o = None
        for g in ("gemini-3.5-flash-lite", "gemini-3.1-flash-lite"):
            try: o = pide(g, {"contents": [{"parts": [{"inlineData": {"mimeType": "audio/wav", "data": a}}, {"text": "Transcribí literal este audio en español. Solo el texto."}]}]})["text"]; break
            except Exception: pass
        p = difflib.SequenceMatcher(None, n(o), n(d["texto"])).ratio() if o else 0.5; print("  ", m, f"entendido {p:.2f}" if o else "SIN CONTROL (sin cupo)", (o or "").strip()[:80])
        if p > mejor[0]: mejor = (p, x)
        if p >= 0.9: break
    if mejor[1] is None or mejor[0] < 0.5: return False
    guardar(salida, mejor[1]); return True
def efecto_actuada(quien, x, lugar=None):
    if quien in ("otra", "monstruo"):   # la actuación manda; debajo, una copia grave muy baja: incomoda sin tapar
        L = len(x); baja = ff(x, "rubberband=pitch=0.7"); baja = np.pad(baja, (0, max(0, L - len(baja))))[:L]; x = x / rms(x) + 0.28 * baja / rms(baja); x = x / np.max(np.abs(x)) * 0.8
    return ff(x, LUGAR[lugar]) if lugar else x

if __name__ == "__main__":
    S = json.load(open(glob.glob(f"pipeline/stories/{sys.argv[1]}_*.json")[0])); sel = [int(q) for q in sys.argv[2].split(",")] if len(sys.argv) > 2 else None; referencias()
    ACT = S.get("voz_personajes") == "actuada"
    for k, d in enumerate(S["dialogos"]):
        if sel is not None and k not in sel: continue
        if sel is not None and os.path.exists(f"{S['voice_dir']}/d{k}.wav"): os.makedirs(f"estilo3d/build/{sys.argv[1]}", exist_ok=True); open(f"estilo3d/build/{sys.argv[1]}/correcciones.txt", "a").write(f"voz-d{k}\n")
        crudo = f"{S['voice_dir']}/crudo_d{k}.wav"
        if ACT:
            crudo = f"{S['voice_dir']}/actuado_d{k}.wav"
            if (sel is None and os.path.exists(crudo)) or actuar(d, crudo):
                y = efecto_actuada(d["quien"], leer(crudo), d.get("lugar")); guardar(f"{S['voice_dir']}/d{k}.wav", y); print(k, d["quien"], d["texto"], f"{len(y) / SR:.2f} s", flush=True); continue
            print("OJO", k, "sin voz actuada (cupo): va la voz local", flush=True); crudo = f"{S['voice_dir']}/crudo_d{k}.wav"
        if sel is not None or not os.path.exists(crudo):
            ref = f"pipeline/voice/ref/{BASE.get(d['quien'], 'mama')}.wav"; ex = ["--mode", "instruct", "--instruction", d["dir"]] if d.get("dir") else []
            subprocess.run([V + "/cosyvoice.cpp/build/bin/cosyvoice-cli", "--cpu", "--model", M + "/CosyVoice3-2512_Q8_0.gguf", "--speech-tokenizer", M + "/frontend-onnx/speech_tokenizer_v3.int8.onnx", "--campplus", M + "/frontend-onnx/campplus.int8.onnx",
                "--prompt-audio", ref, "--prompt-text", TXT, "--text", d["texto"], "--output", crudo + ".tmp.wav", "--seed", str(d.get("seed", 7)), "--threads", os.environ.get("CV_THREADS", "4")] + ex, check=True, capture_output=True)
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", crudo + ".tmp.wav", "-ar", str(SR), "-ac", "1", crudo], check=True); os.remove(crudo + ".tmp.wav")
        x = recortar(leer(crudo)); y = efecto(d["quien"], x); guardar(f"{S['voice_dir']}/d{k}.wav", y); print(k, d["quien"], d["texto"], f"{len(y) / SR:.2f} s", flush=True)

import subprocess, math, random, os, wave, struct
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 720, 1280, 30
import sys
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(REPO, '.cache')
KOKORO_LIB = os.environ.get('KOKORO_LIB') or os.path.join(CACHE, 'pylib')
if os.path.isdir(KOKORO_LIB): sys.path.insert(0, KOKORO_LIB)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from motion import *
STORY_PATH = os.path.abspath(sys.argv[1]); OUT_PATH = os.path.abspath(sys.argv[2])
WORK = os.path.abspath(sys.argv[3]) if len(sys.argv) > 3 else os.path.join(os.path.dirname(OUT_PATH), "work")
os.makedirs(WORK, exist_ok=True); os.chdir(WORK)
random.seed(11); np.random.seed(11)

# reuse the scene drawing code from the first version
import sys, json
from scenes_base import *
from scenes_base import draw_scene as _base_draw
from scenes_extra import EXTRA, EXTRA_BG
from scenes_v3 import V3
EXTRA.update(V3)
from scenes_svg import SVG_SCENES   # motor por defecto (si falla: correr pipeline/setup.sh)
EXTRA.update(SVG_SCENES)
from scenes_extra2 import EXTRA2, _BG as _BG2
EXTRA.update(EXTRA2)
BG.update(EXTRA_BG)
def draw_scene(name, lt, T):
    return EXTRA[name](lt, T) if name in EXTRA else _base_draw(name, lt, T)

STORY = json.load(open(STORY_PATH))
LINES = STORY["lines"]; SCENES = STORY["scenes"]; HOOK = STORY["hook"]; OUTNAME = OUT_PATH
SPEED = 150
SCARE = STORY.get("scare_line", 5)
VSPEED = STORY.get("voice_speed", 1.03); PAD = STORY.get("pad", 0.15); LEAD = STORY.get("lead", 0.35)   # 1.03 = +12% sobre 0.92
SFX = STORY.get("sfx", {"rain": True}); SUB_CY = STORY.get("sub_cy", 975)   # tercio inferior, ~450 px del borde en 1080x1920
_bad = [y for x in SCENES for y in x.split('+') if y not in EXTRA]
if _bad and not STORY.get("allow_legacy"):
    sys.exit("Escenas basicas no permitidas: %s. Usa escenas de scenes_svg/scenes_v3: %s" % (_bad, sorted(EXTRA)))

# Voz: Kokoro (neuronal, gratis) si hay modelo; si no, espeak-ng.
# Variables: KOKORO_DIR (carpeta con k.onnx y v.bin), KOKORO_LIB (paquetes), KOKORO_VOICE (default em_alex)
KDIR = os.environ.get("KOKORO_DIR") or os.path.join(CACHE, "kokoro")
KOKORO = None
if KDIR and os.path.exists(os.path.join(KDIR, "k.onnx")):
    if os.environ.get("KOKORO_LIB"): sys.path.insert(0, os.environ["KOKORO_LIB"])
    from kokoro_onnx import Kokoro
    import soundfile as sf
    KOKORO = Kokoro(os.path.join(KDIR, "k.onnx"), os.path.join(KDIR, "v.bin"))
    KVOICE = STORY.get("voice") or os.environ.get("KOKORO_VOICE", "em_alex")

if not KOKORO and not STORY.get("allow_espeak"):
    sys.exit("Voz Kokoro no instalada: correr pipeline/setup.sh (no se publica con la voz robotica).")

VIDIQ = STORY.get("engine") == "vidiq"
PIPER = STORY.get("engine") == "piper"
_PCACHE = {}
def piper_batch(texts):
    import json as _j
    mdl = os.path.join(CACHE, "piper", STORY.get("piper_model", "es_MX-claude-high") + ".onnx")
    items = []
    for i, t in enumerate(dict.fromkeys(texts)):
        pth = os.path.abspath("pp_%d.wav" % i); items.append([t, pth]); _PCACHE[t] = pth
    _j.dump(items, open("pp_batch.json", "w"))
    env = dict(os.environ, PYTHONPATH=os.path.join(CACHE, "piperlib"))
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "tts_piper_batch.py"), mdl, "pp_batch.json", str(STORY.get("length_scale", 1.25))], check=True, env=env)
def synth(text, path):
    if PIPER:
        import shutil
        shutil.copy(_PCACHE[text], path)
        with wave.open(path) as w:
            return w.getnframes() / w.getframerate()
    if KOKORO:
        s, sr_ = KOKORO.create(text, voice=KVOICE, speed=VSPEED, lang="es")
        sf.write(path, s, sr_, subtype="PCM_16")
        return len(s) / sr_
    subprocess.run(["espeak-ng", "-v", "es-419", "-s", str(SPEED), "-p", "30", "-w", path, text], check=True)
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate()

# --- voice + exact-ish word timings (prefix synthesis) ---
if PIPER:
    _all = []
    for t in LINES:
        ws = t.split(); _all.append(t); _all += [" ".join(ws[:k + 1]) for k in range(len(ws))]
    piper_batch(_all)
import importlib.util as _iu
_sp = _iu.spec_from_file_location('voz', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voz.py')); _voz = _iu.module_from_spec(_sp); _sp.loader.exec_module(_voz)
durs, wtimes = [], []
for i, t in enumerate(LINES):
    words = t.split()
    if VIDIQ:
        src = os.path.join(REPO, STORY["voice_dir"], "l%d.mp3" % i)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-af", _voz.estirar(STORY.get("tempo_linea", {}).get(str(i), STORY.get("voice_tempo", 0.9)), STORY), "-ar", "24000", "-ac", "1", f"l{i}.wav"], check=True)
        d, _vz = _voz.voz_segmentos(f"l{i}.wav", STORY.get("max_pause", {}).get(str(i)))
        d, _wt = _voz.encajar(f"l{i}.wav", _voz.alinear(words, _vz, d), d, STORY, i, REPO); durs.append(d); wtimes.append(_wt); continue
    else:
        d = synth(t, f"l{i}.wav"); durs.append(d)
        ends = []
        for k in range(len(words)):
            ends.append(synth(" ".join(words[:k + 1]), "p.wav"))
        ends = [e * d / ends[-1] for e in ends]
    starts_w = [0.0] + ends[:-1]
    wtimes.append(list(zip(words, starts_w, ends)))
starts, t = [], LEAD
for d in durs:
    starts.append(t); t += d + PAD + STORY.get('gaps', {}).get(str(len(starts) - 1), 0)
TOTAL = (starts[-1] + durs[-1] + STORY['tail']) if 'tail' in STORY else t + 0.4
print("total", TOTAL)

SR = 22050
n = int(TOTAL * SR)
voice = np.zeros(n)
HUMANA = STORY.get("audio") == "humana"; VSR = 24000 if HUMANA else SR; vozhd = np.zeros(int(TOTAL * VSR) + 1)   # la voz sale a 24 kHz del motor: sin remuestrear
_LUGAR = {"vidrio": ",lowpass=f=2600,equalizer=f=900:t=q:w=1:g=3", "lejos": ",highpass=f=250,lowpass=f=3200,aecho=0.8:0.5:55|110:0.25|0.12", "cuarto": ",aecho=0.9:0.6:17|29:0.16|0.09"}   # desde donde habla el personaje
for i in range(len(LINES)):
    with wave.open(f"l{i}.wav") as w:
        nf = w.getnframes(); sr = w.getframerate()
        raw = np.frombuffer(w.readframes(nf), dtype="<i2").astype(float) / 32768
    if not (HUMANA and sr == VSR): raw = np.interp(np.arange(int(nf * VSR / sr)) * sr / VSR, np.arange(nf), raw)
    for _k, _d in enumerate(STORY.get("dialogos", [])):   # voz por personaje (estilo3d/voces.py): ocupa el hueco del narrador, sin mover tiempos
        if _d["line"] != i or STORY.get("voz_personajes") == "actuada": continue   # actuada: ya la puso voz.encajar
        _a, _b = int(wtimes[i][_d["de"]][1] * VSR), min(len(raw), int(wtimes[i][_d["a"]][2] * VSR)); _f = os.path.join(REPO, STORY["voice_dir"], "d%d.wav" % _k)
        with wave.open(_f) as w: _len = w.getnframes() / w.getframerate()
        _v = min(1.6, max(0.8, _len / ((_b - _a) / VSR)))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", _f, "-af", _voz.estirar("%.4f" % _v, STORY) + _LUGAR.get(_d.get("lugar"), ""), "-ar", str(VSR), "-ac", "1", "dlg.wav"], check=True)
        with wave.open("dlg.wav") as w: _x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float) / 32768
        _r = lambda q: np.sqrt(np.mean(q[np.abs(q) > 0.02 * np.max(np.abs(q))] ** 2)); _x = _x * min(_r(raw[_a:_b]) / _r(_x) * _d.get("gain", 1.0), 0.95 / np.max(np.abs(_x)))
        _e = np.ones(len(raw)); _m = min(int(0.012 * VSR), _a); _e[_a:_b] = 0; _e[_a - _m:_a] = np.linspace(1, 0, _m); raw = raw * _e
        raw = np.pad(raw, (0, max(0, _a + len(_x) - len(raw)))); raw[_a:_a + len(_x)] += _x; print("dialogo", _k, "hueco %.2f, voz %.2f, velocidad %.2f" % ((_b - _a) / VSR, _len, _v))
    o = int(starts[i] * VSR); vozhd[o:o + len(raw)] += raw[: len(vozhd) - o]
voice = vozhd[:n] if VSR == SR else np.interp(np.arange(n) * VSR / SR, np.arange(len(vozhd)), vozhd)   # copia para medir cuando habla
if len(voice) < n: voice = np.pad(voice, (0, n - len(voice)))
tt = np.arange(n) / SR
music = 0.05 * np.sin(2 * np.pi * 55 * tt) + 0.04 * np.sin(2 * np.pi * 82.4 * tt + np.sin(tt * 0.7)) \
    + 0.025 * np.sin(2 * np.pi * 110.7 * tt + 2 * np.sin(tt * 0.3))
ph = (tt * 1.15) % 1.0
music += np.where(ph < 0.14, 0.16 * np.sin(2 * np.pi * 46 * ph) * (1 - ph / 0.14), 0)
ph2 = (tt * 1.15 + 0.28) % 1.0
music += np.where(ph2 < 0.1, 0.09 * np.sin(2 * np.pi * 52 * ph2) * (1 - ph2 / 0.1), 0)
# scare hit at line 6 start
hs = starts[SCARE]
hit = np.where((tt > hs) & (tt < hs + 0.6), 0.4 * np.random.randn(n) * np.exp(-(tt - hs) * 7) + 0.3 * np.sin(2 * np.pi * 38 * (tt - hs)) * np.exp(-(tt - hs) * 5), 0)
music += hit

# --- diseño sonoro por capas (solo si la historia define "sfx") ---
def _bp_noise(n, lo, hi, seed):
    rs = np.random.RandomState(seed); x = rs.randn(n)
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(n, 1 / SR)
    X[(fr < lo) | (fr > hi)] = 0
    y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)
def _put(dst, sig, t0, gain=1.0):
    o = int(t0 * SR)
    if o < 0 or o >= len(dst): return
    m = min(len(sig), len(dst) - o); dst[o:o + m] += sig[:m] * gain
if SFX:
    if SFX.get("rain", True):
        rn = _bp_noise(n, 1500, 9000, 1) * (0.55 + 0.25 * np.sin(tt * 0.5)) + _bp_noise(n, 80, 400, 2) * 0.25
        music += rn * SFX.get("rain_gain", 0.11)
    if "engine" in SFX:
        e0, e1 = SFX["engine"]
        t_on = starts[e0] - 0.3; t_off = starts[e1] + SFX.get("engine_tail", 0.3)
        env = np.clip((tt - t_on) / 0.8, 0, 1) * np.clip((t_off - tt) / 0.8, 0, 1)
        f0 = 44 + 3 * np.sin(tt * 1.3) + 6 * np.clip((tt - starts[min(e0 + 1, e1)]) / 1.0, 0, 1) * (tt < starts[min(e0 + 1, e1)] + 0.9)
        ph0 = 2 * np.pi * np.cumsum(f0) / SR
        eng = sum(np.sin(ph0 * h + h) / h for h in (1, 2, 3, 4, 6)) * (0.8 + 0.2 * np.sin(ph0 * 0.5))
        eng = eng * 0.9 + _bp_noise(n, 40, 260, 3) * 0.5
        music += eng * env * SFX.get("engine_gain", 0.10)
    if "brake" in SFX:
        tb = starts[SFX["brake"]] + SFX.get("brake_delay", 0.0); L = int(1.0 * SR)
        u = np.arange(L) / SR
        f = 3300 - 2300 * (u / 1.0) ** 0.7
        scr = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + _bp_noise(L, 1800, 6500, 4) * 0.7
        scr *= np.minimum(1, u / 0.04) * np.exp(-u * 2.2)
        _put(music, scr, tb, 0.42)
        L2 = int(0.5 * SR); u2 = np.arange(L2) / SR
        _put(music, np.sin(2 * np.pi * 58 * u2) * np.exp(-u2 * 9) * 0.9 + _bp_noise(L2, 60, 500, 5) * np.exp(-u2 * 12) * 0.5, tb + 0.9, 0.6)
    if "knock" in SFX:
      for kl in (SFX["knock"] if isinstance(SFX["knock"], list) else [SFX["knock"]]):
        tk = starts[kl]
        for dt in SFX.get("knock_times", (0.3, 0.75, 1.2)):
            L = int(0.35 * SR); u = np.arange(L) / SR
            fk = 170 - 90 * np.minimum(1, u / 0.1)
            kn = np.sin(2 * np.pi * np.cumsum(fk) / SR) * np.exp(-u * 26) * 0.9
            kn += _bp_noise(L, 300, 1800, int(dt * 100)) * np.exp(-u * 40) * 0.8
            kn += np.sin(2 * np.pi * 62 * u) * np.exp(-u * 16) * 0.8
            _put(music, kn, tk + dt, 0.75)
    if "subbass" in SFX:
        ts = starts[SFX["subbass"]]; L = int(4.0 * SR); u = np.arange(L) / SR
        env = np.minimum(1, u / 0.35) * np.exp(-u * 0.75)
        sb = (np.sin(2 * np.pi * 36 * u) + 0.5 * np.sin(2 * np.pi * 54 * u + 1)) * env
        _put(music, sb, ts, 0.62)
def wr(path, x, sr=None):
    x = np.clip(x, -1, 1)
    with wave.open(path, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr or SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
# --- cues puntuales por (linea, palabra): se suman a music compensando bed_gain ---
# --- silbido de El Silbon: siete notas que suben, silbado por una persona. Va en pista aparte (ni bed_gain ni recorte en music.wav) ---
def _silbido(dist=0):
    """dist 0 cerca (nitido, casi al oido), 1 lejos (sin agudos, campo abierto), 2 lejisimos. Pico 1.0."""
    rs = np.random.RandomState(124)   # misma toma en las tres distancias
    durs_ = (0.19, 0.15, 0.17, 0.155, 0.19, 0.18, 0.37); L = int(sum(durs_) * SR); u = np.arange(L) / SR
    midi = (84, 86, 88, 89, 91, 93, 95)                      # do re mi fa sol la si (do6)
    cents = (-12, 6, -8, 9, -5, 7, -10)                      # afinacion humana
    b = np.concatenate([[0], np.cumsum(durs_)]); pit = np.zeros(L); amp = np.zeros(L)
    for k, d in enumerate(durs_):
        m = (u >= b[k]) & (u < b[k + 1] if k < 6 else True); v = u[m] - b[k]
        pit[m] = midi[k] + cents[k] / 100 - (1.8 if k == 0 else 0.6) * np.exp(-v / (0.05 if k == 0 else 0.028))   # ataca desde abajo
        amp[m] = (0.45 + 0.55 * np.clip(v / 0.035, 0, 1)) * (1 - 0.35 * np.clip((v - d + 0.03) / 0.03, 0, 1)) * (0.82 + 0.03 * k)
    def _suave(x, seg):   # media movil: portamento y ruido lento
        h = np.hanning(max(3, int(seg * SR))); h /= h.sum(); r_ = len(h)
        return np.convolve(np.pad(x, r_, mode="edge"), h, "same")[r_:-r_]
    pit = _suave(pit, 0.16)
    vib = (0.35 + 0.30 * np.clip((u - b[6] - 0.05) / 0.15, 0, 1)) * np.sin(2 * np.pi * np.cumsum(5.6 + 0.5 * np.sin(2.3 * u)) / SR)
    jit = _suave(rs.randn(L), 0.03); jit *= 0.10 / (jit.std() + 1e-9)
    f = 440 * 2 ** ((pit + vib + jit - 69) / 12); ph_ = 2 * np.pi * np.cumsum(f) / SR
    trem = _suave(rs.randn(L), 0.04); trem *= 0.12 / (trem.std() + 1e-9)
    env = _suave(amp, 0.012) * (1 + trem) * np.clip(u / 0.05, 0, 1) * np.clip((u[-1] - u) / 0.16, 0, 1)
    tono = np.sin(ph_) + 0.012 * np.sin(2 * ph_)
    nb = _suave(rs.randn(L), 0.006); nb /= nb.std() + 1e-9               # aire pegado a la nota
    aire = nb * np.sin(ph_ + 1.3) * 0.10 + _bp_noise(L, 900, 6000, 125) * 0.04
    x = (tono + aire * (1.0 if dist == 0 else 0.85)) * env
    if dist: x += _bp_noise(L, 350, 1500, 126) * env * 0.11     # soplo grave: sigue siendo una boca, no un pajaro
    cola = (0.10, 0.25, 0.25)[dist]; x = np.concatenate([x, np.zeros(int(cola * SR))]); M = len(x)
    wet, fc = ((0.05, 7000), (0.22, 2700), (0.38, 2300))[dist]
    ti = np.arange(int(0.6 * SR)) / SR
    ir = rs.randn(len(ti)) * np.exp(-ti / 0.16) * (ti > 0.03); ir *= 0.5 / np.sqrt(np.sum(ir ** 2))
    for d_, g_ in ((0.11, 0.55), (0.23, 0.35), (0.37, 0.22)): ir[int(d_ * SR)] += g_ * (1.6 if dist else 1.0)   # rebotes de campo abierto
    N_ = 1 << int(np.ceil(np.log2(M + len(ir))))
    x = x + wet * np.fft.irfft(np.fft.rfft(x, N_) * np.fft.rfft(ir, N_), N_)[:M]
    fr = np.fft.rfftfreq(N_, 1 / SR)
    x = np.fft.irfft(np.fft.rfft(x, N_) / np.sqrt(1 + (fr / fc) ** (6 if dist == 0 else 4)), N_)[:M]
    x *= np.clip((M - np.arange(M)) / (0.12 * SR), 0, 1)
    return x / np.abs(x).max()
def _ladrido(var=0):
    """Ladrido de perro mediano, ronco, en una pieza: fuente con aspereza + formantes que se abren y cierran. Pico 1.0."""
    rs = np.random.RandomState(300 + var); dur = (0.27, 0.25, 0.30)[var % 3]; alt = (1.0, 1.07, 0.94)[var % 3]
    L = int(dur * SR); u = np.arange(L) / SR; k = u / dur
    f0 = alt * np.interp(k, [0, 0.18, 0.45, 1], [320, 540, 470, 260])
    f0 *= 1 + 0.04 * np.convolve(rs.randn(L), np.ones(60) / 60, "same") * 7     # voz ronca
    ph_ = np.cumsum(f0) / SR
    src = 2 * (ph_ % 1) - 1
    src *= 1 + 0.40 * np.sign(np.sin(np.pi * ph_))                              # subarmonico: gruñido
    src += rs.randn(L) * 0.3                                                       # ronquera
    y = np.zeros(L)
    for pts, bw, g in (((420, 800, 700, 420), 160, 1.0), ((950, 1500, 1300, 900), 260, 0.8), ((2300, 2800, 2600, 2200), 500, 0.3)):
        fc = alt * np.interp(k, [0, 0.25, 0.6, 1], pts); r = math.exp(-math.pi * bw / SR); c = 2 * r * np.cos(2 * np.pi * fc / SR)
        y1 = y2 = 0.0
        for i in range(L):
            v = (1 - r) * src[i] + c[i] * y1 - r * r * y2; y2, y1 = y1, v; y[i] += g * v
    env = np.interp(k, [0, 0.12, 0.45, 0.75, 1], [0, 1, 0.9, 0.4, 0])
    x = np.tanh(1.6 * y / np.abs(y).max()) * env
    x += 0.25 * np.sin(2 * np.pi * ph_) * env                # cuerpo (pecho)
    x = np.concatenate([x, np.zeros(int(0.14 * SR))]); seco = x.copy()
    for d_, g_ in ((0.017, 0.32), (0.029, 0.24), (0.043, 0.17), (0.067, 0.1)):   # eco corto de pieza
        o = int(d_ * SR); x[o:] += g_ * seco[:-o]
    x *= np.clip((len(x) - np.arange(len(x))) / (0.05 * SR), 0, 1)
    return x / np.abs(x).max()
def _filtro(x, lo, hi, orden=4):   # pasabanda suave (FFT)
    N_ = 1 << int(np.ceil(np.log2(len(x) * 2))); fr = np.fft.rfftfreq(N_, 1 / SR)
    h = 1 / np.sqrt(1 + (fr / hi) ** orden); h *= (fr / lo) ** (orden / 2) / np.sqrt(1 + (fr / lo) ** orden)
    return np.fft.irfft(np.fft.rfft(x, N_) * h, N_)[:len(x)]
def _aire(x, wet, cola, seed, decae=0.18):   # reverb corta al aire libre
    rs = np.random.RandomState(seed); x = np.concatenate([x, np.zeros(int(cola * SR))]); ti = np.arange(int(0.6 * SR)) / SR
    ir = rs.randn(len(ti)) * np.exp(-ti / decae) * (ti > 0.02); ir *= 1 / np.sqrt(np.sum(ir ** 2))
    N_ = 1 << int(np.ceil(np.log2(len(x) + len(ir))))
    y = x + wet * np.fft.irfft(np.fft.rfft(x, N_) * np.fft.rfft(ir, N_), N_)[:len(x)]
    y *= np.clip((len(y) - np.arange(len(y))) / (0.1 * SR), 0, 1)
    return y / (np.abs(y).max() + 1e-9)
def _cadena(seed=0):
    """Eslabones de hierro arrastrando por tierra, ~1,4 s: roce continuo y choques desordenados. Pico 1.0."""
    rs = np.random.RandomState(500 + seed); L = int(1.4 * SR); u = np.arange(L) / SR
    env = np.interp(u, [0, 0.12, 0.4, 0.62, 0.85, 1.15, 1.4], [0, 1, 0.55, 0.9, 0.5, 0.75, 0])
    grano = np.abs(_filtro(rs.randn(L), 15, 90)); grano /= grano.mean() + 1e-9
    x = _filtro(rs.randn(L), 300, 3000) * env * grano * 0.16                              # arena y piedritas
    M = int(0.12 * SR); v = np.arange(M) / SR; p_ = env[:L - M] / env[:L - M].sum()
    for t_ in rs.choice(L - M, 170, replace=False, p=p_):
        base = rs.uniform(1100, 3200)                                                     # cada choque: parciales de hierro + chasquido
        k = sum(np.sin(2 * np.pi * base * r_ * rs.uniform(0.97, 1.03) * v + rs.uniform(0, 6)) * a_ for r_, a_ in ((1, 1), (1.41, .8), (1.93, .6), (2.76, .4))) * np.exp(-v * rs.uniform(45, 110))
        k[:200] += rs.randn(200) * np.exp(-v[:200] * 500) * 2.5
        x[t_:t_ + M] += k * rs.uniform(0.02, 0.16) * np.minimum(1, v * 3000)
    return _aire(_filtro(x, 350, 7000), 0.08, 0.15, 501)
def _grunido(var=0):
    """Gruñido grave de perro enorme, ~1 s: voz de pecho ronca (armonicos con formantes), traqueteo de garganta y aliento. Pico 1.0."""
    rs = np.random.RandomState(600 + var); L = int(1.05 * SR); u = np.arange(L) / SR; k = u / u[-1]
    def _lento(lo, hi): z = _filtro(rs.randn(L), lo, hi); return z / (z.std() + 1e-9)
    f0 = np.interp(k, [0, 0.25, 0.65, 1], [78, 96, 90, 68]) * (1 + 0.035 * _lento(3, 25)) * (1 - 0.06 * var)
    ph_ = 2 * np.pi * np.cumsum(f0) / SR; y = np.zeros(L)
    for h in range(1, 34):
        fh = h * f0.mean()
        g = sum(a_ * np.exp(-((fh - fc) / bw) ** 2) for fc, bw, a_ in ((170, 130, 1.0), (500, 170, 0.8), (1050, 260, 0.45), (2300, 500, 0.12))) + 0.02
        y += g * np.sin(h * ph_ + rs.uniform(0, 6) + 0.25 * np.sqrt(h) * _lento(5, 60))       # fase sucia: ronquera
    rr = 2 * np.pi * np.cumsum(27 * (1 + 0.1 * _lento(1, 8))) / SR
    am = 0.3 + 0.7 * (0.5 + 0.5 * np.sin(rr)) ** 1.6
    y = y / np.abs(y).max() * am
    y += _filtro(rs.randn(L), 300, 1800) * 0.07 * am                                          # aliento
    y = np.tanh(2.0 * y) * np.interp(k, [0, 0.14, 0.4, 0.7, 0.88, 1], [0, 0.6, 1, 0.9, 0.45, 0])
    return _aire(_filtro(y, 65, 2600), 0.08, 0.2, 601)
def _cascos(piedra=False, n_=5, paso=0.17, seed=0):
    """4 a 6 golpes huecos de casco (cloc-cloc); piedra=True suma el chasquido brillante contra el empedrado. Pico 1.0."""
    rs = np.random.RandomState(700 + seed); ts = [0.0]
    for i in range(n_ - 1): ts.append(ts[-1] + paso * (0.65 if i % 2 == 0 else 1.4) * rs.uniform(0.92, 1.08))
    x = np.zeros(int((ts[-1] + 0.2) * SR)); M = int(0.14 * SR); v = np.arange(M) / SR
    for i, t_ in enumerate(ts):
        f = rs.uniform(360, 420) * (1.2 if i % 2 else 1.0)                               # caja hueca
        g = np.sin(2 * np.pi * f * v) * np.exp(-v * 75) + 0.35 * np.sin(2 * np.pi * f * 1.62 * v) * np.exp(-v * 110)
        g += _filtro(rs.randn(M), 400, 1800) * np.exp(-v * 90) * 1.3 + np.sin(2 * np.pi * 95 * v) * np.exp(-v * 32) * 1.1
        if piedra: g += _filtro(rs.randn(M), 1800, 6000) * np.exp(-v * 250) * 1.8
        g *= np.minimum(1, v * 2500); o = int(t_ * SR); x[o:o + M] += g[: len(x) - o] * rs.uniform(0.7, 1.0)
    return _aire(x, 0.18 if piedra else 0.1, 0.25, 701, 0.1)
def _agua(seed=0):
    """Chapuzón grande (cuerpo que cae al arroyo) con cola de salpicones y gotas. Pico 1.0."""
    rs = np.random.RandomState(800 + seed); L = int(1.8 * SR); u = np.arange(L) / SR
    rug = 1 + 0.35 * np.clip(_filtro(rs.randn(L), 4, 14) * 6, -1, 1)                        # oleaje de la espuma
    x = _filtro(rs.randn(L), 200, 2800) * np.minimum(1, u / 0.04) * np.exp(-u * 4.2) * rug * 1.2
    x += _filtro(rs.randn(L), 40, 250) * np.exp(-u * 7) * 2.6                                # hundida
    v_ = np.maximum(0, u - 0.18)
    x += _filtro(rs.randn(L), 700, 4000) * np.minimum(1, v_ / 0.15) * np.exp(-v_ * 2.4) * 0.3 * rug    # agua que vuelve
    for _ in range(140):
        t_ = 0.12 + rs.exponential(0.4); d_ = rs.uniform(0.006, 0.022); M = int(d_ * SR); o = int(t_ * SR)
        if o + M >= L: continue
        v = np.arange(M) / SR; f = rs.uniform(300, 1400) * (1 + rs.uniform(0.5, 1.5) * v / d_)
        x[o:o + M] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * v / d_) ** 2 * rs.uniform(0.05, 0.2) * np.exp(-t_ * 1.2)
    return _aire(x, 0.1, 0.3, 801, 0.22)
def _llanto(dur=2.5, var=0):
    """Mujer que llora lejos, junto al rio: lamentos que caen, sollozos entrecortados y tomas de aire. Dura exactamente `dur`: se corta en seco (40 ms), sin cola. Pico 1.0."""
    rs = np.random.RandomState(900 + var); L = max(int(dur * SR), 1); T_ = L / SR + 4.0; M = int(T_ * SR); t = np.arange(M) / SR
    f0 = np.full(M, 420.0); amp = np.zeros(M); ab = np.zeros(M); aire = np.zeros(M); insp = np.zeros(M)
    def _nota(t0, d, pts, forma, g, voc):   # pts = contorno de tono (Hz); voc = de /u/ (0) a /a/ (1)
        a, b = int(t0 * SR), min(M, int((t0 + d) * SR))
        if b <= a: return
        k = (t[a:b] - t0) / d
        f0[a:b] = np.interp(k, np.linspace(0, 1, len(pts)), pts) * (1 + 0.07 * var)
        amp[a:b] = g * np.interp(k, np.linspace(0, 1, len(forma)), forma); ab[a:b] = np.interp(k, np.linspace(0, 1, len(voc)), voc)
    def _soplo(t0, d, g, dst):
        a, b = int(t0 * SR), min(M, int((t0 + d) * SR))
        if b > a: dst[a:b] = g * np.sin(np.pi * np.linspace(0, 1, b - a)) ** 1.5
    t_, i = 0.03, 0
    while t_ < dur:
        alto = (500, 540, 470)[i % 3]; f = alto
        _soplo(t_, 0.26, 1.2, insp); t_ += 0.27                                                       # toma aire temblando
        for j in range((3, 4, 3)[i % 3]):                                                            # sollozo: ha-ha-haa cada vez mas bajo, con la voz que se quiebra
            ds = rs.uniform(0.2, 0.3)
            _soplo(t_, 0.08, 1.0, aire); t_ += 0.05
            _nota(t_, ds, (f * 0.9, f * 1.18, f * 0.98, f * 0.86, f * 0.8), (0, 1, 0.55, 0.8, 0), 0.9 - 0.07 * j, (0.7, 1, 0.8, 0.5))
            t_ += ds + rs.uniform(0.05, 0.11); f *= 0.92
        _soplo(t_, 0.22, 1.0, insp); t_ += 0.25
        d = (1.1, 1.3, 1.0)[i % 3] * rs.uniform(0.94, 1.06)                                          # lamento: "aaay" que sube, se quiebra y cae
        _nota(t_, d, (alto * 0.85, alto * 1.12, alto * 1.05, alto * 1.14, alto * 0.95, alto * 0.82, alto * 0.64), (0, 0.8, 1, 0.45, 0.85, 0.5, 0), 1.0, (0.6, 1, 1, 0.7, 0.3, 0))
        t_ += d + 0.18; i += 1
    def _suave(x, seg):
        h = np.hanning(max(3, int(seg * SR))); h /= h.sum(); r_ = len(h)
        return np.convolve(np.pad(x, r_, mode="edge"), h, "same")[r_:-r_]
    def _lento(lo, hi): z = _filtro(rs.randn(M), lo, hi); return z / (z.std() + 1e-9)
    f0 = _suave(f0, 0.035); amp = _suave(amp, 0.02); ab = _suave(ab, 0.05)
    vib = np.sin(2 * np.pi * np.cumsum(5.0 + 0.7 * np.sin(1.7 * t)) / SR)
    tiembla = np.sin(2 * np.pi * np.cumsum(7.5 + 1.2 * _lento(0.5, 3)) / SR)
    f0 = f0 * (1 + 0.012 * tiembla + 0.022 * vib * np.clip(_suave(amp, 0.25) * 1.5, 0, 1) + 0.008 * _lento(4, 30))       # vibrato lento y voz quebrada
    ph_ = 2 * np.pi * np.cumsum(f0) / SR
    fm = [(350 + 550 * ab, 100, 1.0), (800 + 580 * ab, 130, 0.9), (2850 + 0 * ab, 220, 0.4), (3600 + 0 * ab, 300, 0.12)]   # formantes /u/ -> /a/
    y = np.zeros(M)
    for h in range(1, 18):
        fh = h * f0
        g = sum(a_ / (1 + ((fh - fc) / bw) ** 2) for fc, bw, a_ in fm)
        y += np.sin(h * ph_) * g * (fh < 7000) / h ** 0.7
    y *= amp * (1 + 0.09 * _lento(3, 18) + 0.22 * tiembla)
    ru = rs.randn(M)
    boca = _filtro(ru, 600, 1400) * 1.0 + _filtro(ru, 2300, 3600) * 0.35
    y += boca * amp * 0.09 * (0.6 + 0.4 * np.sin(ph_))                                                 # voz soplada
    y += boca * aire * 0.14 + (_filtro(ru, 900, 2000) + 0.5 * _filtro(ru, 2500, 4200)) * insp * 0.13 * (1 + 0.45 * np.sin(2 * np.pi * 11 * t))
    y = _filtro(y[:L], 220, 3600)
    ti = np.arange(int(1.6 * SR)) / SR                                                                 # rio y monte: cola larga y opaca
    ir = _filtro(rs.randn(len(ti)), 200, 2600) * np.exp(-ti / 0.42) * (ti > 0.05); ir *= 1 / np.sqrt(np.sum(ir ** 2))
    for d_, g_ in ((0.13, 0.35), (0.29, 0.22)): ir[int(d_ * SR)] += g_
    N_ = 1 << int(np.ceil(np.log2(L + len(ir))))
    x = y + 0.32 * np.fft.irfft(np.fft.rfft(y, N_) * np.fft.rfft(ir, N_), N_)[:L]
    agua = _filtro(rs.randn(L), 250, 1800) * (1 + 0.5 * np.clip(_filtro(rs.randn(L), 1, 6) * 12, -1, 1))
    x += agua * np.abs(x).max() * 0.02
    x *= np.minimum(1, np.arange(L) / (0.03 * SR)) * np.clip((L - 1 - np.arange(L)) / (0.04 * SR), 0, 1)
    return x / (np.abs(x).max() + 1e-9)
def _madera(var=0):
    """Tablas que se parten: crujido que se acelera, tres golpes secos y astillas, ~0,7 s. Ruido resonado y muy amortiguado (sin notas que queden sonando). Pico 1.0."""
    rs = np.random.RandomState(950 + var); L = int(0.72 * SR); x = np.zeros(L)
    def _poner(o, k):
        m = min(len(k), L - o)
        if m > 0: x[o:o + m] += k[:m]
    def _tabla(m, modos):   # respuesta de una tabla: ruido por bandas anchas, cada una con su caida
        v = np.arange(m) / SR
        return sum(_filtro(rs.randn(m), lo, hi) * np.exp(-v * c) * a_ for lo, hi, a_, c in modos) * np.minimum(1, v * 6000)
    fibra = ((250, 600, 1.2, 150), (800, 1500, 1.0, 220), (1800, 3200, 0.45, 300))
    t_, paso = 0.0, 0.042
    while t_ < 0.19:                                                        # crujido: la fibra cede a tirones cada vez mas seguidos
        _poner(int(t_ * SR), _tabla(int(0.03 * SR), fibra) * (0.35 + t_ * 2.2) * rs.uniform(0.6, 1.3)); t_ += paso * rs.uniform(0.5, 1.4); paso *= 0.8
    for t0, g in ((0.2, 1.0), (0.34, 0.6), (0.49, 0.8)):
        o = int(t0 * SR); m = int(0.14 * SR); v = np.arange(m) / SR
        k = _tabla(m, ((80, 250, 3.2, 32), (250, 650, 2.4, 45), (650, 1500, 1.0, 75), (1500, 3500, 0.3, 140)))
        k += np.sin(2 * np.pi * np.cumsum(90 + 120 * np.exp(-v * 60)) / SR) * np.exp(-v * 42) * 0.9
        k[:int(0.006 * SR)] += rs.randn(int(0.006 * SR)) * 5.0                        # chasquido de la rotura
        _poner(o, k * g)
        for _ in range(11):                                                # astillas que saltan y caen
            _poner(o + int(rs.uniform(0.008, 0.13) * SR), _tabla(int(0.012 * SR), fibra[1:]) * rs.uniform(0.06, 0.35) * g)
    return _aire(_filtro(np.tanh(2.2 * x / np.abs(x).max()), 60, 5200), 0.1, 0.1, 951, 0.07)
silb = np.zeros(n)
def _cue(kind, t0, g):
    L = int(0.9 * SR); u = np.arange(L) / SR; rs = np.random.RandomState(int(t0 * 100) % 999)
    if kind == "clin":
        x = sum(np.sin(2 * np.pi * f_ * u) * a_ for f_, a_ in ((2100, 1), (3400, .8), (5300, .6))) * np.exp(-u * 7) / 2.4
    elif kind == "sub":
        x = (np.sin(2 * np.pi * 45 * u) * np.exp(-u * 6) + 0.4 * rs.randn(L) * np.exp(-u * 18))
    elif kind == "whoosh":
        x = rs.randn(L) * np.sin(np.pi * np.clip(u / 0.5, 0, 1)) ** 2 * (u < 0.5) * 0.5
    elif kind == "ring":   # timbre de telefono: dos rafagas tremoladas
        x = (np.sin(2 * np.pi * 1320 * u) + np.sin(2 * np.pi * 1660 * u)) * .35 * (np.sin(2 * np.pi * 22 * u) > 0) * (((u < .36) | ((u > .48) & (u < .84))) * 1.0)
    elif kind == "tap":
        x = rs.randn(L) * np.exp(-u * 40) * 0.8 + np.sin(2 * np.pi * 800 * u) * np.exp(-u * 30) * 0.3
    else:
        return
    o = int(t0 * SR)
    if 0 <= o < n: music[o:o + L] += (x * g / STORY.get("bed_gain", 0.4))[: n - o]
_REAL = None
if STORY.get("ambientes") or any(q["type"] == "real" for q in STORY.get("cues", [])):
    _sp = _iu.spec_from_file_location("sonidos", os.path.join(os.path.dirname(os.path.abspath(__file__)), "sonidos.py")); _son = _iu.module_from_spec(_sp); _sp.loader.exec_module(_son)
    _REAL = _son.pista(STORY, starts, wtimes, TOTAL, vozhd, VSR); _son.guardar("reales.wav", _REAL)
for _c in STORY.get("cues", []):
    if _c["type"] == "real": continue   # lo pone sonidos.pista
    _wt = wtimes[_c["line"]]; _w = _wt[min(_c.get("word", 0), len(_wt) - 1)]
    _t0 = starts[_c["line"]] + _w[1] + _c.get("dt", 0.0)
    if _c["type"] == "silbido": _put(silb, _silbido(int(_c.get("dist", 0))), _t0, _c.get("gain", 0.6) * 0.6); continue   # gain*0.6 = pico final
    if _c["type"] == "ladrido":
        _x = _ladrido(int(_c.get("var", 0)))
        if _c.get("dist"): _x = _aire(_filtro(_x, 250, 1900), 0.55, 0.35, 310)   # lejos: sin agudos y con eco
        _put(silb, _x, _t0, _c.get("gain", 0.3) * 0.6); continue
    if _c["type"] == "llanto":   # "hasta": [linea, palabra] -> se corta en seco ahi; "duck": cuanto baja mientras habla la voz
        _d = 2.5
        if "hasta" in _c:
            _hl, _hw = _c["hasta"]; _d = starts[_hl] + wtimes[_hl][min(_hw, len(wtimes[_hl]) - 1)][1] + 0.15 - _t0
        if _d <= 0.05: continue
        if _c.get("archivo"):   # grabacion (mono, SR) en vez del sintetizado; con aire de rio
            _r = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(REPO, _c["archivo"]), "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
            _x = _aire(_filtro(np.frombuffer(_r, "<f4").astype(float), 180, 4200), 0.6, 0.35, 310); _x = _x[:int(_d * SR)] / np.abs(_x).max() * 0.9
            _f = min(int(0.04 * SR), len(_x)); _x[-_f:] *= np.linspace(1, 0, _f)
        else: _x = _llanto(_d, int(_c.get("var", 0)))
        _o = int(_t0 * SR); _v = voice[_o:_o + len(_x)]
        if len(_v):
            _h = np.ones(int(0.2 * SR)); _e = np.clip(np.convolve((np.abs(_v) > 0.02) * 1.0, _h / len(_h))[len(_h) // 2:][:len(_v)] * 1.5, 0, 1)
            _x = _x[:len(_v)] * (1 - _c.get("duck", 0.35) * _e)
        _put(silb, _x, _t0, _c.get("gain", 0.4) * 0.6); continue
    _fx = {"cadena": lambda: _cadena(int(_c.get("var", 0))), "grunido": lambda: _grunido(int(_c.get("var", 0))), "agua": lambda: _agua(int(_c.get("var", 0))),
           "cascos": lambda: _cascos(bool(_c.get("piedra")), int(_c.get("n", 5)), float(_c.get("paso", 0.17)), int(_c.get("var", 0))),
           "madera": lambda: _madera(int(_c.get("var", 0)))}.get(_c["type"])
    if _fx: _put(silb, _fx(), _t0, _c.get("gain", 0.4) * 0.6); continue
    _cue(_c["type"], _t0, _c.get("gain", 0.3))
wr("voice_raw.wav", vozhd[:int(TOTAL * VSR)] * 0.95, VSR); wr("music.wav", music * 0.9)
SOFT = STORY.get("audio") in ("soft", "humana")
VF_SOFT = "[0]highpass=f=70,lowpass=f=7800,equalizer=f=3500:t=q:w=1.2:g=-3,acompressor=threshold=0.08:ratio=2,volume=%s[v];" % STORY.get("voice_gain", 1.5)
if HUMANA: VF_SOFT = "[0]highpass=f=70,equalizer=f=220:t=q:w=1:g=1.5,deesser=i=0.3,acompressor=threshold=0.1:ratio=2:attack=15:release=180,volume=%s[v];" % STORY.get("voice_gain", 1.5)   # sin tapar agudos: el aire y la s hacen a la voz humana
HAY_SILB = bool(silb.any())
if HAY_SILB: wr("silbido.wav", silb)
VF = VF_SOFT if SOFT else ("[0]highpass=f=90,lowpass=f=9000,acompressor=threshold=0.05:ratio=3,aecho=0.8:0.7:90:0.18,volume=%s[v];" % STORY.get("voice_gain", 1.7 if STORY.get("style") == "analog" else 1.4) if KOKORO else "[0]highpass=f=140,lowpass=f=5200,acompressor=threshold=0.05:ratio=4,aecho=0.8:0.6:70|140:0.28|0.14,volume=1.5[v];")
_ent = ["silbido.wav"] * HAY_SILB + ["reales.wav"] * (_REAL is not None); _k = 2 + len(_ent); _st = "aformat=channel_layouts=stereo" if _REAL is not None else "anull"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "voice_raw.wav", "-i", "music.wav", *[x for f in _ent for x in ("-i", f)], "-filter_complex",
                VF + "[1]volume=%.2f[m];" % STORY.get("bed_gain", 0.4 if STORY.get("style") == "analog" else 0.8) +
                "".join("%s%s,aresample=48000[e%d];" % (q, _st, z) for z, q in enumerate(["[v]", "[m]"] + ["[%d]" % (2 + z) for z in range(len(_ent))])) * (_REAL is not None) +
                ("".join("[e%d]" % z for z in range(_k)) if _REAL is not None else "[v][m]" + "[2]" * HAY_SILB) +
                "amix=inputs=%d:normalize=0,afade=t=out:st=%.2f:d=%.2f,alimiter=limit=0.95[a]" % (_k, TOTAL - (0.03 if STORY.get("hard_cut") else 0.4), 0.03 if STORY.get("hard_cut") else 0.4),
                "-map", "[a]", "-ar", "44100", "audio.wav"], check=True)

# --- subtitle chunks ---
DEBILES = set('a al con de del el en la las le lo los me mi mis no por que se si su sus te tu un una y'.split())
chunks = []  # (line, [(word,start,end)...])
for li, wt in enumerate(wtimes):
    cur = []
    for w in wt:
        if cur and sum(len(x[0]) + 1 for x in cur) + len(w[0]) > 12:
            tail_ = []
            while len(cur) > 1 and cur[-1][0].lower() in DEBILES: tail_.insert(0, cur.pop())   # "la/el/de/lo..." pasan al bloque siguiente
            chunks.append((li, cur)); cur = tail_
        cur.append(w)
        if (len(cur) >= 3 and w[0].lower() not in DEBILES) or w[0].endswith((".", "?", ":", "…", "!", ",")):
            chunks.append((li, cur)); cur = []
    if cur: chunks.append((li, cur))
if os.environ.get("SOLO_TIEMPOS"):   # ver bloques y tiempos sin renderizar
    for li, cw in chunks: print("%6.2f  %s" % (starts[li] + cw[0][1], " ".join(w[0] for w in cw)))
    raise SystemExit
CH = [(li, [(w, starts[li] + s, starts[li] + e) for w, s, e in cw]) for li, cw in chunks]

F_SUB = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Black.otf", 84)
F_SUB_S = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Black.otf", 70)

def draw_sub(img, T):
    cur = None
    for li, cw in CH:
        if cw[0][1] - 0.02 <= T <= cw[-1][2] + 0.18:
            cur = cw
    if cur is None: return img
    t0 = cur[0][1]
    age = T - t0
    sc = 0.82 + 0.18 * spring(age, 3.2, 9.0) if age >= 0 else 0.82   # resorte con overshoot suave
    slide = 26 * (1 - out_back(age / 0.22)) if age >= 0 else 26
    words = [w.upper() for w, _, _ in cur]
    font = F_SUB if sum(len(w) for w in words) < 17 else F_SUB_S
    layer = Image.new("RGBA", (W, 380), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    spw = d.textlength(" ", font=font)
    rows = [[]]; cur_w = 0
    for w in words:   # corte de linea voraz (hasta 3 filas, nunca se sale del cuadro)
        ww = d.textlength(w, font=font)
        if rows[-1] and cur_w + spw + ww > W - 80:
            rows.append([]); cur_w = 0
        cur_w += (spw if rows[-1] else 0) + ww; rows[-1].append(w)
    d.rounded_rectangle([30, 0, W - 30, 40 + len(rows) * 100 + 20], radius=40, fill=(0, 0, 0, 175))   # franja oscura: contraste del subtitulo
    KW = set(k.upper() for k in STORY.get("keywords", []))
    act = max([i for i, (_, s, _) in enumerate(cur) if T >= s] or [0])
    idx = 0
    y0 = 40 if len(rows) < 3 else 10
    for ri, row in enumerate(rows):
        rw = sum(d.textlength(w, font=font) for w in row) + spw * (len(row) - 1)
        x = (W - rw) / 2; y = y0 + ri * 100
        for w in row:
            wc = "".join(ch for ch in w if ch.isalpha())
            col = (255, 70, 60, 255) if wc in KW else ((255, 224, 40, 255) if idx == act else (255, 255, 255, 255))
            d.text((x + 5, y + 7), w, font=font, fill=(0, 0, 0, 170), stroke_width=9, stroke_fill=(0, 0, 0, 170))
            d.text((x, y), w, font=font, fill=col, stroke_width=9, stroke_fill=(10, 8, 12, 255))
            x += d.textlength(w, font=font) + spw; idx += 1
    ln = layer.size
    layer = layer.resize((int(ln[0] * sc), int(ln[1] * sc)), Image.BICUBIC)
    cy = next((c for a, b, c in STORY.get("sub_cy_t", []) if a <= T < b), SUB_CY)   # sub_cy_t: [[desde, hasta, cy]] mueve el subtitulo en ese tramo
    img.paste(layer, (int((W - layer.size[0]) / 2), int(cy - layer.size[1] / 2 + slide)), layer)
    return img

# --- post fx ---
yy, xx = np.mgrid[0:H, 0:W]
VIGN = (1 - 0.55 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.1).clip(0.25, 1)[..., None]
GRAIN = [np.random.randn(H, W, 1) * 9 for _ in range(6)]
dust = [(random.random() * W, random.random() * H, random.random() * 2 + 0.6, random.random() * 6) for _ in range(60)]

def post(img, T, lt, scene, idx):
    # camara: empuje con ease-out (nunca lineal) + golpe de entrada con anticipacion/overshoot + handheld continuo
    punch = 0.0 if idx == 0 else 0.07 * (1 - anticipate(lt, 0.5, 0.10))          # entra encima y se asienta con rebote
    push = 0.05 * out_cubic(lt / 3.0) + 0.02 * in_out_cubic(lt / 6.0)
    if STORY.get("directed"):
        punch = 0.0 if lt > 0.4 else 0.02 * (1 - lt / 0.4); push = 0.0
        z = 1.03 + punch
    else:
        z = 1.10 + push + punch + (0.06 if scene == "shadow" else 0) * out_cubic(lt / 2.5)
    z += 0.02 * max(0, 1 - lt / 0.6) * (1 if idx == SCARE else 0)                  # sacudida de susto
    cw, ch = W / z, H / z
    _h = getattr(__import__('scenes_extra2'), 'HAND', 1.0) if STORY.get('directed') else 1.0
    ox = (W - cw) / 2 + _h * (14 * handheld(T, idx) + 8 * breathe(T, 5.0, idx))
    oy = (H - ch) / 2 + _h * (12 * handheld(T + 7, idx * 1.3) + 6 * breathe(T, 3.7, idx))
    ox = min(max(ox, 0), W - cw); oy = min(max(oy, 0), H - ch)
    img = img.resize((W, H), Image.BICUBIC, box=(ox, oy, ox + cw, oy + ch))
    d = ImageDraw.Draw(img, "RGBA")
    # dust / embers
    for x, y, s, ph_ in dust:
        px = (x + 20 * math.sin(T * 0.7 + ph_) + T * 8 * s) % W
        py = (y - T * 14 * s) % H
        a = int(60 + 50 * math.sin(T * 2 + ph_))
        d.ellipse([px, py, px + s * 1.6, py + s * 1.6], fill=(255, 235, 200, a))
    a = np.asarray(img).astype(np.float32)
    # bloom
    small = img.resize((W // 6, H // 6), Image.BILINEAR)
    bright = np.asarray(small).astype(np.float32)
    bright = np.clip(bright - (185 if STORY.get('directed') else 90), 0, 255) * (1.2 if STORY.get('directed') else 2.2)
    bl = Image.fromarray(np.clip(bright, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)).resize((W, H), Image.BICUBIC)
    a = 255 - (255 - a) * (255 - np.asarray(bl).astype(np.float32) * (0.35 if STORY.get('directed') else 0.9)) / 255  # screen
    # grade: cool shadows, warm highlights
    lum = a.mean(axis=2, keepdims=True) / 255
    a = a * np.array([0.96, 1.0, 1.08]) * (1 - lum) + a * np.array([1.08, 1.0, 0.9]) * lum
    a = a * VIGN * 1.3 + 6 + (0 if STORY.get('style') == 'flatglow' else GRAIN[int(T * FPS) % 6])   # flatglow: sin grano (se posteriza en motas)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def glitch(img, amt):
    a = np.asarray(img).copy()
    sh = int(amt)
    a[..., 0] = np.roll(a[..., 0], sh, axis=1)
    a[..., 2] = np.roll(a[..., 2], -sh, axis=1)
    for _ in range(6):
        y = random.randint(0, H - 40); h = random.randint(8, 40)
        a[y:y + h] = np.roll(a[y:y + h], random.randint(-40, 40), axis=1)
    return Image.fromarray(a)

BLACK = Image.new("RGB", (W, H), (0, 0, 0))
F_T = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Black.otf", 74)
nfr = int(TOTAL * FPS)
os.makedirs("frames2", exist_ok=True)
def render_frame(f):
    T = f / FPS
    idx = 0
    for i in range(len(LINES)):
        if T >= starts[i] - 0.3: idx = i
    lt = max(0, T - (starts[idx] - 0.3))
    scene = SCENES[idx]; kk = 0
    import scenes_extra2 as _se2
    _se2.SHOT_DUR = max(0.8, ((starts[idx + 1] - 0.3) if idx + 1 < len(starts) else TOTAL) - (starts[idx] - 0.3))
    _off = 0.3 if starts[idx] >= 0.3 else starts[idx]
    _se2.WT = [w[1] + _off for w in wtimes[idx]]   # segundo de cada palabra dentro de la toma
    if '+' in scene:   # corte intra-linea: 'a+b' cambia de escena a mitad de la linea
        parts = scene.split('+')
        end = (starts[idx + 1] - 0.3) if idx + 1 < len(starts) else TOTAL
        seg = (end - (starts[idx] - 0.3)) / len(parts)
        k = min(len(parts) - 1, int(lt / seg))
        _lt0 = T - (starts[idx] - 0.3); _t0 = k * seg; _sd = seg
        if STORY.get("cuts") and len(STORY["cuts"][idx]) == len(parts):   # cortes dirigidos por palabra
            _wt = wtimes[idx]
            _b = [(starts[idx] - 0.3) if j == 0 else (starts[idx] + _wt[min(c, len(_wt) - 1)][1]) for j, c in enumerate(STORY["cuts"][idx])]
            _e = _b + [end]
            k = max([j for j in range(len(parts)) if T >= _b[j]] or [0])
            _t0 = _b[k] - (starts[idx] - 0.3); _sd = _e[k + 1] - _b[k]
        scene, lt = parts[k], _lt0 - _t0; kk = k; _se2.SHOT_DUR = max(0.8, _sd); _se2.WT = [w - _t0 for w in _se2.WT]
    if idx == 0 and kk == 0: _se2.SHOT_DUR = 1.6   # empuje rapido al arranque (gancho dinamico)
    # second "kitchen" line gets a different look: reuse scene but different time offset
    img = draw_scene(scene, lt + (3 if (idx % 3 == 2 and not scene.startswith('img_')) else 0), T)
    img = post(img, T, lt, scene, idx)
    if STORY.get('style') == 'analog':
        from scenes_analog import analog
        img = analog(img, T, lt, idx, SCARE, STORY.get('osd_time'), STORY.get('osd_label', 'REC'))
    if STORY.get('style') == 'flatglow':
        from scenes_flatglow import flatglow
        img = flatglow(img, T, lt, idx, SCARE)
    # cut transition: quick glitch + flash
    if lt < 0.2 and (idx > 0 or kk > 0) and not STORY.get('directed'):   # en 'directed' corte limpio: el glitch partia a los personajes
        img = glitch(img, (14 if (idx == SCARE and kk == 0) else 5) * (1 - lt / 0.2))
    if idx == SCARE and kk == 0 and lt < 0.5 and not STORY.get('directed'):
        k = max(0, 1 - lt / 0.5)
        img = Image.blend(img, Image.new("RGB", (W, H), (255, 255, 255)), 0.5 * k * (1 if int(lt * 24) % 2 == 0 else 0.4))
    if idx == SCARE and kk == 0 and 1.0 < lt < 1.15 and not STORY.get('directed'):
        img = glitch(img, 10)
    # fades
    fi = 1 if STORY.get('hard_cut') else min(1, f / (FPS * 0.35), (TOTAL - T) / 0.4)
    if fi < 1: img = Image.blend(BLACK, img, max(0, fi))
    # hook title (first 2.2 s)
    if T < 1.9:
        d = ImageDraw.Draw(img, "RGBA")
        a = int(255 * min(1, (1.9 - T) / 0.3)) if T < 1.9 else 0
        for j, txt in enumerate(HOOK):
            tt0 = T - 0.10 * j                                   # palabras escalonadas
            e = anticipate(tt0, 0.3, 0.10)                       # entra con overshoot
            ex = in_back((tt0 - 1.55) / 0.35) if tt0 > 1.55 else 0 # sale con anticipacion
            fs = int(86 * (1.0 + 0.55 * (1 if j == len(HOOK) - 1 else 0.0)) * (0.55 + 0.45 * clamp(e, 0, 1.15)))
            fnt = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Black.otf", max(20, fs))
            tw = d.textlength(txt, font=fnt)
            if tw > 560:
                fs = int(fs * 560 / tw); fnt = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Black.otf", max(20, fs)); tw = d.textlength(txt, font=fnt)
            yy_ = 200 + j * 100 + 40 * (1 - clamp(e, 0, 1.2)) - 50 * ex
            col = (255, 255, 255, a) if j < len(HOOK) - 1 else (235, 30, 45, a)   # contraste: palabra clave en rojo, grande
            d.text(((W - tw) / 2, yy_), txt, font=fnt, fill=col, stroke_width=9, stroke_fill=(0, 0, 0, a))
    img = draw_sub(img, T)
    img.save(f"frames2/f{f:05d}.png", compress_level=1)

import multiprocessing as mp
if __name__ == '__main__':
    with mp.get_context('fork').Pool(4) as pool:
        # RANGE="6-12,22-25" (segundos): re-renderiza solo ese tramo si WORK ya tiene todos los cuadros de un render previo
        _r = os.environ.get("RANGE"); _fs = range(nfr)
        if _r:
            if len([x for x in os.listdir("frames2") if x.endswith(".png")]) != nfr: raise SystemExit("RANGE: faltan cuadros previos en WORK, hacer render completo")
            _fs = sorted({f for q in _r.split(",") for a, z in [map(float, q.split("-"))] for f in range(max(0, int(a * FPS)), min(nfr, int(z * FPS) + 1))})
        for _ in pool.imap_unordered(render_frame, _fs, chunksize=6): pass
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", "frames2/f%05d.png", "-i", "audio.wav",
                "-vf", "scale=1080:1920:flags=lanczos,unsharp=5:5:0.6", "-c:v", "libx264", "-preset", "medium", "-crf", "27", "-maxrate", "5M", "-bufsize", "10M", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-shortest", OUTNAME], check=True)
print("ok")

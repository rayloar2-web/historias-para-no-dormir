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
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-af", "atempo=%s" % STORY.get("tempo_linea", {}).get(str(i), STORY.get("voice_tempo", 0.9)), "-ar", "24000", "-ac", "1", f"l{i}.wav"], check=True)
        d, _vz = _voz.voz_segmentos(f"l{i}.wav", STORY.get("max_pause", {}).get(str(i)))
        durs.append(d); wtimes.append(_voz.alinear(words, _vz, d)); continue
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
for i in range(len(LINES)):
    with wave.open(f"l{i}.wav") as w:
        nf = w.getnframes(); sr = w.getframerate()
        raw = np.frombuffer(w.readframes(nf), dtype="<i2").astype(float) / 32768
    raw = np.interp(np.arange(int(nf * SR / sr)) * sr / SR, np.arange(nf), raw)
    o = int(starts[i] * SR); voice[o:o + len(raw)] += raw[: n - o]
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
def wr(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
# --- cues puntuales por (linea, palabra): se suman a music compensando bed_gain ---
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
for _c in STORY.get("cues", []):
    _wt = wtimes[_c["line"]]; _w = _wt[min(_c.get("word", 0), len(_wt) - 1)]
    _cue(_c["type"], starts[_c["line"]] + _w[1] + _c.get("dt", 0.0), _c.get("gain", 0.3))
wr("voice_raw.wav", voice * 0.95); wr("music.wav", music * 0.9)
SOFT = STORY.get("audio") == "soft"
VF_SOFT = "[0]highpass=f=70,lowpass=f=7800,equalizer=f=3500:t=q:w=1.2:g=-3,acompressor=threshold=0.08:ratio=2,volume=%s[v];" % STORY.get("voice_gain", 1.5)
VF = VF_SOFT if SOFT else ("[0]highpass=f=90,lowpass=f=9000,acompressor=threshold=0.05:ratio=3,aecho=0.8:0.7:90:0.18,volume=%s[v];" % STORY.get("voice_gain", 1.7 if STORY.get("style") == "analog" else 1.4) if KOKORO else "[0]highpass=f=140,lowpass=f=5200,acompressor=threshold=0.05:ratio=4,aecho=0.8:0.6:70|140:0.28|0.14,volume=1.5[v];")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "voice_raw.wav", "-i", "music.wav", "-filter_complex",
                VF +
                "[1]volume=%.2f[m];[v][m]amix=inputs=2:normalize=0,afade=t=out:st=%.2f:d=%.2f,alimiter=limit=0.95[a]" % (STORY.get("bed_gain", 0.4 if STORY.get("style") == "analog" else 0.8), TOTAL - (0.03 if STORY.get("hard_cut") else 0.4), 0.03 if STORY.get("hard_cut") else 0.4),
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

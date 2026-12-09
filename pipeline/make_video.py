import subprocess, math, random, os, wave, struct
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 720, 1280, 24
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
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
BG.update(EXTRA_BG)
def draw_scene(name, lt, T):
    return EXTRA[name](lt, T) if name in EXTRA else _base_draw(name, lt, T)

STORY = json.load(open(STORY_PATH))
LINES = STORY["lines"]; SCENES = STORY["scenes"]; HOOK = STORY["hook"]; OUTNAME = OUT_PATH
SPEED = 150
SCARE = STORY.get("scare_line", 5)

# Voz: Kokoro (neuronal, gratis) si hay modelo; si no, espeak-ng.
# Variables: KOKORO_DIR (carpeta con k.onnx y v.bin), KOKORO_LIB (paquetes), KOKORO_VOICE (default em_alex)
KDIR = os.environ.get("KOKORO_DIR")
KOKORO = None
if KDIR and os.path.exists(os.path.join(KDIR, "k.onnx")):
    if os.environ.get("KOKORO_LIB"): sys.path.insert(0, os.environ["KOKORO_LIB"])
    from kokoro_onnx import Kokoro
    import soundfile as sf
    KOKORO = Kokoro(os.path.join(KDIR, "k.onnx"), os.path.join(KDIR, "v.bin"))
    KVOICE = os.environ.get("KOKORO_VOICE", "em_alex")

def synth(text, path):
    if KOKORO:
        s, sr_ = KOKORO.create(text, voice=KVOICE, speed=0.92, lang="es")
        sf.write(path, s, sr_, subtype="PCM_16")
        return len(s) / sr_
    subprocess.run(["espeak-ng", "-v", "es-419", "-s", str(SPEED), "-p", "30", "-w", path, text], check=True)
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate()

# --- voice + exact-ish word timings (prefix synthesis) ---
durs, wtimes = [], []
for i, t in enumerate(LINES):
    d = synth(t, f"l{i}.wav"); durs.append(d)
    words = t.split()
    ends = []
    for k in range(len(words)):
        ends.append(synth(" ".join(words[:k + 1]), "p.wav"))
    ends = [e * d / ends[-1] for e in ends]
    starts_w = [0.0] + ends[:-1]
    wtimes.append(list(zip(words, starts_w, ends)))
PAD = 0.45
starts, t = [], 0.5
for d in durs:
    starts.append(t); t += d + PAD
TOTAL = t + 0.4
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
def wr(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
wr("voice_raw.wav", voice * 0.95); wr("music.wav", music * 0.9)
VF = ("[0]highpass=f=90,lowpass=f=9000,acompressor=threshold=0.05:ratio=3,aecho=0.8:0.7:90:0.18,volume=1.4[v];" if KOKORO else "[0]highpass=f=140,lowpass=f=5200,acompressor=threshold=0.05:ratio=4,aecho=0.8:0.6:70|140:0.28|0.14,volume=1.5[v];")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "voice_raw.wav", "-i", "music.wav", "-filter_complex",
                VF +
                "[1]volume=1.0[m];[v][m]amix=inputs=2:normalize=0,afade=t=out:st=%.2f:d=0.4,alimiter=limit=0.95[a]" % (TOTAL - 0.4),
                "-map", "[a]", "-ar", "44100", "audio.wav"], check=True)

# --- subtitle chunks ---
chunks = []  # (line, [(word,start,end)...])
for li, wt in enumerate(wtimes):
    cur = []
    for w in wt:
        if cur and sum(len(x[0]) + 1 for x in cur) + len(w[0]) > 12:
            chunks.append((li, cur)); cur = []
        cur.append(w)
        if len(cur) >= 3 or w[0].endswith((".", "?", ":", "…", "!", ",")):
            chunks.append((li, cur)); cur = []
    if cur: chunks.append((li, cur))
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
    sc = 1.0 + 0.16 * math.exp(-age * 14) * math.cos(age * 22) if age >= 0 else 0.9
    words = [w.upper() for w, _, _ in cur]
    font = F_SUB if sum(len(w) for w in words) < 17 else F_SUB_S
    layer = Image.new("RGBA", (W, 260), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    spw = d.textlength(" ", font=font)
    widths = [d.textlength(w, font=font) for w in words]
    total = sum(widths) + spw * (len(words) - 1)
    if total > W - 60:  # wrap into 2 lines
        rows = [words[:len(words) // 2 + 1], words[len(words) // 2 + 1:]] if len(words) > 1 else [words]
    else:
        rows = [words]
    act = max([i for i, (_, s, _) in enumerate(cur) if T >= s] or [0])
    idx = 0
    for ri, row in enumerate(rows):
        rw = sum(d.textlength(w, font=font) for w in row) + spw * (len(row) - 1)
        x = (W - rw) / 2; y = 40 + ri * 100
        for w in row:
            col = (255, 224, 40, 255) if idx == act else (255, 255, 255, 255)
            d.text((x + 5, y + 7), w, font=font, fill=(0, 0, 0, 170), stroke_width=9, stroke_fill=(0, 0, 0, 170))
            d.text((x, y), w, font=font, fill=col, stroke_width=9, stroke_fill=(10, 8, 12, 255))
            x += d.textlength(w, font=font) + spw; idx += 1
    ln = layer.size
    layer = layer.resize((int(ln[0] * sc), int(ln[1] * sc)), Image.BICUBIC)
    cy = 790
    img.paste(layer, (int((W - layer.size[0]) / 2), int(cy - layer.size[1] / 2)), layer)
    return img

# --- post fx ---
yy, xx = np.mgrid[0:H, 0:W]
VIGN = (1 - 0.55 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.1).clip(0.25, 1)[..., None]
GRAIN = [np.random.randn(H, W, 1) * 9 for _ in range(6)]
dust = [(random.random() * W, random.random() * H, random.random() * 2 + 0.6, random.random() * 6) for _ in range(60)]

def post(img, T, lt, scene, idx):
    # camera: slow push-in + drift
    z = 1.08 + 0.014 * lt + (0.06 if scene == "shadow" else 0) * min(1, lt / 2.5)
    cw, ch = W / z, H / z
    ox = (W - cw) / 2 + 12 * math.sin(T * 0.6 + idx)
    oy = (H - ch) / 2 + 10 * math.cos(T * 0.5 + idx)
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
    bright = np.clip(bright - 90, 0, 255) * 2.2
    bl = Image.fromarray(np.clip(bright, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)).resize((W, H), Image.BICUBIC)
    a = 255 - (255 - a) * (255 - np.asarray(bl).astype(np.float32) * 0.9) / 255  # screen
    # grade: cool shadows, warm highlights
    lum = a.mean(axis=2, keepdims=True) / 255
    a = a * np.array([0.96, 1.0, 1.08]) * (1 - lum) + a * np.array([1.08, 1.0, 0.9]) * lum
    a = a * VIGN * 1.3 + 6 + GRAIN[int(T * FPS) % 6]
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
for f in range(nfr):
    T = f / FPS
    idx = 0
    for i in range(len(LINES)):
        if T >= starts[i] - 0.3: idx = i
    lt = max(0, T - (starts[idx] - 0.3))
    scene = SCENES[idx]
    # second "kitchen" line gets a different look: reuse scene but different time offset
    img = draw_scene(scene, lt + 3 * (idx % 3 == 2), T)
    img = post(img, T, lt, scene, idx)
    # cut transition: quick glitch + flash
    if lt < 0.2 and idx > 0:
        img = glitch(img, 14 * (1 - lt / 0.2))
    if idx == SCARE and lt < 0.5:
        k = max(0, 1 - lt / 0.5)
        img = Image.blend(img, Image.new("RGB", (W, H), (255, 255, 255)), 0.5 * k * (1 if int(lt * 24) % 2 == 0 else 0.4))
    if idx == SCARE and 1.0 < lt < 1.15:
        img = glitch(img, 10)
    # fades
    fi = min(1, f / (FPS * 0.35), (TOTAL - T) / 0.4)
    if fi < 1: img = Image.blend(BLACK, img, max(0, fi))
    # hook title (first 2.2 s)
    if T < 2.4:
        d = ImageDraw.Draw(img, "RGBA")
        a = int(255 * min(1, T / 0.25, (2.4 - T) / 0.4))
        for j, txt in enumerate(HOOK):
            tw = d.textlength(txt, font=F_T)
            d.text(((W - tw) / 2, 200 + j * 90), txt, font=F_T, fill=(235, 30, 45, a), stroke_width=7, stroke_fill=(0, 0, 0, a))
    img = draw_sub(img, T)
    img.save(f"frames2/f{f:05d}.png")

subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", "frames2/f%05d.png", "-i", "audio.wav",
                "-vf", "scale=1080:1920:flags=lanczos,unsharp=5:5:0.6", "-c:v", "libx264", "-preset", "medium", "-crf", "27", "-maxrate", "5M", "-bufsize", "10M", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-shortest", OUTNAME], check=True)
print("ok")

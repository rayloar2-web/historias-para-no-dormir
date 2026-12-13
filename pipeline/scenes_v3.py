"""Escenas v3: capas con paralaje, niebla volumétrica, lluvia, relámpagos, luz de faros y
figuras suavizadas (dibujadas a 2x y reducidas). Reemplaza road/forest de scenes_extra."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from motion import out_cubic, in_out_cubic, out_back

W, H = 720, 1280
_r = random.Random(21)
_nr = np.random.RandomState(21)


def _noise(w, h, cells, octaves=4):
    """Ruido tipo nubes (fbm) en [0,1], tamaño w x h, hecho con grillas escaladas."""
    out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(octaves):
        c = max(2, cells * (2 ** o))
        g = (_nr.rand(max(2, int(c * h / w)), c) * 255).astype(np.uint8)
        im = Image.fromarray(g).resize((w, h), Image.BICUBIC)
        out += np.asarray(im, np.float32) / 255 * amp; tot += amp; amp *= 0.5
    return out / tot


FOG_TEX = _noise(W * 2, 700, 5)            # niebla ancha (scrollea)
CLOUD_TEX = _noise(W * 2, 560, 4, 5)
ASPH = (_noise(W, 520, 90, 2) - 0.5) * 14   # grano de asfalto
yy, xx = np.mgrid[0:H, 0:W]


def vgrad_np(top, bot, y0=0, y1=H):
    f = np.clip((yy - y0) / max(1, (y1 - y0)), 0, 1)[..., None].astype(np.float32)
    return np.array(top, np.float32) * (1 - f) + np.array(bot, np.float32) * f


def glow(a, cx, cy, r, col, k=1.0, sx=1.0, sy=1.0):
    """Suma una luz radial suave (aditiva)."""
    x0, x1 = int(max(0, cx - r * sx)), int(min(W, cx + r * sx))
    y0, y1 = int(max(0, cy - r * sy)), int(min(H, cy + r * sy))
    if x1 <= x0 or y1 <= y0: return
    gx = (xx[y0:y1, x0:x1] - cx) / (r * sx); gy = (yy[y0:y1, x0:x1] - cy) / (r * sy)
    f = np.clip(1 - np.sqrt(gx * gx + gy * gy), 0, 1) ** 2 * k
    a[y0:y1, x0:x1] += f[..., None] * np.array(col, np.float32)


def fog(a, T, y0, y1, col, k, speed=6, off=0):
    h = y1 - y0
    sx = int((T * speed + off) % W)
    tex = FOG_TEX[:h, sx:sx + W] if h <= FOG_TEX.shape[0] else FOG_TEX[:, sx:sx + W]
    h = tex.shape[0]
    fade = np.sin(np.linspace(0, math.pi, h))[:, None]
    m = np.clip((tex - 0.35) * 2.0, 0, 1) * fade * k
    a[y0:y0 + h] = a[y0:y0 + h] * (1 - m[..., None]) + np.array(col, np.float32) * m[..., None]


def ridge(seed, base, amp, step=6, ph=0.0):
    r = random.Random(seed); p = [r.random() * 6 for _ in range(4)]
    xs = list(range(-10, W + 20, step))
    return [(x, base - amp * (0.5 + 0.28 * math.sin(x / 90 + p[0] + ph) + 0.2 * math.sin(x / 41 + p[1])
                            + 0.12 * math.sin(x / 17 + p[2]))) for x in xs]


def pines(d, seed, base, hmin, hmax, col, n, sway=0.0, S=1):
    r = random.Random(seed)
    for _ in range(n):
        x = r.uniform(-30, W + 30) * S; h = r.uniform(hmin, hmax) * S; w = h * r.uniform(0.28, 0.4)
        sw = sway * h * 0.04
        pts = [(x + sw, base - h)]
        tiers = 6
        for t in range(1, tiers + 1):
            y = base - h + h * t / tiers * 0.92; ww = w * (t / tiers) * 0.5
            pts_l = (x - ww + sw * (1 - t / tiers), y); pts_r = (x + ww + sw * (1 - t / tiers), y)
            if t % 2: pts.insert(0, pts_l); pts.append(pts_r)
            else: pts.insert(0, (pts_l[0] + ww * 0.45, y - h * 0.03)); pts.append((pts_r[0] - ww * 0.45, y - h * 0.03))
        d.polygon([(x - w * 0.5, base)] + pts + [(x + w * 0.5, base)], fill=col)


def girl(scale, T, wrong=0.0, col=(226, 226, 236)):
    """Chica de vestido largo y pelo largo (RGBA, ancla en los pies abajo-centro)."""
    S = 2
    cw, ch = int(260 * S), int(520 * S)
    im = Image.new("RGBA", (cw, ch), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx = cw // 2; sw = math.sin(T * 1.6) * 4 * S
    # vestido (trapecio con borde ondulado)
    top = 190 * S; bot = ch - 20 * S
    pts = [(cx - 26 * S, top), (cx + 26 * S, top)]
    for i in range(0, 11):
        t = i / 10; x = cx + 70 * S - t * 140 * S
        pts.append((x + math.sin(T * 2 + i) * 3 * S, bot + math.sin(T * 3 + i * 1.7) * 6 * S))
    d.polygon(pts, fill=col + (255,))
    # pelo largo detrás (oscuro) con ondulación
    hair = [(cx - 40 * S, 120 * S), (cx + 40 * S, 120 * S)]
    for i in range(7):
        t = i / 6; y = 150 * S + t * 120 * S
        hair.append((cx + (44 + 10 * t) * S + math.sin(T * 1.8 + t * 3) * 7 * S * t + sw * t, y))
    for i in range(7):
        t = 1 - i / 6; y = 150 * S + t * 120 * S
        hair.append((cx - (44 + 10 * t) * S + math.sin(T * 1.8 + t * 3 + 1) * 7 * S * t + sw * t, y))
    d.polygon(hair, fill=(12, 10, 14, 255))
    # cuello + cara
    d.rectangle([cx - 8 * S, 165 * S, cx + 8 * S, 195 * S], fill=(206, 200, 204, 255))
    d.ellipse([cx - 30 * S, 100 * S, cx + 30 * S, 178 * S], fill=(214, 208, 212, 255))
    d.pieslice([cx - 36 * S, 92 * S, cx + 36 * S, 160 * S], 180, 360, fill=(12, 10, 14, 255))  # flequillo
    # brazos
    d.line([(cx - 24 * S, 205 * S), (cx - 44 * S, 300 * S)], fill=col + (255,), width=10 * S)
    d.line([(cx + 24 * S, 205 * S), (cx + 54 * S, 150 * S + math.sin(T * 3) * 6 * S)], fill=col + (255,), width=10 * S)
    # ojos: oscuros; con 'wrong' se vuelven rojos y brillan
    for ex in (-11, 11):
        c = (20, 16, 20, 255) if wrong < 0.2 else (255, 40, 30, 255)
        d.ellipse([cx + (ex - 5) * S, 132 * S, cx + (ex + 5) * S, 144 * S], fill=c)
    if wrong > 0.5:
        d.arc([cx - 16 * S, 148 * S, cx + 16 * S, 168 * S], 10, 170, fill=(30, 0, 0, 255), width=3 * S)
    return im.resize((int(cw * scale / S), int(ch * scale / S)), Image.LANCZOS)


def _rain(a, T, n=140, speed=1.4, k=0.35):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    r = random.Random(3)
    for i in range(n):
        x = r.uniform(0, W); y0 = r.uniform(0, H); L = r.uniform(30, 70); v = r.uniform(900, 1400) * speed
        y = (y0 + T * v) % (H + 100) - 50; xo = x - y * 0.15
        d.line([(xo % W, y), (xo % W - 6, y + L)], fill=(190, 205, 225, int(70 * k * 2)), width=1)
    arr = np.asarray(im, np.float32)
    a += arr[..., :3] * (arr[..., 3:4] / 255)


def lightning(T, seed_t=7.0):
    ph = (T % seed_t)
    for t0, dur in ((1.0, 0.12), (1.22, 0.08), (3.4, 0.15)):
        if t0 < ph < t0 + dur: return 1 - (ph - t0) / dur
    return 0.0


def road(lt, T, eyes_after=3.0, approach=4.0, rain=True, girl_on=True):
    a = vgrad_np((3, 5, 14), (22, 26, 48), 0, 640)
    # nubes con luz de luna
    cs = int((T * 5) % W)
    cl = CLOUD_TEX[:, cs:cs + W]
    a[:560] += (np.clip(cl - 0.45, 0, 1)[..., None] * np.array([40, 48, 70], np.float32)) * np.linspace(1, 0.2, 560)[:, None, None]
    glow(a, 540, 170, 260, (150, 165, 210), 0.55)
    glow(a, 540, 170, 70, (235, 240, 255), 1.1)
    L = lightning(T)
    if L: a += L * np.array([70, 80, 110], np.float32) * np.linspace(1, 0.3, H)[:, None, None]
    # montañas lejanas + niebla entre capas
    hy = 640
    def paint(poly_fn, col, parallax):
        nonlocal a
        m = Image.new("L", (W, H), 0); dd = ImageDraw.Draw(m); poly_fn(dd)
        mk = (np.asarray(m, np.float32) / 255)[..., None]
        a = a * (1 - mk) + np.array(col, np.float32) * mk
    paint(lambda dd: dd.polygon(ridge(1, hy - 50, 150, 8, T * 0.02) + [(W + 10, hy), (-10, hy)], fill=255), (14, 18, 34), 0)
    fog(a, T, hy - 160, hy + 10, (40, 50, 80), 0.55, 4)
    paint(lambda dd: dd.polygon(ridge(2, hy - 10, 110, 8) + [(W + 10, hy), (-10, hy)], fill=255), (8, 11, 22), 0)
    fog(a, T, hy - 120, hy + 10, (34, 44, 70), 0.5, 7, 300)
    paint(lambda dd: pines(dd, 4, hy + 6, 90, 170, 255, 22, math.sin(T * 0.9)), (4, 6, 12), 0)
    # suelo
    a[hy:] = np.array([8, 9, 13], np.float32)
    # camino en perspectiva con asfalto húmedo
    m = Image.new("L", (W, H), 0); dd = ImageDraw.Draw(m)
    dd.polygon([(W * 0.47, hy), (W * 0.53, hy), (W * 1.25, H), (-W * 0.25, H)], fill=255)
    mk = (np.asarray(m, np.float32) / 255)[..., None]
    fy = np.clip((yy - hy) / (H - hy), 0, 1)[..., None].astype(np.float32)
    road_col = np.array([22, 24, 32], np.float32) + fy * np.array([14, 14, 18], np.float32)
    tex = np.zeros((H, W, 1), np.float32); tex[hy:hy + 520] = ASPH[:H - hy, :, None] * fy[hy:hy + 520]
    a = a * (1 - mk) + (road_col + tex) * mk
    # líneas: borde y discontinua moviéndose hacia la cámara
    im2 = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d2 = ImageDraw.Draw(im2)
    for k in range(14):
        f = ((k / 14) + (T * 0.55) % 1.0 / 14) % 1.0
        f2 = f ** 2.2
        y = hy + (H - hy) * f2; wd = 3 + 28 * f2; hh = 5 + 90 * f2
        d2.polygon([(W / 2 - wd / 2, y), (W / 2 + wd / 2, y), (W / 2 + wd / 2 * 1.04, y + hh), (W / 2 - wd / 2 * 1.04, y + hh)],
                   fill=(236, 226, 170, int(70 + 170 * f)))
    for sgn in (-1, 1):
        d2.line([(W / 2 + sgn * W * 0.035, hy), (W / 2 + sgn * W * 0.72, H)], fill=(200, 200, 205, 90), width=3)
    ar = np.asarray(im2, np.float32); a = a * (1 - ar[..., 3:4] / 255) + ar[..., :3] * (ar[..., 3:4] / 255)
    # luz de faros + reflejo en mojado
    fl = 0.85 + 0.15 * math.sin(T * 40) * (1 if int(T * 7) % 9 == 0 else 0.2)
    cone = Image.new("L", (W, H), 0); dc = ImageDraw.Draw(cone)
    dc.polygon([(W * 0.42, hy + 4), (W * 0.58, hy + 4), (W * 1.0, H), (W * 0.0, H)], fill=int(70 * fl))
    cone = cone.filter(ImageFilter.GaussianBlur(26))
    a += (np.asarray(cone, np.float32) / 255 * 255)[..., None] * np.array([1.0, 0.95, 0.78], np.float32) * 0.55
    glow(a, W / 2, hy + 10, 200, (255, 240, 200), 0.5 * fl, 1.6, 0.5)
    # figura: se acerca con el auto
    appr = in_out_cubic(lt / approach)       # aproximacion con aceleracion/frenado, no lineal
    sc = 0.55 + 0.55 * appr; fx = 400 + 80 * appr; fyb = hy + 40 + 300 * appr ** 1.4
    g = girl(sc, T, wrong=1.0 if lt > eyes_after else 0.0)
    if not girl_on: g = Image.new('RGBA', (2, 2), (0, 0, 0, 0))
    elif True: glow(a, fx, fyb - 160 * sc, 190 * sc, (180, 195, 235), 0.4)        # contraluz fantasmal
    layer = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert("RGBA")
    layer.alpha_composite(g, (int(fx - g.size[0] / 2), int(fyb - g.size[1])))
    a = np.asarray(layer.convert("RGB"), np.float32)
    if girl_on and lt > eyes_after: glow(a, fx - 11 * sc, fyb - g.size[1] + 138 * sc, 16 * sc, (255, 60, 40), 0.9); glow(a, fx + 11 * sc, fyb - g.size[1] + 138 * sc, 16 * sc, (255, 60, 40), 0.9)
    fog(a, T, hy - 30, hy + 260, (70, 80, 105), 0.45, 10, 120)
    if rain: _rain(a, T)
    if L: a += L * 45
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def forest(lt, T):
    a = vgrad_np((2, 8, 10), (12, 26, 24))
    glow(a, 400, 120, 420, (140, 180, 190), 0.35, 1.0, 1.3)
    # rayos de luna
    for k in range(5):
        x = 120 + k * 130 + 18 * math.sin(T * 0.4 + k)
        m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).polygon([(x, 0), (x + 50, 0), (x + 260, H), (x + 70, H)], fill=26)
        a += (np.asarray(m.filter(ImageFilter.GaussianBlur(14)), np.float32) / 255 * 255)[..., None] * np.array([0.6, 0.8, 0.85], np.float32)
    for layer in range(4):
        k = layer / 3
        col = (int(6 + 8 * k), int(12 + 12 * k), int(12 + 10 * k))
        m = Image.new("L", (W, H), 0); dd = ImageDraw.Draw(m)
        r = random.Random(40 + layer)
        n = 6 + layer * 2
        for i in range(n):
            x = (r.uniform(0, W + 200) - lt * (2 + layer * 6) - 100) % (W + 200) - 100
            w = 18 + layer * 22 + r.uniform(0, 14)
            dd.polygon([(x, 0), (x + w, 0), (x + w * 1.15, H), (x - w * 0.15, H)], fill=255)
            for b in range(3):
                by = 260 + b * 230 + r.uniform(-40, 40) - layer * 40
                sgn = 1 if (i + b) % 2 else -1
                dd.line([(x + w / 2, by), (x + w / 2 + sgn * (90 + layer * 30), by - 90)], fill=255, width=int(5 + layer * 3))
        mk = (np.asarray(m, np.float32) / 255)[..., None]
        a = a * (1 - mk) + np.array(col, np.float32) * mk
        fog(a, T, 380 + layer * 40, 1000, (46, 66, 70), 0.30, 5 + layer * 3, layer * 200)
    # figura alta y delgada entre los árboles, se acerca
    appr = in_out_cubic(lt / 4.5)
    fx = 360 + 20 * math.sin(T * 0.5); top = 520 - 60 * appr; hgt = 360 + 220 * appr
    m = Image.new("L", (W, H), 0); dm = ImageDraw.Draw(m)
    wd = 22 + 22 * appr
    dm.ellipse([fx - wd, top, fx + wd, top + wd * 2.2], fill=255)
    dm.polygon([(fx - wd * 0.5, top + wd * 2), (fx + wd * 0.5, top + wd * 2), (fx + wd * 0.35, top + hgt), (fx - wd * 0.35, top + hgt)], fill=255)
    for s in (-1, 1):
        dm.line([(fx + s * wd * 0.4, top + wd * 3), (fx + s * wd * 3.2, top + hgt * 0.75 + 12 * math.sin(T * 2 + s))], fill=255, width=int(5 + 3 * appr))
    mk = (np.asarray(m.filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255)[..., None]
    a = a * (1 - mk * 0.96)
    if lt > 1.0 and int(T * 3) % 9:
        e = out_cubic((lt - 1.0) / 1.5)
        for s in (-1, 1): glow(a, fx + s * wd * 0.35, top + wd * 1.0, 22 + 10 * appr, (255, 70, 50), 0.95 * e)
    fog(a, T, 700, 1180, (60, 80, 86), 0.5, 9, 40)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


V3 = {"road": road, "forest": forest}

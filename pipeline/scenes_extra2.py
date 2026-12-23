import math, random
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from scenes_base import vgrad, W, H
from motion import out_cubic, in_out_cubic, out_back

_BG = {
    "almohada": vgrad((6, 8, 24), (30, 26, 56)),
    "frasco": vgrad((10, 8, 8), (38, 26, 22)),
    "munieco": vgrad((8, 8, 14), (34, 30, 40)),
    "contenedor": vgrad((4, 8, 16), (22, 30, 40)),
    "camion": vgrad((4, 6, 14), (18, 22, 34)),
}
_r = random.Random(11)
_ST = [(_r.randint(0, W), _r.randint(0, 420), _r.random() * 6) for _ in range(50)]


def _glow(d, cx, cy, r0, col, a=10, step=30):
    for r in range(r0, 0, -step):
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col + (a,))


def _zoom(img, z, ox=0, oy=0):
    w, h = img.size
    cw, ch = w / z, h / z
    x0 = (w - cw) / 2 + ox; y0 = (h - ch) / 2 + oy
    x0 = max(0, min(w - cw, x0)); y0 = max(0, min(h - ch, y0))
    return img.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((w, h), Image.BILINEAR)


def almohada(lt, T):
    """Almohada con billete asomando; una mano sombra se acerca."""
    img = _BG["almohada"].copy(); d = ImageDraw.Draw(img, "RGBA")
    d.rectangle([0, 760, W, H], fill=(36, 30, 64, 255))
    # moonlight shaft
    d.polygon([(560, 0), (720, 0), (420, 900), (200, 900)], fill=(170, 190, 255, 18))
    sway = 5 * math.sin(T * 1.1)
    d.rounded_rectangle([90, 520 + sway, 630, 840 + sway], 70, fill=(214, 214, 232, 255))
    d.rounded_rectangle([110, 540 + sway, 610, 820 + sway], 60, fill=(176, 178, 206, 255))
    # bill sliding out from under the pillow
    out = out_cubic(min(1, lt / 1.6)) * 120
    bx, by = 330, 770 + sway
    d.polygon([(bx - 130, by + 30), (bx + 150 + out, by - 10 + out * 0.2), (bx + 160 + out, by + 90 + out * 0.2), (bx - 120, by + 100)], fill=(120, 214, 140, 255))
    d.ellipse([bx + 10 + out * 0.6, by + 20, bx + 90 + out * 0.6, by + 80], fill=(70, 150, 90, 255))
    d.text((bx - 90, by + 40), "1000", fill=(20, 70, 40, 255))
    # glow of the bill
    _glow(d, bx + 70 + out * 0.5, by + 55, 220, (120, 255, 160), 9)
    for k in range(18):
        mx = (k * 83 + T * (8 + k)) % W; my = 200 + (k * 61) % 520 + 12 * math.sin(T + k)
        d.ellipse([mx, my, mx + 4, my + 4], fill=(220, 230, 255, 70))
    # clock
    cf = 255 if int(T * 6) % 5 else 90
    d.rectangle([40, 180, 250, 270], fill=(16, 8, 10, 255)); d.text((70, 205), "03:07", fill=(255, 40, 40, cf))
    d.rectangle([0, 0, W, H], fill=(0, 0, 8, 70))
    # grabbing hand
    h = in_out_cubic(max(0, min(1, (lt - 1.0) / 2.5)))
    hx = 700 - 330 * h; hy = 330 + 380 * h
    d.polygon([(hx, hy - 50), (hx + 260, hy - 90), (hx + 260, hy + 20), (hx, hy + 30)], fill=(10, 8, 14, 255))
    for k in range(4):
        d.line([(hx, hy - 38 + k * 22), (hx - 70, hy - 30 + k * 24 + 8 * math.sin(T * 3 + k))], fill=(10, 8, 14, 255), width=16)
    return img


def frasco(lt, T):
    """Estante con frasco de dientes de leche brillando; zoom lento."""
    img = _BG["frasco"].copy(); d = ImageDraw.Draw(img, "RGBA")
    d.rectangle([0, 760, W, 800], fill=(60, 40, 30, 255)); d.rectangle([0, 800, W, H], fill=(24, 16, 14, 255))
    cx, cy = 360, 600
    pulse = 0.7 + 0.3 * math.sin(T * 2.2)
    _glow(d, cx, cy, 340, (255, 230, 160), int(10 * pulse), 34)
    d.rounded_rectangle([cx - 130, cy - 170, cx + 130, 760], 40, fill=(190, 220, 230, 70), outline=(220, 240, 250, 220), width=6)
    d.rectangle([cx - 90, cy - 220, cx + 90, cy - 168], fill=(120, 80, 50, 255))
    rr = random.Random(3)
    for i in range(20):
        tx = cx - 90 + rr.randint(0, 180); ty = 560 + rr.randint(-120, 180)
        ty += int(3 * math.sin(T * 1.5 + i) + (5 * math.sin(T * 23 + i) if lt > 2.0 else 0))
        d.rounded_rectangle([tx - 12, ty - 14, tx + 12, ty + 14], 8, fill=(250, 246, 230, 255))
    # note tag
    d.rectangle([cx - 70, 700, cx + 70, 740], fill=(240, 232, 200, 255)); d.text((cx - 50, 712), "x20", fill=(30, 20, 20, 255))
    # shadow figure peeking at edge
    s = out_cubic(max(0, min(1, (lt - 1.5) / 2.0)))
    d.ellipse([-120 + 190 * s, 260, 80 + 190 * s, 460], fill=(6, 4, 8, 255))
    d.ellipse([20 + 190 * s, 340, 40 + 190 * s, 356], fill=(255, 60, 40, 255))
    return _zoom(img, 1.0 + 0.16 * out_cubic(min(1, lt / 4.0)) + 0.01 * math.sin(T * 1.3), 8 * math.sin(T * 0.8), -20 * out_cubic(min(1, lt / 4.0)))


def munieco(lt, T):
    """Felpudo con muñeco de trapo vestido con pijama, mirando a cámara."""
    img = _BG["munieco"].copy(); d = ImageDraw.Draw(img, "RGBA")
    d.rectangle([0, 0, W, 760], fill=(26, 22, 32, 255))
    d.rectangle([140, 0, 580, 760], fill=(46, 36, 30, 255)); d.rectangle([170, 40, 550, 760], fill=(36, 28, 24, 255))
    d.ellipse([480, 380, 510, 410], fill=(200, 170, 80, 255))
    # light from under the door
    d.polygon([(180, 760), (540, 760), (620, 900), (100, 900)], fill=(255, 210, 140, 40))
    d.rectangle([0, 760, W, H], fill=(18, 16, 20, 255))
    d.rounded_rectangle([110, 830, 610, 1010], 14, fill=(80, 60, 44, 255)); d.text((300, 900), "BIENVENIDO", fill=(190, 170, 130, 255))
    # doll (sits, head tilts)
    tilt = 10 * math.sin(T * 0.9) + 12 * out_back(min(1, lt / 1.2))
    cx, cy = 360, 820
    d.polygon([(cx - 70, cy - 20), (cx + 70, cy - 20), (cx + 90, cy + 150), (cx - 90, cy + 150)], fill=(60, 110, 190, 255))
    for k in range(5):
        d.line([(cx - 80 + k * 40, cy - 10), (cx - 90 + k * 44, cy + 148)], fill=(220, 230, 250, 255), width=6)
    d.polygon([(cx + 40, cy + 40), (cx + 90, cy + 150), (cx + 20, cy + 150)], fill=(18, 16, 20, 255))  # missing patch
    d.ellipse([cx - 60 + tilt, cy - 150, cx + 60 + tilt, cy - 20], fill=(230, 210, 180, 255))
    d.arc([cx - 60 + tilt, cy - 150, cx + 60 + tilt, cy - 70], 180, 360, fill=(30, 20, 14, 255), width=22)
    for ex in (-22, 22):
        d.line([(cx + ex + tilt - 8, cy - 98), (cx + ex + tilt + 8, cy - 82)], fill=(20, 10, 10, 255), width=5)
        d.line([(cx + ex + tilt - 8, cy - 82), (cx + ex + tilt + 8, cy - 98)], fill=(20, 10, 10, 255), width=5)
    d.line([(cx - 24 + tilt, cy - 52), (cx + 24 + tilt, cy - 52)], fill=(120, 20, 20, 255), width=5)
    fl = 0.6 + 0.4 * math.sin(T * 9) * math.sin(T * 5.3)
    _glow(d, cx, cy + 40, 360, (255, 130, 40), int(8 * fl), 40)
    for k in range(22):
        ex = 160 + (k * 97) % 400 + 18 * math.sin(T * 1.7 + k); ey = 1100 - ((T * (60 + k * 5) + k * 53) % 700)
        d.ellipse([ex, ey, ex + 6, ey + 6], fill=(255, 170, 60, int(200 * fl)))
    return img


def contenedor(lt, T):
    """Contenedor de basura en la esquina; el muñeco cae adentro."""
    img = _BG["contenedor"].copy(); d = ImageDraw.Draw(img, "RGBA")
    for x, y, ph in _ST:
        d.ellipse([x, y, x + 3, y + 3], fill=(255, 255, 255, int(100 + 90 * math.sin(T * 2 + ph))))
    d.rectangle([0, 760, W, H], fill=(14, 16, 22, 255)); d.rectangle([0, 740, W, 770], fill=(40, 44, 54, 255))
    # streetlight
    d.rectangle([590, 240, 604, 760], fill=(20, 22, 28, 255)); d.rectangle([520, 232, 604, 248], fill=(20, 22, 28, 255))
    fl = 0.4 if int(T * 7) % 9 == 0 else 1.0
    _glow(d, 530, 262, 300, (255, 225, 150), int(9 * fl), 36)
    # dumpster
    d.polygon([(110, 560), (560, 560), (520, 900), (150, 900)], fill=(30, 90, 70, 255))
    d.rectangle([100, 520, 570, 570], fill=(20, 64, 52, 255))
    for k in range(4):
        d.line([(190 + k * 100, 580), (180 + k * 95, 890)], fill=(20, 70, 56, 255), width=5)
    # doll falling in
    f = in_out_cubic(min(1, lt / 2.2))
    dx = 700 - 440 * f; dy = 300 + 260 * f - 90 * math.sin(f * math.pi)
    d.ellipse([dx - 34, dy - 34, dx + 34, dy + 34], fill=(230, 210, 180, 255))
    d.polygon([(dx - 30, dy + 30), (dx + 30, dy + 30), (dx + 40, dy + 130), (dx - 40, dy + 130)], fill=(60, 110, 190, 255))
    d.polygon([(110, 560), (560, 560), (560, 640), (110, 640)], fill=(8, 22, 20, 120))
    for k in range(9):
        mx = 530 + 90 * math.sin(T * 2.3 + k) * math.cos(T * 0.7 + k * 2); my = 262 + 70 * math.sin(T * 3.1 + k * 1.7)
        d.ellipse([mx, my, mx + 7, my + 5], fill=(255, 240, 200, 220))
    if f >= 1:
        d.rectangle([100, 520 - int(14 * abs(math.sin(T * 6))), 570, 570], fill=(20, 64, 52, 255))
    return _zoom(img, 1.04 + 0.08 * in_out_cubic(min(1, lt / 4.0)), -30 * math.sin(T * 0.5), 10 * math.sin(T * 0.7))


def camion(lt, T):
    """Camión de basura con faros que cruza la calle; sacudida de impacto."""
    img = _BG["camion"].copy(); d = ImageDraw.Draw(img, "RGBA")
    for x, y, ph in _ST:
        d.ellipse([x, y, x + 3, y + 3], fill=(255, 255, 255, int(90 + 90 * math.sin(T * 2 + ph))))
    d.rectangle([0, 820, W, H], fill=(16, 16, 22, 255))
    for k in range(8):
        d.rectangle([(k * 170 - (T * 220) % 170), 1030, (k * 170 - (T * 220) % 170) + 90, 1046], fill=(200, 200, 120, 110))
    u = min(1, lt / 3.4)
    p = u * u * (3 - 2 * u) ** 1 if u < 1 else 1.0
    x = 900 - 1250 * p
    shake = 2.5 * math.sin(T * 37) + (7 * math.sin(T * 55) if 0.35 < p < 0.8 else 0)
    for k in range(14):
        dx = x + 40 + k * 22 + 30 * math.sin(T * 2 + k); dy = 900 - ((T * 90 + k * 37) % 220)
        d.ellipse([dx, dy, dx + 18 + k, dy + 14 + k], fill=(150, 150, 160, 40))
    d.rectangle([x + 20, 480 + shake, x + 480, 880 + shake], fill=(200, 110, 30, 255))  # body
    d.rectangle([x + 480, 560 + shake, x + 640, 880 + shake], fill=(180, 96, 24, 255))   # cab
    d.rectangle([x + 520, 590 + shake, x + 620, 680 + shake], fill=(150, 200, 230, 255))
    for wx in (x + 130, x + 400, x + 560):
        d.ellipse([wx - 55, 830 + shake, wx + 55, 940 + shake], fill=(10, 10, 12, 255)); d.ellipse([wx - 22, 862 + shake, wx + 22, 906 + shake], fill=(90, 90, 100, 255))
    # compactor mouth + red beacon
    d.rectangle([x + 20, 500 + shake, x + 120, 880 + shake], fill=(120, 60, 16, 255))
    bl = int(255 * (0.5 + 0.5 * math.sin(T * 9)))
    d.ellipse([x + 540, 520 + shake, x + 570, 550 + shake], fill=(255, 40, 30, 255)); _glow(d, int(x + 555), 535, 200, (255, 40, 30), max(6, bl // 20))
    # headlights cone
    d.polygon([(x + 640, 720), (x - 600 + 640, 1040), (x - 600 + 640, 640)], fill=(255, 240, 180, 0))
    d.polygon([(x + 645, 760), (x + 645 + 420, 900), (x + 645 + 420, 650)], fill=(255, 240, 180, 40))
    if 0.4 < p < 0.65:
        for k in range(18):
            sx = x + 80 + k * 12; sy = 700 + 60 * math.sin(T * 30 + k) - (k % 5) * 22
            d.ellipse([sx, sy, sx + 5, sy + 5], fill=(255, 200, 80, 230))
    # crunch flash
    if 0.4 < p < 0.55:
        d.rectangle([0, 0, W, H], fill=(255, 255, 255, 70))
    z = 1.03 + 0.10 * in_out_cubic(min(1, lt / 3.4)) + (0.06 * math.sin(min(1, max(0, (p - 0.4) / 0.2)) * math.pi) if 0.4 < p < 0.6 else 0)
    return _zoom(img, z, 10 * math.sin(T * 31) if 0.4 < p < 0.7 else 0, 8 * math.sin(T * 27) if 0.4 < p < 0.7 else 0)


def timbre(lt, T):
    """Puerta de noche; luz bajo la puerta, sombra de pies, boton de timbre parpadea, zoom lento."""
    img = vgrad((6, 6, 12), (30, 24, 30)); d = ImageDraw.Draw(img, "RGBA")
    d.rectangle([150, 0, 570, 880], fill=(52, 38, 30, 255)); d.rectangle([180, 40, 540, 880], fill=(40, 30, 24, 255))
    d.rectangle([180, 60, 540, 420], outline=(70, 52, 40, 255), width=6)
    d.rectangle([0, 880, W, H], fill=(14, 12, 16, 255))
    fl = 0.6 + 0.4 * math.sin(T * 8) * math.sin(T * 3.3)
    d.polygon([(180, 880), (540, 880), (640, 1010), (80, 1010)], fill=(255, 220, 150, int(60 * fl + 20)))
    sh = 14 * math.sin(T * 1.7)
    d.rectangle([290 + sh, 880, 330 + sh, 905], fill=(4, 4, 6, 255)); d.rectangle([380 + sh, 880, 420 + sh, 905], fill=(4, 4, 6, 255))
    d.rounded_rectangle([590, 420, 650, 500], 10, fill=(30, 30, 34, 255))
    on = int(T * 3) % 2 == 0
    d.ellipse([605, 440, 635, 470], fill=(255, 60, 40, 255) if on else (90, 20, 16, 255))
    _glow(d, 620, 455, 200, (255, 60, 40), 10 if on else 3, 40)
    return _zoom(img, 1.02 + 0.14 * in_out_cubic(min(1, lt / 3.0)), 6 * math.sin(T * 0.9), 5 * math.sin(T * 1.3))


def espejo(lt, T):
    from scenes_extra import mirror
    img = mirror(lt, T)
    d = ImageDraw.Draw(img, "RGBA")
    # sombra en la boca (falta la muela)
    a = int(200 * out_cubic(min(1, lt / 2.0)))
    d.ellipse([336, 440, 384, 468], fill=(0, 0, 0, a))
    return _zoom(img, 1.0 + 0.55 * in_out_cubic(min(1, lt / 4.0)), 0, -120 * in_out_cubic(min(1, lt / 4.0)))


def pasillo_golpe(lt, T):
    from scenes_svg import SVG_SCENES as AS
    img = AS["cam_hall_figure"](lt, T)
    img = ImageEnhance.Contrast(img).enhance(1.6)
    img = ImageEnhance.Brightness(img).enhance(0.85)
    k = max(0.0, 1 - abs(lt - 1.2) / 0.35)   # golpe en la puerta a ~1.2 s
    return _zoom(img, 1.05 + 0.06 * k, 18 * k * math.sin(T * 60), 14 * k * math.sin(T * 53))


def basurero(lt, T):
    """Puerta con la sombra alargada del basurero proyectada, creciendo."""
    img = vgrad((6, 6, 12), (26, 22, 30)); d = ImageDraw.Draw(img, "RGBA")
    d.rectangle([150, 0, 570, 880], fill=(52, 38, 30, 255)); d.rectangle([180, 40, 540, 880], fill=(40, 30, 24, 255))
    d.rectangle([0, 880, W, H], fill=(14, 12, 16, 255))
    g = out_cubic(min(1, lt / 2.5))
    # luz fria desde atras y sombra larga
    d.polygon([(0, 0), (W, 0), (W, 880), (0, 880)], fill=(120, 150, 255, 14))
    hx = 360 + 12 * math.sin(T * 1.1)
    top = 880 - 820 * g
    d.polygon([(hx - 90, 880), (hx + 90, 880), (hx + 60, top + 120), (hx - 60, top + 120)], fill=(2, 2, 4, 240))
    d.ellipse([hx - 70, top, hx + 70, top + 150], fill=(2, 2, 4, 250))
    d.polygon([(hx - 220, 880), (hx + 220, 880), (hx + 100, 1100), (hx - 100, 1100)], fill=(2, 2, 4, 160))
    # muneco aplastado en la mano
    d.ellipse([hx + 70, 640, hx + 120, 690], fill=(230, 210, 180, 255)); d.rectangle([hx + 72, 690, hx + 118, 740], fill=(60, 110, 190, 255))
    d.ellipse([hx - 30, top + 60, hx - 14, top + 74], fill=(255, 60, 40, 255)); d.ellipse([hx + 14, top + 60, hx + 30, top + 74], fill=(255, 60, 40, 255))
    return _zoom(img, 1.0 + 0.12 * in_out_cubic(min(1, lt / 4.0)), 5 * math.sin(T * 0.9), 4 * math.sin(T * 1.2))


EXTRA2 = {"espejo": espejo, "pasillo_golpe": pasillo_golpe, "basurero": basurero, "timbre": timbre, "almohada": almohada, "frasco": frasco, "munieco": munieco, "contenedor": contenedor, "camion": camion}


# ---- Escenas de imagen (ilustraciones generadas con gen_svg.py): img_<episodio>_<nombre> ----
import os as _os, glob as _glob
_IMG_CACHE = {}
_ASSETS = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "assets")


def _img_scene(path, seed):
    rr = random.Random(seed)
    dirx = rr.choice([-1, 1]); diry = rr.choice([-1, 1]); z1 = rr.uniform(1.16, 1.26)
    motes = [(rr.random() * W, rr.random() * H, rr.random() * 6, rr.uniform(8, 26)) for _ in range(26)]

    def f(lt, T):
        if path not in _IMG_CACHE:
            im = Image.open(path).convert("RGB").resize((W, H), Image.LANCZOS)
            m = max(1.0, sum(im.convert("L").resize((90, 160)).getdata()) / (90 * 160))
            g = max(0.45, min(1.0, math.log(48 / 255.0) / math.log(m / 255.0))) if m < 48 else 1.0   # levanta imagenes muy oscuras
            im = im.point([int(255 * ((i / 255.0) ** g)) for i in range(256)] * 3)
            _IMG_CACHE[path] = im
        base = _IMG_CACHE[path]
        _x = min(1.0, lt / max(0.8, globals().get('SHOT_DUR', 4.5))); e = 0.5 * _x + 0.5 * in_out_cubic(_x)
        z = 1.0 + (z1 - 1.0) * e + 0.006 * math.sin(T * 1.1)
        w, h = base.size; cw, ch = w / z, h / z
        mx, my = (w - cw) / 2, (h - ch) / 2
        x0 = mx + dirx * mx * (e * 1.0 - 0.5) + 6 * math.sin(T * 0.8 + seed)
        y0 = my + diry * my * (e * 1.0 - 0.5) + 5 * math.sin(T * 1.1 + seed)
        x0 = max(0, min(w - cw, x0)); y0 = max(0, min(h - ch, y0))
        img = base.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.BILINEAR)
        d = ImageDraw.Draw(img, "RGBA")
        for x, y, ph, sp in motes:    # polvo / particulas en suspension
            px = (x + 14 * math.sin(T * 0.7 + ph)) % W; py = (y - T * sp) % H
            d.ellipse([px, py, px + 3, py + 3], fill=(220, 230, 255, 60))
        fl = 10 + int(10 * (0.5 + 0.5 * math.sin(T * 3.1 + seed) * math.sin(T * 1.7)))   # parpadeo de luz
        d.rectangle([0, 0, W, H], fill=(0, 0, 0, fl))
        return img
    return f


for _p in sorted(_glob.glob(_os.path.join(_ASSETS, "*", "*.png"))):
    _ep = _os.path.basename(_os.path.dirname(_p)); _nm = _os.path.splitext(_os.path.basename(_p))[0]
    EXTRA2["img_%s_%s" % (_ep, _nm)] = _img_scene(_p, sum(map(ord, _nm)) % 997)


# ---- Escenas dirigidas (planos con foco/zoom/mano definidos por el director): assets/<ep>_dir.json ----
import json as _json
HAND = 1.0


def _dir_scene(path, spec, seed):
    z0, z1 = spec["z"]; (fx0, fy0), (fx1, fy1) = spec["f"]; hand = spec.get("hand", 0.3)

    def f(lt, T):
        global HAND
        HAND = hand
        if path not in _IMG_CACHE:
            im = Image.open(path).convert("RGB").resize((W, H), Image.LANCZOS)
            m = max(1.0, sum(im.convert("L").resize((90, 160)).getdata()) / (90 * 160))
            g = max(0.45, min(1.0, math.log(48 / 255.0) / math.log(m / 255.0))) if m < 48 else 1.0
            _IMG_CACHE[path] = im.point([int(255 * ((i / 255.0) ** g)) for i in range(256)] * 3)
        base = _IMG_CACHE[path]
        x = min(1.0, lt / max(0.8, globals().get("SHOT_DUR", 3.0))); e = in_out_cubic(x)
        z = z0 + (z1 - z0) * e
        w, h = base.size; cw, ch = w / z, h / z
        fx = fx0 + (fx1 - fx0) * e; fy = fy0 + (fy1 - fy0) * e
        x0 = max(0, min(w - cw, fx * w - cw / 2)); y0 = max(0, min(h - ch, fy * h - ch / 2))
        img = base.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.BILINEAR)
        d = ImageDraw.Draw(img, "RGBA")
        fl = 8 + int(8 * (0.5 + 0.5 * math.sin(T * 3.1 + seed) * math.sin(T * 1.7)))   # parpadeo de la vela
        d.rectangle([0, 0, W, H], fill=(0, 0, 0, fl))
        return img
    return f


for _jf in sorted(_glob.glob(_os.path.join(_ASSETS, "*_dir.json"))):
    _ep = _os.path.basename(_jf).split("_")[0]
    for _id, _sp in _json.load(open(_jf)).items():
        _pp = _os.path.join(_ASSETS, _ep, _sp["src"] + ".png")
        if _os.path.exists(_pp):
            EXTRA2[_id] = _dir_scene(_pp, _sp, sum(map(ord, _id)) % 997)


# ---- Motor de capas (episodio 118): fondo + recortes RGBA animados + camara ----
from motion import out_bounce, in_back, anticipate
_EASE = {"lin": lambda x: max(0.0, min(1.0, x)), "out": out_cubic, "io": in_out_cubic, "back": out_back, "bounce": out_bounce, "in": lambda x: max(0.0, min(1.0, x)) ** 3,
         "ant": lambda x: anticipate(x * 0.5, 0.5, 0.12)}
_LC = {}
_luz = None
_ESC = None
_rig = None


def _load_luz():
    global _luz
    import luz as _l; _luz = _l


def _apath(ep, name):
    p = _os.path.join(_ASSETS, ep, name + ".png")
    return p if _os.path.exists(p) else _os.path.join(_ASSETS, "catalogo", name + ".png")


def _limg(path):
    if path not in _LC:
        im = Image.open(path).convert("RGBA"); bb = im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
        _LC[path] = im.crop(bb) if bb else im
    return _LC[path]


def _lerp(a, b, u): return a + (b - a) * u


_ALT = {'L_ABUELA': .80, 'L_NINO': .62, 'L_CHICA': .86, 'C_SOMBRA': 1.25, 'C_ARBOL': 1.3, 'C_NENA': .80, 'C_MUNECO': .62, 'L_SOMBRA': .95, 'L_MONSTRUO': 1.1}
_GL = {}
_FOG = []


def _mk_glow(size, c):
    import escenarios as _E
    return _E._glow(size, c, 255)


def _mk_sh(w):
    h = max(8, int(w * 0.22)); im = Image.new("L", (w, h), 0); ImageDraw.Draw(im).ellipse([w * 0.06, h * 0.12, w * 0.94, h * 0.88], fill=150); return im.filter(ImageFilter.GaussianBlur(w * 0.05))


def _fog():
    if not _FOG:
        import numpy as _np
        rs = _np.random.RandomState(2); n = Image.fromarray((rs.rand(8, 14) * 255).astype("uint8")).resize((1080, 420), Image.BICUBIC).filter(ImageFilter.GaussianBlur(40))
        _FOG.append(n)
    return _FOG[0]


def _paste_par(cv, lim, par, fxe):
    key = id(lim)
    if key not in _IMG_CACHE:
        _IMG_CACHE[key] = lim.resize((int(lim.width * 1.12), int(lim.height * 1.12)), Image.BILINEAR)
    b = _IMG_CACHE[key]; dx = int((fxe - 0.5) * lim.width * (1 - par) * 0.5)
    cv.paste(b, (dx - int(lim.width * 0.06), -int(lim.height * 0.06)), b)



_CLOUD = []


def _hh(i, k=1):
    v = (i * 2654435761 + k * 3266489917 + 374761393) & 0xFFFFFFFF; v = ((v ^ (v >> 15)) * 2246822519) & 0xFFFFFFFF; v = ((v ^ (v >> 13)) * 3266489917) & 0xFFFFFFFF; return (v ^ (v >> 16)) / 4294967296.0


def _fx(cv, esc, lt, stage):
    import math as _m
    d = ImageDraw.Draw(cv); W_, H_ = cv.size
    for e in esc.get("fx", []):
        if e["st"] != stage: continue
        k = e["t"]
        if k == "snow":
            for i in range(e.get("n", 70)):
                sp = 70 + _hh(i, 2) * 120; sz = 2 + int(_hh(i, 3) * 5); x = (_hh(i, 1) * W_ + _m.sin(lt * 1.1 + i) * 28) % W_; y = (_hh(i, 4) * H_ + lt * sp) % H_
                c = 215 + int(_hh(i, 5) * 40); d.ellipse([x, y, x + sz, y + sz], fill=(c, c, 255))
        elif k == "twinkle":
            bx = e["box"]
            for i in range(e.get("n", 40)):
                x = bx[0] + _hh(i, 1) * (bx[2] - bx[0]); y = bx[1] + _hh(i, 2) * (bx[3] - bx[1]); b = 0.5 + 0.5 * _m.sin(lt * (1.3 + _hh(i, 3) * 2.5) + i * 1.9)
                c = int(110 + 140 * b); d.ellipse([x, y, x + 3, y + 3], fill=(c, c, 255))
                if b > 0.9: d.line([x - 6, y + 1, x + 9, y + 1], fill=(c, c, 255), width=1); d.line([x + 1, y - 6, x + 1, y + 9], fill=(c, c, 255), width=1)
        elif k == "blink":
            for i, (x, y, col) in enumerate(e["pts"]):
                b = 0.25 + 0.75 * (0.5 + 0.5 * _m.sin(lt * e.get("hz", 1) * 6.283 + i * 1.7)); c = tuple(int(v * b) for v in col)
                d.ellipse([x - 16, y - 16, x + 16, y + 16], fill=tuple(int(v * b * .35) for v in col)); d.ellipse([x - 8, y - 8, x + 8, y + 8], fill=c)
        elif k == "fly":
            bx = e["box"]
            for i in range(e.get("n", 12)):
                x = bx[0] + (_hh(i, 1) * (bx[2] - bx[0]) + _m.sin(lt * .5 + i) * 90) % (bx[2] - bx[0]); y = bx[1] + (_hh(i, 2) * (bx[3] - bx[1]) + _m.cos(lt * .4 + i * 2) * 60) % (bx[3] - bx[1])
                b = max(0.0, _m.sin(lt * 1.6 + i * 2.3)); b = b * b
                if b > 0.05: d.ellipse([x - 12, y - 12, x + 12, y + 12], fill=(int(60 * b), int(70 * b), int(10 * b))); d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(int(230 * b + 20), int(255 * b + 20), int(120 * b)))
        elif k == "owl":
            ph = (lt + e["x"] * .01) % 4.2
            if ph < 3.9:
                for dx in (-22, 22): d.ellipse([e["x"] + dx - 11, e["y"] - 11, e["x"] + dx + 11, e["y"] + 11], fill=(255, 214, 70)); d.ellipse([e["x"] + dx - 4, e["y"] - 6, e["x"] + dx + 4, e["y"] + 6], fill=(10, 8, 6))
        elif k == "leaves":
            for i in range(e.get("n", 14)):
                x = (_hh(i, 1) * W_ - lt * (90 + _hh(i, 2) * 90)) % W_; y = (_hh(i, 3) * H_ * .5 + 700 + _m.sin(lt * 2 + i) * 60 + lt * 25 * _hh(i, 4)) % H_; a = lt * 4 + i
                d.polygon([(x + _m.cos(a) * 9, y + _m.sin(a) * 5), (x - _m.cos(a) * 9, y - _m.sin(a) * 5), (x + 2, y + 6)], fill=(70 + int(_hh(i, 5) * 50), 44, 24))
        elif k == "cloud":
            if not _CLOUD:
                c_ = Image.new("L", (520, 160), 0); ImageDraw.Draw(c_).ellipse([40, 50, 480, 120], fill=235); ImageDraw.Draw(c_).ellipse([120, 20, 320, 110], fill=235); _CLOUD.append(c_.filter(ImageFilter.GaussianBlur(14)))
            cx = e["x"] - 520 + ((lt * 38 + e["x"] * .3) % 1040); cv.paste((22, 26, 58), (int(cx), int(e["y"] - 70)), _CLOUD[0].point(lambda v: int(v * .8)))
        elif k == "motes":
            bx = e["box"]
            for i in range(e.get("n", 20)):
                x = bx[0] + (_hh(i, 1) * (bx[2] - bx[0]) + _m.sin(lt * .6 + i) * 30) % (bx[2] - bx[0]); y = bx[3] - (_hh(i, 2) * (bx[3] - bx[1]) + lt * (12 + _hh(i, 3) * 20)) % (bx[3] - bx[1])
                b = 0.4 + 0.6 * _m.sin(lt * 1.4 + i); b = max(0.15, b); c = int(255 * b); d.ellipse([x, y, x + 4, y + 4], fill=(c, int(c * .92), int(c * .7)))
        elif k == "fuegos":   # los fuegos de la ventana tiñen la escena
            import escenarios as _E
            for n_, age in _E._burst_state(lt):
                al = e.get("a", .12) * max(0.0, 1 - age / 1.0) * min(1.0, age / .12)
                if al > .005: cv.paste(_E._BCOL[n_ % 5], (0, 0, W_, H_), Image.new("L", (W_, H_), int(255 * al)))
        elif k == "drop":
            kk = int(lt * 7); r_ = (_hh(kk, 7))
            dk = 0.38 if r_ > e.get("rate", 0.88) else (0.12 if r_ > 0.78 else 0.0); dk += 0.03 * _m.sin(lt * 9)
            if dk > 0.03: cv.paste((0, 0, 0), (0, 0, W_, H_), Image.new("L", (W_, H_), int(255 * min(0.8, dk))))


def _world(cv, ep, L, px, py, s, al, lt, luz, dirx):
    CW, CH = cv.size; path = _apath(ep, L["src"])
    if ("w", path) not in _LC: _LC[("w", path)] = Image.open(path).convert("RGBA")
    img = _LC[("w", path)]; h = CH * s; w = img.width * h / img.height; x0 = px * CW - w / 2; y0 = py * CH - h / 2
    if L.get("sway"): x0 += L["sway"][0] * math.sin(2 * math.pi * L["sway"][1] * lt)
    if L.get("bob"): y0 += CH * L["bob"][0] * math.sin(2 * math.pi * L["bob"][1] * lt)
    if L.get("fxw"):
        import escenarios as _E
        _E.living_fx(cv, (x0, y0, w, h), lt, L["fxw"] == "osc"); return
    ix0, iy0 = max(0, int(x0)), max(0, int(y0)); ix1, iy1 = min(CW, int(x0 + w) + 1), min(CH, int(y0 + h) + 1)
    if ix1 <= ix0 or iy1 <= iy0 or al <= .01: return
    k = img.height / h
    box = (max(0, (ix0 - x0) * k), max(0, (iy0 - y0) * k), min(img.width, (ix1 - x0) * k), min(img.height, (iy1 - y0) * k))
    part = img.resize((ix1 - ix0, iy1 - iy0), Image.BILINEAR, box=box)
    if L.get("luz") and luz and _luz is not None: part = _luz.relight(part, luz, dirx)
    if L.get("dark"):
        a_ = part.getchannel("A"); part = Image.blend(part.convert("RGB"), Image.new("RGB", part.size, (3, 4, 10)), L["dark"]).convert("RGBA"); part.putalpha(a_)
    m = part.getchannel("A")
    if al < 1: m = m.point(lambda v: int(v * al))
    cv.paste(part, (ix0, iy0), m)


def _layers_scene(ep, spec, seed):
    z0, z1 = spec.get("z", [1.0, 1.1]); (fx0, fy0), (fx1, fy1) = spec.get("f", [[0.5, 0.5], [0.5, 0.5]]); hand = spec.get("hand", 0.3)
    CW, CH = int(W * 1.5), int(H * 1.5)
    bgp = _apath(ep, spec["bg"]) if spec.get("bg") else None

    def f(lt, T):
        global HAND
        HAND = hand
        dur = max(0.8, globals().get("SHOT_DUR", 3.0)); x = min(1.0, lt / dur); e = in_out_cubic(x)
        fx = _lerp(fx0, fx1, e); fy = _lerp(fy0, fy1, e)
        if bgp:
            if bgp not in _IMG_CACHE: _IMG_CACHE[bgp] = Image.open(bgp).convert("RGB").resize((CW, CH), Image.LANCZOS)
            cv = _IMG_CACHE[bgp].copy()
        else:
            cv = Image.new("RGB", (CW, CH), (16, 20, 38))
        flash = 0.0; hud = []
        luz = spec.get("luz"); dirx = spec.get("dirx", -1)
        esc = None
        if spec.get("esc"):
            import escenarios as _E, rig as _R
            global _rig
            _rig = _R; esc = _E.build(spec["esc"]); luz, dirx = esc["luz"]; fxe = fx + 0.015 * math.sin(lt * 0.9 + seed)
            cv = Image.new("RGB", (CW, CH), (8, 10, 22))
            for lim, par in esc["back"]: _paste_par(cv, lim, par, fxe)
            _fx(cv, esc, lt, "pre")
            for (sx_, sy_, sw_) in esc.get("sh", []):
                sh_ = _GL.get(("sh", sw_)) or _GL.setdefault(("sh", sw_), _mk_sh(sw_)); cv.paste((4, 6, 16), (int(sx_ - sw_ / 2), int(sy_ - sw_ * 0.11)), sh_)
        if luz and _luz is None: _load_luz()
        lays = spec.get("layers", [])
        if any("pie" in l_ or "ord" in l_ for l_ in lays): lays = sorted(lays, key=lambda l_: (l_.get("ord", l_["p0"][1] if "pie" in l_ else -1)))
        for L in lays:
            if "vis" in L and not (L["vis"][0] <= lt < L["vis"][1]): continue
            if "tw" in L or "blink_w" in L or "ev_w" in L:   # tiempos atados a la palabra N de la linea
                _w = globals().get("WT", [0.5] * 60); L = dict(L)
                if "tw" in L: L["t"] = [_w[L["tw"]], _w[L["tw"]] + 0.22]; L.setdefault("ease", "out"); L.setdefault("a0", 0); L.setdefault("a1", 1)
                if "blink_w" in L: L["blinkat"] = _w[L["blink_w"]] + L.get("toff", 0.0)
                if "ev_w" in L: L["evt"] = _w[L["ev_w"]]
            p0 = L.get("p0", [0.5, 0.5]); p1 = L.get("p1", p0); t0, t1 = L.get("t", [0, 0]); u = 1.0 if t1 <= t0 else _EASE[L.get("ease", "io")]((lt - t0) / (t1 - t0))
            px = _lerp(p0[0], p1[0], u); py = _lerp(p0[1], p1[1], u); s = _lerp(L.get("s0", 0.4), L.get("s1", L.get("s0", 0.4)), u)
            r = _lerp(L.get("r0", 0), L.get("r1", L.get("r0", 0)), u); al = _lerp(L.get("a0", 1.0), L.get("a1", L.get("a0", 1.0)), u)
            sx = sy = 1.0
            if L.get("world"):   # capa grande en coordenadas exactas (sin recorte por alfa): fondo y primeros planos nitidos
                _world(cv, ep, L, px, py, s, al, lt, luz, dirx)
                continue
            if esc and L.get("pie") and not L.get("fixs"):   # tamaño segun profundidad: s = altura * (pie - horizonte)
                s = _ALT.get(L.get("rig") or L.get("src"), 0.98) * L.get("k", 1.0) * max(0.05, py - 0.45)
            if "sway" in L: r += L["sway"][0] * math.sin(2 * math.pi * L["sway"][1] * lt + seed)
            if "bob" in L: py += L["bob"][0] * math.sin(2 * math.pi * L["bob"][1] * lt)
            if "pulse" in L:   # [amplitud, tiempos de latido...]
                for tp in L["pulse"][1:]:
                    d_ = lt - tp
                    if 0 <= d_ < 0.35: s *= 1 + L["pulse"][0] * math.sin(math.pi * d_ / 0.35)
            if "asoma" in L:   # [inicio, duracion, rampa]: algo que se abre desde una rendija y se cierra suave
                t0_, du_, rp_ = (list(L["asoma"]) + [0.3])[:3]
                k_ = in_out_cubic(max(0.0, min(1.0, (lt - t0_) / rp_, (t0_ + du_ - lt) / rp_)))
                if k_ <= 0.01: continue
                sx *= 0.08 + 0.92 * k_; al *= min(1.0, k_ * 2.5)
            par = L.get("par", 1.0); px -= (fx - 0.5) * (par - 1.0) * 0.4; py -= (fy - 0.5) * (par - 1.0) * 0.4
            tc = L.get("clin")
            if "clin_w" in L: tc = globals().get("WT", [0.5] * 40)[L["clin_w"]]   # se transforma justo en esa palabra
            bola = False
            rball = None
            if tc is not None and L.get("rig"):   # transformacion: el personaje se comprime hacia su centro y de ahi sale la bola
                d_ = lt - tc
                if d_ >= 0:
                    k_ = min(1.0, d_ / 0.5); e_ = k_ * k_ * (3 - 2 * k_); hs_ = s; sf_ = 1 - 0.94 * e_
                    py = py - 0.5 * hs_ * (1 - sf_); s = s * sf_; sx = 1 + 0.3 * e_; al = al * max(0.0, min(1.0, 1 - (k_ - 0.7) / 0.3))
                    flash = max(flash, 0.9 * math.sin(math.pi * min(1.0, max(0.0, (d_ - 0.25) / 0.4))))
                    if d_ >= 0.3:
                        kb_ = min(1.0, (d_ - 0.3) / 0.4); rball = (px, (py + 0.5 * hs_ * (1 - sf_)) - 0.5 * hs_ + 0.004 * math.sin(lt * 3) - (L.get('rise', 0.27) * in_out_cubic(min(1.0, max(0.0, (d_ - 0.75) / 0.6))) if L.get('hang', True) else 0.0), hs_ * 0.30 * out_back(kb_))
                    if d_ >= 0.5: al = 0.0
            elif tc is not None:
                d_ = lt - tc
                if d_ >= 0.35: bola = True
                elif d_ >= 0:
                    k_ = d_ / 0.35; sx = 1 + 0.15 * k_; sy = 1 - 0.2 * k_; s *= (1.0 if L.get('rig') else max(0.0, 1 - k_ * 0.4)); flash = max(flash, 1 - k_)
            if L.get("rig"):
                if _rig is None:
                    import rig as _R; _rig = _R
                rimg, bb = _rig.pose(L["rig"], lt + L.get("toff", 0.0), L.get("anim", "idle"), L.get("speed", 1.0), L.get("flip", False), L.get("mouth"), True, bool(bola), L.get("noblink", False), L.get("blinkat"), L.get("gaze"), _lerp(L.get("ev0", 0.0), L.get("ev1", L.get("ev0", 0.0)), min(1.0, max(0.0, (lt - L.get("evt", 0.0)) / 0.5))))
                if L.get("flip"): bb = (720 - bb[2], bb[1], 720 - bb[0], bb[3])
                _cl = max(0, bb[0] - (320 if L['rig'].startswith('C_') else 110)); _ct = max(0, bb[1] - 40)
                img = rimg.crop((max(0, bb[0] - (320 if L['rig'].startswith('C_') else 110)), max(0, bb[1] - 40), min(720, bb[2] + (320 if L['rig'].startswith('C_') else 110)), bb[3])); hb0 = bb[3] - bb[1]
            else:
                img = _limg(_apath(ep, L["src"])); hb0 = None
            if bola and not L.get("rig"):
                k2 = out_back(min(1.0, (lt - tc - 0.35) / 0.3)); s *= 0.62 * k2
            if hb0:
                kk_ = CH * s * sy / hb0; h = max(2, int(img.height * kk_)); w = max(2, int(img.width * kk_ * sx / sy))
            else:
                h = max(2, int(CH * s * sy)); w = max(2, int(img.width * h / img.height * sx / sy))
            im2 = img.resize((w, h), Image.BILINEAR)
            if r: im2 = im2.rotate(r, resample=Image.BICUBIC, expand=True)
            if al < 1: im2.putalpha(im2.getchannel("A").point(lambda v, a=al: int(v * a)))
            if L.get("sil"):   # silueta proyectada en la pared
                a_ = im2.getchannel("A").filter(ImageFilter.GaussianBlur(7)).point(lambda v, k=L["sil"]: int(v * k)); im2 = Image.new("RGBA", im2.size, (6, 5, 14, 255)); im2.putalpha(a_)
            elif luz and L.get("luz", 1) and _luz is not None: im2 = _luz.relight(im2, luz, dirx)
            if L.get("dark"):   # se funde con la oscuridad: oscurece el recorte
                a_ = im2.getchannel("A"); im2 = Image.blend(im2.convert("RGB"), Image.new("RGB", im2.size, (3, 4, 10)), L["dark"]).convert("RGBA"); im2.putalpha(a_)
            if esc and L.get("pie") and not L.get("fixs"):
                hz_ = max(0.0, min(1.0, 1.0 - (py - 0.45) / 0.5)) * 0.42
                if hz_ > 0.02:
                    a_ = im2.getchannel("A"); im2 = Image.blend(im2.convert("RGB"), Image.new("RGB", im2.size, (46, 50, 92)), hz_).convert("RGBA"); im2.putalpha(a_)
            if L.get("hud"):   # carteles: se pegan al final, sin que los apague la luz de la escena
                hud.append((im2, (int(px * CW - im2.width / 2), int(py * CH - im2.height / 2)))); continue
            if L.get("pie"):
                fx_, fy_ = int(px * CW), int(py * CH)
                if luz and _luz is not None and al > 0.02 and not L.get("nosh"): _luz.sombra(cv, im2, fx_, fy_, luz, dirx)
                cv.paste(im2, (fx_ - im2.width // 2, fy_ - im2.height), im2)
            else:
                cv.paste(im2, (int(px * CW - im2.width / 2), int(py * CH - im2.height / 2)), im2)
            if rball:
                bi = _limg(_apath(ep, "L_B")); hb = max(2, int(CH * rball[2] * 2.0))
                if "tint" not in _GL:
                    from PIL import ImageChops as _IC
                    tb = bi.copy(); rgb_ = _IC.multiply(tb.convert("RGB"), Image.new("RGB", tb.size, (255, 96, 118))); rgb_ = tb.convert("RGB"); rgb_.putalpha(tb.getchannel("A").point(lambda v: 255 if v > 24 else v)); _GL["tint"] = rgb_
                b2 = _GL["tint"].resize((max(2, int(bi.width * hb / bi.height)), hb), Image.BILINEAR)
                if not L.get("hang", True):   # rueda por el piso hacia la izquierda, girando
                    ur_ = in_out_cubic(min(1.0, max(0.0, (lt - tc - 0.7) / 1.3))); rad_ = 0.43 * hb; pf_ = L["p0"][1] * CH - rad_
                    dist_ = 0.75 * CW * ur_; cyb = rball[1] * CH + (pf_ - rball[1] * CH) * min(1.0, max(0.0, (lt - tc - 0.5) / 0.3)) ** 2
                    cxb = rball[0] * CW - dist_; q_ = int(hb * 1.3); sq_ = Image.new('RGBA', (q_, q_), (0, 0, 0, 0)); sq_.paste(b2, ((q_ - b2.width) // 2, int(q_ / 2 - 0.57 * hb))); b2 = sq_.rotate(math.degrees(dist_ / max(1.0, rad_)), resample=Image.BILINEAR)
                    rball = (cxb / CW, cyb / CH, rball[2])
                bx_ = int(rball[0] * CW - b2.width / 2); by_ = int(rball[1] * CH - b2.height * (0.57 if L.get('hang', True) else 0.5))
                if L.get("hang", True) and rball[2] > 0.01: ImageDraw.Draw(cv).line([(rball[0] * CW, by_ + b2.height * 0.03), (rball[0] * CW, 0)], fill=(24, 26, 40), width=3)
                cv.paste(b2, (bx_, by_), b2)
            elif bola:
                bi = _limg(_apath(ep, "L_B")); hb = int(CH * _lerp(L.get("s0", 0.4), L.get("s1", L.get("s0", 0.4)), u) * 1.05)
                b2 = bi.resize((max(2, int(bi.width * hb / bi.height)), hb), Image.BILINEAR)
                b2 = b2.rotate(r, resample=Image.BICUBIC, expand=True) if r else b2
                cv.paste(b2, (int(px * CW - b2.width / 2), int(py * CH - b2.height / 2)), b2)
        if esc:
            _fx(cv, esc, lt, "post")
            for gl in esc["glows"]:
                gs = int(gl["r"] * CW * 2); gk_ = (gs, gl["c"]); gi = _GL.get(gk_) or _GL.setdefault(gk_, _mk_glow(gs, gl["c"]))
                fk = 1 + 0.07 * math.sin(lt * 13 + gl["flick"] * 2.1) + 0.04 * math.sin(lt * 29 + gl["flick"]) - (0.45 if gl["flick"] >= 2 and _hh(int(lt * 11), gl["flick"]) > 0.9 else 0.0) + 0.05 * math.sin(lt * 3.1)
                al_ = gi.getchannel("A").point(lambda v, a=gl["a"] / 255.0 * fk: int(min(255, v * a)))
                cv.paste(gi.convert("RGB"), (int(gl["x"] * CW - gs / 2), int(gl["y"] * CH - gs / 2)), al_)
            if esc.get("fog"):
                fg_ = _fog(); off = int((lt * 24 + seed * 40) % CW); fa = esc["fog"]["a"]
                for ox in (-off, CW - off):
                    cv.paste((150, 160, 200), (ox, int(esc["fog"]["y"] * CH)), fg_.point(lambda v, a=fa / 255.0: int(v * a)))
            for lim, par in esc["fg"]: _paste_par(cv, lim, par, fxe)
        for hi_, hp_ in hud: cv.paste(hi_, hp_, hi_)
        z = _lerp(z0, z1, e); cw, ch = CW / z, CH / z
        x0 = max(0.0, min(CW - cw, fx * CW - cw / 2)); y0 = max(0.0, min(CH - ch, fy * CH - ch / 2))
        img = cv.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))
        if flash > 0: img = Image.blend(img, Image.new("RGB", (W, H), (255, 255, 255)), 0.7 * flash)
        return img
    return f


for _jf in sorted(_glob.glob(_os.path.join(_ASSETS, "*_lay.json"))):
    _ep = _os.path.basename(_jf).split("_")[0]
    for _id, _sp in _json.load(open(_jf)).items():
        EXTRA2[_id] = _layers_scene(_ep, _sp, sum(map(ord, _id)) % 97)

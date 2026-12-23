"""Escenarios procedurales con profundidad: capas con paralaje (far/mid/ground/near), luces (glows) y primer plano (fg)."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
CW, CH = 1080, 1920
HZ = int(CH * 0.45); VP = (CW // 2, HZ)
_C = {}

def _grad(w, h, c0, c1):
    t = np.linspace(0, 1, h)[:, None, None]; a = (np.array(c0)[None, None, :] * (1 - t) + np.array(c1)[None, None, :] * t)
    return Image.fromarray(np.broadcast_to(a, (h, w, 3)).astype(np.uint8)).convert("RGBA")

def _glow(size, c, a=255, blur=0.5):
    w = h = size; y, x = np.mgrid[0:h, 0:w]; d = np.hypot(x - w / 2, y - h / 2) / (w / 2); al = np.clip(1 - d, 0, 1) ** 2 * a
    im = Image.new("RGBA", (w, h), c + (0,)); im.putalpha(Image.fromarray(al.astype(np.uint8))); return im

def _cone(w, h, c, a=70):
    """cono de luz vertical (angosto arriba, ancho abajo)"""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.polygon([(w // 2 - 16, 0), (w // 2 + 16, 0), (w, h), (0, h)], fill=c + (a,))
    return im.filter(ImageFilter.GaussianBlur(14))

def _houses(d, x0, x1, base, rs, col, win=(255, 214, 120), lit=.4, hmin=300, hmax=520):
    x = x0
    while x < x1:
        w = rs.randint(190, 300); h = rs.randint(hmin, hmax)
        d.rectangle([x, base - h, x + w, base], fill=col)
        if rs.random() < .6: d.polygon([(x - 12, base - h), (x + w // 2, base - h - rs.randint(60, 120)), (x + w + 12, base - h)], fill=col)
        for wx in range(x + 28, x + w - 50, 78):
            for wy in range(base - h + 40, base - 90, 120):
                on = rs.random() < lit; d.rectangle([wx, wy, wx + 46, wy + 64], fill=(win + (255,)) if on else (14, 18, 36, 255))
        d.rectangle([x + w // 2 - 24, base - 110, x + w // 2 + 24, base], fill=(12, 14, 30, 255)); x += w + rs.randint(10, 60)

def calle():
    rs = random.Random(3); L = {"back": [], "fg": [], "glows": []}
    far = _grad(CW, CH, (16, 20, 52), (60, 44, 98)); d = ImageDraw.Draw(far)
    for _ in range(90): d.ellipse([(x := rs.randint(0, CW)), (y := rs.randint(0, HZ - 200)), x + 3, y + 3], fill=(230, 230, 255, rs.randint(80, 220)))
    far.alpha_composite(_glow(900, (150, 190, 255), 120), (570 - 450 + 130, 300 - 450 + 80)); d.ellipse([740, 250, 880, 390], fill=(238, 240, 255, 255))
    sk = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); sd = ImageDraw.Draw(sk); _houses(sd, -40, CW + 40, HZ + 10, rs, (30, 36, 78, 255), lit=.25, hmin=160, hmax=300)
    far.alpha_composite(sk); L["back"].append((far, .12))
    mid = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); md = ImageDraw.Draw(mid)
    _houses(md, -80, 420, HZ + 120, rs, (36, 42, 92, 255), lit=.5, hmin=340, hmax=520); _houses(md, 640, CW + 80, HZ + 120, rs, (40, 38, 96, 255), lit=.5, hmin=340, hmax=520)
    md.rectangle([0, HZ + 100, CW, HZ + 126], fill=(24, 26, 60, 255)); L["back"].append((mid, .4))
    gr = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); gd = ImageDraw.Draw(gr)
    gd.polygon([(0, CH), (CW, CH), (CW, HZ + 110), (0, HZ + 110)], fill=(34, 36, 70, 255))               # vereda
    gd.polygon([(VP[0] - 70, HZ + 110), (VP[0] + 70, HZ + 110), (CW + 260, CH), (-260, CH)], fill=(22, 24, 48, 255))   # calle
    for k in range(9):
        t0 = k / 9; t1 = t0 + .05; y0 = HZ + 110 + (CH - HZ - 110) * t0 ** 1.8; y1 = HZ + 110 + (CH - HZ - 110) * t1 ** 1.8
        w0 = 4 + 22 * t0 ** 1.8; w1 = 4 + 22 * t1 ** 1.8; gd.polygon([(VP[0] - w0, y0), (VP[0] + w0, y0), (VP[0] + w1, y1), (VP[0] - w1, y1)], fill=(200, 190, 130, 200))
    gd.line([(VP[0] - 70, HZ + 110), (-260, CH)], fill=(70, 72, 120, 255), width=10); gd.line([(VP[0] + 70, HZ + 110), (CW + 260, CH)], fill=(70, 72, 120, 255), width=10)
    L["back"].append((gr, .85))
    lamp = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); ld = ImageDraw.Draw(lamp)
    lamp.alpha_composite(_cone(520, 760, (255, 201, 74), 80), (40, 780)); ld.rectangle([284, 720, 300, 1560], fill=(12, 14, 30, 255)); ld.rectangle([240, 690, 344, 730], fill=(12, 14, 30, 255)); ld.ellipse([250, 700, 334, 752], fill=(255, 224, 140, 255))
    L["back"].append((lamp, 1.0)); L["glows"].append(dict(x=.27, y=.37, r=.42, c=(255, 201, 74), a=120, flick=1))
    fg = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); fd = ImageDraw.Draw(fg)
    for i in range(14): x = i * 90 - 40; fd.rectangle([x, 1640, x + 40, CH], fill=(8, 10, 22, 255)); fd.polygon([(x, 1640), (x + 20, 1600), (x + 40, 1640)], fill=(8, 10, 22, 255))
    fd.ellipse([-200, 1740, 420, 2100], fill=(6, 8, 18, 255)); L["fg"].append((fg, 1.5)); L["fog"] = dict(y=.62, a=70); L["luz"] = ("farol", -1); return L

def casa():
    rs = random.Random(5); L = {"back": [], "fg": [], "glows": []}
    w = _grad(CW, CH, (52, 46, 86), (30, 28, 58)); d = ImageDraw.Draw(w)
    for x in range(0, CW, 60): d.line([(x, 0), (x, HZ + 60)], fill=(58, 52, 96, 255), width=18)          # papel pintado
    d.rectangle([0, HZ - 10, CW, HZ + 60], fill=(70, 50, 56, 255)); d.rectangle([0, HZ + 40, CW, HZ + 62], fill=(236, 226, 214, 255))    # zocalo
    d.rectangle([690, 330, 950, 760], fill=(18, 24, 56, 255)); d.rectangle([690, 330, 950, 760], outline=(236, 226, 214, 255), width=14); d.line([(820, 330), (820, 760)], fill=(236, 226, 214, 255), width=10)
    d.ellipse([850, 400, 910, 460], fill=(238, 240, 255, 255)); d.polygon([(690, 320), (740, 320), (700, 800), (670, 800)], fill=(150, 40, 60, 255)); d.polygon([(950, 320), (900, 320), (940, 800), (970, 800)], fill=(150, 40, 60, 255))
    for (x0, y0, x1, y1) in ((120, 360, 300, 520), (360, 300, 520, 470)): d.rectangle([x0, y0, x1, y1], fill=(210, 180, 120, 255)); d.rectangle([x0 + 14, y0 + 14, x1 - 14, y1 - 14], fill=(90, 70, 110, 255))
    d.rounded_rectangle([140, HZ - 150, 560, HZ + 30], radius=40, fill=(96, 58, 86, 255))         # sillon
    L["back"].append((w, .25))
    fl = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); fd = ImageDraw.Draw(fl); fd.polygon([(0, CH), (CW, CH), (CW, HZ + 62), (0, HZ + 62)], fill=(92, 58, 52, 255))
    for k in range(-6, 8): fd.line([(VP[0] + k * 36, HZ + 62), (VP[0] + k * 190, CH)], fill=(60, 36, 36, 255), width=5)
    for k in range(1, 10): y = HZ + 62 + (CH - HZ - 62) * (k / 10) ** 1.7; fd.line([(0, y), (CW, y)], fill=(60, 36, 36, 255), width=4)
    fd.ellipse([240, 1180, 840, 1500], fill=(120, 40, 60, 255)); fd.ellipse([300, 1220, 780, 1460], outline=(236, 200, 120, 255), width=8)
    L["back"].append((fl, .8))
    lamp = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); ld = ImageDraw.Draw(lamp); lamp.alpha_composite(_cone(640, 900, (255, 214, 140), 70), (-100, 640))
    ld.rectangle([84, 780, 96, 1560], fill=(14, 14, 28, 255)); ld.polygon([(30, 760), (150, 760), (126, 650), (54, 650)], fill=(255, 224, 150, 255)); L["back"].append((lamp, 1.05))
    tree = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); td = ImageDraw.Draw(tree)
    for i, (hw, y) in enumerate(((150, 1040), (190, 1160), (230, 1290))): td.polygon([(900, y - 190), (900 - hw, y), (900 + hw, y)], fill=(24, 74, 54, 255))
    td.rectangle([884, 1290, 916, 1360], fill=(80, 50, 34, 255))
    for i in range(16): x = rs.randint(780, 1020); y = rs.randint(900, 1280); td.ellipse([x, y, x + 16, y + 16], fill=rs.choice([(255, 80, 90, 255), (255, 214, 90, 255), (120, 200, 255, 255)]))
    td.polygon([(900, 830), (912, 862), (946, 862), (918, 882), (930, 918), (900, 896), (870, 918), (882, 882), (854, 862), (888, 862)], fill=(255, 220, 90, 255))
    L["back"].append((tree, 1.1)); L["glows"].append(dict(x=.12, y=.36, r=.5, c=(255, 214, 140), a=110, flick=1)); L["glows"].append(dict(x=.83, y=.58, r=.26, c=(255, 120, 150), a=60, flick=2))
    fg = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); fd = ImageDraw.Draw(fg); fd.polygon([(0, CH), (0, 1600), (260, 1700), (200, CH)], fill=(8, 8, 18, 255)); L["fg"].append((fg, 1.5)); L["luz"] = ("lampara", -1); return L

def pasillo():
    rs = random.Random(7); L = {"back": [], "fg": [], "glows": []}
    p = Image.new("RGBA", (CW, CH), (10, 12, 24, 255)); d = ImageDraw.Draw(p); fw = 120   # fondo del pasillo
    d.polygon([(0, 0), (CW, 0), (VP[0] + fw, HZ - 120), (VP[0] - fw, HZ - 120)], fill=(78, 100, 98, 255))      # techo
    d.polygon([(0, CH), (CW, CH), (VP[0] + fw, HZ + 120), (VP[0] - fw, HZ + 120)], fill=(44, 62, 70, 255))    # piso
    d.polygon([(0, 0), (0, CH), (VP[0] - fw, HZ + 120), (VP[0] - fw, HZ - 120)], fill=(58, 86, 86, 255))        # pared izq
    d.polygon([(CW, 0), (CW, CH), (VP[0] + fw, HZ + 120), (VP[0] + fw, HZ - 120)], fill=(52, 78, 80, 255))      # pared der
    p.alpha_composite(_glow(900, (2, 3, 8), 255), (VP[0] - 450, HZ - 40 - 450))   # el fondo se pierde en la oscuridad (sin cuadro)
    def wp(side, x, fr):
        u = x / (VP[0] - fw) if side < 0 else (CW - x) / (VP[0] - fw)    # 0 cerca, 1 lejos
        yb = CH + (HZ + 120 - CH) * u; yt = 0 + (HZ - 120) * u; return (x, yb + (yt - yb) * fr)
    for side in (-1, 1):
        for (ua, ub) in ((.08, .22), (.36, .46), (.58, .66), (.76, .82)):
            xa = (ua * (VP[0] - fw)) if side < 0 else CW - ua * (VP[0] - fw); xb = (ub * (VP[0] - fw)) if side < 0 else CW - ub * (VP[0] - fw)
            q = [wp(side, xa, 0), wp(side, xa, .74), wp(side, xb, .74), wp(side, xb, 0)]; d.polygon(q, fill=(70, 46, 40, 255), outline=(14, 18, 24, 255))
            m = [wp(side, xa, 0), wp(side, xa, .78), wp(side, xb, .78), wp(side, xb, 0)]; d.line(m + [m[0]], fill=(200, 210, 200, 255), width=5)
            kx = xa + (xb - xa) * .8; ky = wp(side, kx, .36)[1]; d.ellipse([kx - 6, ky - 6, kx + 6, ky + 6], fill=(255, 210, 120, 255))
            pn = wp(side, xa + (xb - xa) * .5, .6); d.rectangle([pn[0] - 12, pn[1] - 8, pn[0] + 12, pn[1] + 8], fill=(230, 236, 230, 255))
    for k in range(1, 9): y = HZ + 120 + (CH - HZ - 120) * (k / 9) ** 2; d.line([(VP[0] - fw - (y - HZ - 120) * .52, y), (VP[0] + fw + (y - HZ - 120) * .52, y)], fill=(34, 48, 56, 255), width=4)
    L["back"].append((p, .5))
    tubes = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); td = ImageDraw.Draw(tubes)
    for k, t in enumerate((.1, .4, .62, .8)): y = (HZ - 120) * (1 - t) ** 1.2 * .9; ww = 40 + 230 * (1 - t); td.rounded_rectangle([VP[0] - ww, y, VP[0] + ww, y + 22 * (1 - t) + 8], radius=6, fill=(230, 255, 245, 255))
    L["back"].append((tubes, .8)); L["glows"].append(dict(x=.5, y=.12, r=.55, c=(210, 255, 240), a=90, flick=3))
    fg = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); fd = ImageDraw.Draw(fg); fd.polygon([(0, 0), (140, 0), (60, CH), (0, CH)], fill=(6, 8, 16, 255)); fd.polygon([(CW, 0), (CW - 140, 0), (CW - 60, CH), (CW, CH)], fill=(6, 8, 16, 255)); L["fg"].append((fg, 1.4))
    L["fog"] = dict(y=.5, a=55); L["luz"] = ("tubo", 0); return L

BUILD = {"calle": calle, "casa": casa, "pasillo": pasillo}
SH = {"calle": [(292, 1562, 120), (170, 1760, 520)], "casa": [(90, 1562, 150), (900, 1370, 360), (540, 1700, 380)], "plaza": [(292, 1562, 120), (880, HZ + 150, 300)],
      "dormitorio": [(760, HZ + 80, 200), (450, HZ + 80, 420)], "sotano": [(180, HZ + 66, 240), (390, HZ + 66, 190)], "cocina": [(200, HZ + 64, 300)], "azotea": [(820, HZ + 110, 260)], "tienda": [(850, HZ + 66, 340)], "bosque": []}
def _depth(L):
    """oscurece el piso hacia el horizonte y los bordes: refuerza la profundidad"""
    g = np.zeros((CH, CW), np.uint8); y = np.arange(CH)[:, None]; v = np.clip((HZ + 140 - y) / 260.0, 0, 1) * 70 + np.clip((y - 1500) / 420.0, 0, 1) * 90
    x = np.arange(CW)[None, :]; v = v + (np.abs(x - CW / 2) / (CW / 2)) ** 3 * 70
    im = Image.new("RGBA", (CW, CH), (4, 6, 16, 0)); im.putalpha(Image.fromarray(np.clip(v, 0, 140).astype(np.uint8))); L["fg"].insert(0, (im, 1.0))
def build(name):
    if name not in _C:
        _C[name] = BUILD[name](); _C[name]["sh"] = SH.get(name, []); _depth(_C[name])
    return _C[name]


# ---------- escenarios adicionales (biblioteca) ----------
def _wall(c0, c1, stripe=None):
    im = _grad(CW, CH, c0, c1); d = ImageDraw.Draw(im)
    if stripe:
        for x in range(0, CW, 64): d.line([(x, 0), (x, HZ + 60)], fill=stripe, width=16)
    return im

def _floor(im, col, line, y0=None, planks=True):
    y0 = y0 or HZ + 62; d = ImageDraw.Draw(im); d.polygon([(0, CH), (CW, CH), (CW, y0), (0, y0)], fill=col)
    if planks:
        for k in range(-7, 9): d.line([(VP[0] + k * 34, y0), (VP[0] + k * 200, CH)], fill=line, width=5)
    for k in range(1, 10): y = y0 + (CH - y0) * (k / 10) ** 1.7; d.line([(0, y), (CW, y)], fill=line, width=4)
    d.rectangle([0, y0 - 24, CW, y0 + 2], fill=(236, 226, 214, 255))

def _win(d, x0, y0, x1, y1, moon=True, frame=(236, 226, 214, 255)):
    d.rectangle([x0, y0, x1, y1], fill=(18, 24, 56, 255)); d.rectangle([x0, y0, x1, y1], outline=frame, width=14); d.line([((x0 + x1) // 2, y0), ((x0 + x1) // 2, y1)], fill=frame, width=10)
    if moon: d.ellipse([x1 - 90, y0 + 50, x1 - 30, y0 + 110], fill=(238, 240, 255, 255))

def _base(): return {"back": [], "fg": [], "glows": []}
def _vig(L): L["fg"].append((_edge(), 1.4))
def _edge():
    if "edge" not in _C:
        im = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.polygon([(0, CH), (0, 1560), (240, 1680), (180, CH)], fill=(6, 8, 16, 255)); d.polygon([(CW, CH), (CW, 1600), (CW - 220, 1700), (CW - 160, CH)], fill=(6, 8, 16, 255)); _C["edge"] = im
    return _C["edge"]

def dormitorio():
    L = _base(); w = _wall((44, 40, 82), (28, 26, 56), (52, 48, 90)); d = ImageDraw.Draw(w); _win(d, 700, 320, 940, 740)
    d.rectangle([60, 300, 250, 800], fill=(40, 30, 40, 255)); d.line([(155, 300), (155, 800)], fill=(20, 14, 22, 255), width=8)       # placard
    d.rectangle([260, HZ - 80, 640, HZ + 70], fill=(70, 70, 140, 255)); d.rectangle([260, HZ - 140, 330, HZ + 70], fill=(150, 150, 210, 255))   # cama
    d.rectangle([300, HZ - 150, 400, HZ - 90], fill=(230, 230, 245, 255)); L["back"].append((w, .25))
    fl = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); _floor(fl, (84, 56, 54, 255), (56, 36, 36, 255)); fd = ImageDraw.Draw(fl); fd.ellipse([300, 1300, 900, 1560], fill=(60, 80, 120, 255)); L["back"].append((fl, .8))
    nt = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); nd = ImageDraw.Draw(nt); nd.rectangle([700, 880, 820, HZ + 70], fill=(96, 60, 50, 255)); nd.polygon([(730, 790), (790, 790), (810, 880), (710, 880)], fill=(255, 224, 150, 255)); L["back"].append((nt, 1.0))
    L["glows"].append(dict(x=.7, y=.43, r=.4, c=(255, 214, 140), a=110, flick=1)); _vig(L); L["fog"] = dict(y=.7, a=35); L["luz"] = ("lampara", 1); return L

def cocina():
    L = _base(); w = _wall((60, 74, 84), (40, 52, 66)); d = ImageDraw.Draw(w)
    for x in range(0, CW, 90):
        for y in range(240, HZ + 60, 90): d.rectangle([x, y, x + 86, y + 86], outline=(150, 170, 180, 255), width=3)
    d.rectangle([80, 380, 330, HZ + 60], fill=(210, 214, 222, 255)); d.rectangle([80, 380, 330, 520], outline=(120, 124, 140, 255), width=6)    # heladera
    d.rectangle([400, HZ - 20, CW, HZ + 62], fill=(86, 70, 62, 255)); d.rectangle([420, 300, 620, 520], fill=(40, 36, 52, 255)); _win(d, 700, 300, 950, 620)
    L["back"].append((w, .25)); fl = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); fd = ImageDraw.Draw(fl); _floor(fl, (180, 180, 190, 255), (70, 70, 90, 255), planks=False)
    for i in range(-8, 9):
        for j in range(8):
            if (i + j) % 2: y0 = HZ + 62 + (CH - HZ - 62) * (j / 8) ** 1.6; y1 = HZ + 62 + (CH - HZ - 62) * ((j + 1) / 8) ** 1.6; fd.polygon([(VP[0] + i * (60 + 300 * j / 8), y0), (VP[0] + (i + 1) * (60 + 300 * j / 8), y0), (VP[0] + (i + 1) * (60 + 300 * (j + 1) / 8), y1), (VP[0] + i * (60 + 300 * (j + 1) / 8), y1)], fill=(60, 60, 84, 255))
    L["back"].append((fl, .8)); lp = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); ImageDraw.Draw(lp).line([(540, 0), (540, 420)], fill=(20, 20, 30, 255), width=6)
    lp.alpha_composite(_cone(700, 1200, (255, 230, 170), 60), (190, 420)); ImageDraw.Draw(lp).polygon([(440, 420), (640, 420), (600, 370), (480, 370)], fill=(255, 232, 170, 255)); L["back"].append((lp, 1.0))
    L["glows"].append(dict(x=.5, y=.22, r=.5, c=(255, 230, 170), a=120, flick=2)); _vig(L); L["luz"] = ("lampara", 0); return L

def sotano():
    L = _base(); w = _grad(CW, CH, (30, 28, 36), (18, 18, 26)); d = ImageDraw.Draw(w)
    for y in range(120, HZ + 80, 56):
        for x in range(0, CW, 120): off = 60 if (y // 56) % 2 else 0; d.rectangle([x - off, y, x - off + 116, y + 52], fill=(70, 50, 48, 255), outline=(38, 28, 30, 255), width=3)
    for x in (200, 540, 880): d.rectangle([x, 0, x + 26, HZ + 70], fill=(60, 66, 80, 255))
    d.line([(0, 180), (CW, 220)], fill=(60, 66, 80, 255), width=22); L["back"].append((w, .25))
    st = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
    for k in range(10): sd.polygon([(700 + k * 30, 200 + k * 60), (1080, 200 + k * 60), (1080, 260 + k * 60), (700 + k * 30, 260 + k * 60)], fill=(110, 76, 56, 255), outline=(40, 28, 24, 255))
    for (x, y, wd) in ((80, HZ - 120, 200), (300, HZ - 80, 150)): sd.rectangle([x, y, x + wd, HZ + 60], fill=(120, 90, 56, 255), outline=(50, 34, 20, 255), width=6)
    L["back"].append((st, .5)); fl = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); _floor(fl, (52, 52, 64, 255), (34, 34, 44, 255), planks=False); L["back"].append((fl, .85))
    bu = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); bd = ImageDraw.Draw(bu); bd.line([(540, 0), (540, 480)], fill=(20, 20, 30, 255), width=6); bd.ellipse([500, 470, 580, 530], fill=(255, 232, 150, 255)); L["back"].append((bu, 1.0))
    L["glows"].append(dict(x=.5, y=.26, r=.6, c=(255, 214, 140), a=130, flick=3)); _vig(L); L["fog"] = dict(y=.72, a=60); L["luz"] = ("linterna", 0); return L

def hospital():
    L = pasillo.__wrapped__() if hasattr(pasillo, "__wrapped__") else pasillo(); return L

def iglesia():
    L = _base(); w = _grad(CW, CH, (30, 28, 56), (14, 14, 30)); d = ImageDraw.Draw(w); fw = 200
    d.polygon([(VP[0] - fw, HZ - 160), (VP[0] + fw, HZ - 160), (VP[0] + fw, HZ + 110), (VP[0] - fw, HZ + 110)], fill=(52, 48, 84, 255)); d.rounded_rectangle([VP[0] - 70, HZ - 320, VP[0] + 70, HZ - 160], radius=60, fill=(60, 120, 150, 255))
    d.rectangle([VP[0] - 14, HZ - 270, VP[0] + 14, HZ - 190], fill=(236, 226, 214, 255)); d.rectangle([VP[0] - 44, HZ - 240, VP[0] + 44, HZ - 218], fill=(236, 226, 214, 255))
    for side in (-1, 1):
        d.polygon([(VP[0] + side * fw, HZ - 160), (VP[0] + side * 520, 0), (VP[0] + side * 540, CH), (VP[0] + side * fw, HZ + 110)], fill=(38, 34, 66, 255))
        for k in range(4): x = VP[0] + side * (fw + 70 + k * 80); d.rounded_rectangle([x - 22, 300 - k * 30, x + 22, 560], radius=22, fill=(90, 60, 130, 255))
    L["back"].append((w, .3)); fl = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); _floor(fl, (70, 62, 80, 255), (40, 36, 52, 255)); fd = ImageDraw.Draw(fl)
    for side in (-1, 1):
        for k in range(5): t = k / 5; yb = HZ + 110 + (CH - HZ - 110) * t ** 1.6; xx = VP[0] + side * (fw + 60 + 260 * t ** 1.4); fd.rectangle([min(xx, xx - side * 220 * (.3 + t)), yb - 90 * (.3 + t), max(xx, xx - side * 220 * (.3 + t)), yb], fill=(110, 76, 56, 255), outline=(40, 28, 24, 255), width=3)
    fd.rectangle([VP[0] - 230, HZ + 40, VP[0] + 230, HZ + 120], fill=(236, 226, 214, 255)); L["back"].append((fl, .8))
    for x in (VP[0] - 160, VP[0] - 70, VP[0] + 70, VP[0] + 160): L["glows"].append(dict(x=x / CW, y=.45, r=.14, c=(255, 150, 60), a=130, flick=int(x) % 5))
    _vig(L); L["fog"] = dict(y=.66, a=45); L["luz"] = ("vela", 0); return L

def plaza():
    rs = random.Random(11); L = _base(); sk = _grad(CW, CH, (14, 18, 46), (56, 42, 94)); d = ImageDraw.Draw(sk)
    for _ in range(80): d.ellipse([(x := rs.randint(0, CW)), (y := rs.randint(0, HZ - 150)), x + 3, y + 3], fill=(230, 230, 255, 200))
    sk.alpha_composite(_glow(800, (150, 190, 255), 110), (620 - 400, 260 - 400)); d.ellipse([560, 210, 680, 330], fill=(238, 240, 255, 255)); _houses(d, -40, CW + 40, HZ + 10, rs, (26, 32, 70, 255), lit=.3, hmin=200, hmax=360); L["back"].append((sk, .12))
    tr = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); td = ImageDraw.Draw(tr)
    for x in (100, 420, 760, 980):
        td.rectangle([x - 14, HZ - 280, x + 14, HZ + 100], fill=(20, 16, 24, 255))
        for a in range(-3, 4): td.line([(x, HZ - 200 - abs(a) * 20), (x + a * 70, HZ - 380 + abs(a) * 40)], fill=(20, 16, 24, 255), width=10)
    L["back"].append((tr, .45)); gr = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); gd = ImageDraw.Draw(gr); gd.polygon([(0, CH), (CW, CH), (CW, HZ + 100), (0, HZ + 100)], fill=(30, 46, 50, 255))
    gd.polygon([(VP[0] - 60, HZ + 100), (VP[0] + 60, HZ + 100), (CW, CH), (0, CH)], fill=(96, 90, 100, 255)); gd.rectangle([760, HZ + 40, 1010, HZ + 70], fill=(110, 76, 56, 255)); gd.rectangle([770, HZ + 70, 790, HZ + 150], fill=(20, 16, 24, 255)); gd.rectangle([980, HZ + 70, 1000, HZ + 150], fill=(20, 16, 24, 255))
    L["back"].append((gr, .85)); lp = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); ld = ImageDraw.Draw(lp); lp.alpha_composite(_cone(520, 760, (255, 201, 74), 80), (40, 780)); ld.rectangle([284, 720, 300, 1560], fill=(12, 14, 30, 255)); ld.ellipse([250, 700, 334, 752], fill=(255, 224, 140, 255)); L["back"].append((lp, 1.0))
    L["glows"].append(dict(x=.27, y=.37, r=.42, c=(255, 201, 74), a=120, flick=1)); _vig(L); L["fog"] = dict(y=.6, a=60); L["luz"] = ("farol", -1); return L

def bosque():
    rs = random.Random(13); L = _base(); sk = _grad(CW, CH, (10, 16, 36), (30, 36, 70)); d = ImageDraw.Draw(sk); sk.alpha_composite(_glow(900, (150, 190, 255), 90), (820 - 450, 300 - 450)); d.ellipse([760, 240, 880, 360], fill=(238, 240, 255, 255)); L["back"].append((sk, .1))
    for k, (col, n, par, h) in enumerate(((  (22, 30, 56, 255), 9, .25, 620), ((16, 22, 44, 255), 7, .5, 800), ((10, 14, 30, 255), 5, .8, 1000))):
        im = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); id_ = ImageDraw.Draw(im)
        for i in range(n):
            x = int((i + .5) * CW / n + rs.randint(-40, 40)); id_.rectangle([x - 18 - k * 6, HZ - h // 2 + 40, x + 18 + k * 6, HZ + 150 + k * 40], fill=col)
            for a in range(3): y = HZ - h // 2 + 90 + a * 90; id_.line([(x, y), (x + rs.choice((-1, 1)) * rs.randint(90, 200), y - rs.randint(50, 120))], fill=col, width=14 - k * 2)
        L["back"].append((im, par))
    gr = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); gd = ImageDraw.Draw(gr); gd.polygon([(0, CH), (CW, CH), (CW, HZ + 120), (0, HZ + 120)], fill=(20, 30, 34, 255)); gd.polygon([(VP[0] - 50, HZ + 120), (VP[0] + 50, HZ + 120), (CW - 120, CH), (120, CH)], fill=(54, 50, 56, 255)); L["back"].append((gr, .9))
    fg = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); fd = ImageDraw.Draw(fg)
    for x in (30, 1040): fd.rectangle([x - 40, 0, x + 40, CH], fill=(6, 8, 14, 255))
    L["fg"].append((fg, 1.6)); L["glows"].append(dict(x=.76, y=.15, r=.5, c=(150, 190, 255), a=70, flick=1)); L["fog"] = dict(y=.62, a=90); L["luz"] = ("luna", -1); return L

def azotea():
    rs = random.Random(17); L = _base(); sk = _grad(CW, CH, (12, 16, 44), (60, 44, 98)); d = ImageDraw.Draw(sk)
    for _ in range(100): d.ellipse([(x := rs.randint(0, CW)), (y := rs.randint(0, HZ)), x + 3, y + 3], fill=(230, 230, 255, 200))
    sk.alpha_composite(_glow(900, (150, 190, 255), 110), (260 - 450, 300 - 450)); d.ellipse([200, 240, 320, 360], fill=(238, 240, 255, 255)); sd = ImageDraw.Draw(sk); _houses(sd, -40, CW + 40, HZ + 40, rs, (28, 34, 74, 255), lit=.4, hmin=200, hmax=520); L["back"].append((sk, .12))
    tk = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); td = ImageDraw.Draw(tk); td.ellipse([700, 500, 960, 600], fill=(70, 74, 100, 255)); td.rectangle([700, 550, 960, 800], fill=(70, 74, 100, 255)); td.rectangle([730, 800, 740, HZ + 100], fill=(30, 30, 40, 255)); td.rectangle([920, 800, 930, HZ + 100], fill=(30, 30, 40, 255))
    td.line([(80, 760), (560, 760)], fill=(60, 60, 80, 255), width=6)
    for x in range(120, 560, 140): td.polygon([(x, 760), (x + 110, 760), (x + 100, 1000), (x + 10, 1000)], fill=(220, 220, 235, 255))
    L["back"].append((tk, .5)); gr = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); gd = ImageDraw.Draw(gr); gd.polygon([(0, CH), (CW, CH), (CW, HZ + 100), (0, HZ + 100)], fill=(64, 66, 90, 255)); gd.rectangle([0, HZ + 100, CW, HZ + 140], fill=(110, 112, 140, 255))
    for k in range(1, 9): y = HZ + 140 + (CH - HZ - 140) * (k / 9) ** 1.7; gd.line([(0, y), (CW, y)], fill=(46, 48, 68, 255), width=4)
    L["back"].append((gr, .9)); _vig(L); L["fog"] = dict(y=.55, a=40); L["luz"] = ("luna", 1); return L

def tienda():
    L = _base(); w = _wall((70, 64, 96), (44, 40, 70)); d = ImageDraw.Draw(w)
    for y in (300, 480): d.rectangle([60, y, CW - 60, y + 18], fill=(110, 80, 56, 255))
    rs = random.Random(19)
    for y in (300, 480):
        for x in range(90, CW - 120, 62): c = rs.choice(((216, 50, 74, 255), (255, 201, 74, 255), (90, 160, 220, 255), (90, 190, 120, 255))); d.rectangle([x, y - 90, x + 44, y], fill=c, outline=(16, 19, 31, 255), width=3)
    d.rectangle([700, 640, 1000, HZ + 60], fill=(110, 80, 56, 255)); d.rectangle([760, 590, 900, 640], fill=(210, 214, 222, 255)); L["back"].append((w, .25))
    fl = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); _floor(fl, (150, 150, 160, 255), (80, 80, 100, 255), planks=False); L["back"].append((fl, .8))
    L["glows"].append(dict(x=.5, y=.1, r=.7, c=(235, 255, 245), a=90, flick=2)); _vig(L); L["luz"] = ("tubo", 0); return L

BUILD.update({"dormitorio": dormitorio, "cocina": cocina, "sotano": sotano, "hospital": hospital, "iglesia": iglesia, "plaza": plaza, "bosque": bosque, "azotea": azotea, "tienda": tienda})


def calle_auto():
    """calle con un auto sucio estacionado a la derecha (vidrio polvoriento)"""
    L = calle(); car = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); d = ImageDraw.Draw(car)
    d.rounded_rectangle([560, 1060, 1040, 1270], radius=50, fill=(96, 98, 112, 255), outline=(10, 12, 24, 255), width=8)
    d.polygon([(640, 1060), (720, 930), (900, 930), (980, 1060)], fill=(86, 88, 102, 255), outline=(10, 12, 24, 255)); d.polygon([(668, 1052), (730, 950), (890, 950), (950, 1052)], fill=(176, 190, 196, 255))
    for x in (680, 920): d.ellipse([x - 62, 1210, x + 62, 1334], fill=(16, 18, 28, 255)); d.ellipse([x - 28, 1244, x + 28, 1300], fill=(120, 122, 140, 255))
    d.ellipse([1000, 1110, 1040, 1150], fill=(255, 224, 140, 255)); L["back"].append((car, 1.0)); L["sh"] = []; return L
BUILD["calle_auto"] = calle_auto


def _comedor(vela=0):
    """comedor de Nochebuena visto de frente (la mesa y la gente van en capas, ver mesa.py). vela: 0 lampara, 1 vela, 2 a oscuras"""
    L = _base(); w = _wall((46, 74, 96), (30, 50, 72), (52, 82, 106)); d = ImageDraw.Draw(w)
    d.rectangle([0, 1010, CW, CH], fill=(40, 30, 40, 255)); d.rectangle([0, 1000, CW, 1024], fill=(214, 200, 184, 255))
    for (x0, y0, x1, y1) in ((60, 330, 230, 540), (290, 420, 420, 580)):
        d.rectangle([x0, y0, x1, y1], fill=(196, 160, 96, 255)); d.rectangle([x0 + 14, y0 + 14, x1 - 14, y1 - 14], fill=(58, 62, 92, 255)); d.ellipse([(x0 + x1) // 2 - 26, y0 + 46, (x0 + x1) // 2 + 26, y0 + 108], fill=(150, 130, 130, 255)); d.pieslice([(x0 + x1) // 2 - 50, y0 + 105, (x0 + x1) // 2 + 50, y0 + 235], 180, 360, fill=(110, 90, 110, 255))
    d.rectangle([60, 556, 230, 560], fill=(20, 30, 44, 255)); _win(d, 720, 300, 990, 720)
    d.polygon([(690, 280), (770, 280), (724, 760), (680, 760)], fill=(150, 36, 58, 255)); d.polygon([(1020, 280), (940, 280), (986, 760), (1030, 760)], fill=(150, 36, 58, 255)); d.rectangle([670, 268, 1040, 288], fill=(196, 160, 96, 255))
    d.ellipse([500, 300, 640, 440], fill=(236, 226, 206, 255), outline=(120, 80, 50, 255), width=12); d.line([(570, 370), (570, 322)], fill=(16, 19, 31, 255), width=7); d.line([(570, 370), (563, 334)], fill=(16, 19, 31, 255), width=9)   # reloj: casi las 12
    import math as _m
    for i in range(0, 1081, 6): y = 150 + 46 * abs(_m.sin(i / 1080 * _m.pi * 3)); d.ellipse([i - 13, y - 13, i + 13, y + 13], fill=(26, 84, 60, 255))   # guirnalda
    if vela: w = Image.blend(w.convert("RGB"), Image.new("RGB", w.size, (14, 9, 18) if vela == 2 else (196, 112, 58)), .88 if vela == 2 else .62).convert("RGBA")
    L["back"].append((w, 1.0))
    if vela == 1: L["glows"] += [dict(x=.5, y=.5, r=.75, c=(255, 150, 60), a=120, flick=2), dict(x=.5, y=.53, r=.22, c=(255, 226, 150), a=150, flick=1)]
    elif vela == 0: L["glows"].append(dict(x=.5, y=.2, r=.7, c=(255, 214, 140), a=70, flick=1))
    L["luz"] = ("vela" if vela else "lampara", 0); return L
BUILD.update({"comedor": lambda: _comedor(0), "comedor_vela": lambda: _comedor(1), "comedor_osc": lambda: _comedor(2)})

# ---------- vida: efectos animados por escenario (los dibuja el motor, ver _fx en scenes_extra2.py) ----------
def _tree_pts(n=16, seed=3):
    r = random.Random(seed); out = []
    for _ in range(n):
        y = r.randint(930, 1290); w = max(20, (y - 850) * .5); x = 900 + r.randint(-int(w), int(w)); out.append((x, y, r.choice([(255, 80, 90), (255, 214, 90), (120, 200, 255), (160, 255, 160)])))
    return out
import math as _mm
_GUIR = [(int(i * 60 + 30), int(170 + 46 * abs(_mm.sin((i * 60 + 30) / 1080 * _mm.pi * 3))), [(255, 80, 90), (255, 214, 90), (120, 200, 255), (160, 255, 160)][i % 4]) for i in range(18)]
FX = {
 "comedor": [dict(t="blink", st="pre", pts=_GUIR, hz=.7), dict(t="twinkle", st="pre", n=26, box=(734, 320, 976, 700)), dict(t="motes", st="post", n=22, box=(100, 300, 980, 1000))],
 "comedor_vela": [dict(t="twinkle", st="pre", n=26, box=(734, 320, 976, 700)), dict(t="motes", st="post", n=26, box=(300, 500, 800, 1100))],
 "comedor_osc": [dict(t="twinkle", st="pre", n=26, box=(734, 320, 976, 700))],
 "calle": [dict(t="twinkle", st="pre", n=40, box=(0, 0, 1080, 700)), dict(t="cloud", st="pre", x=810, y=320), dict(t="snow", st="post", n=70)],
 "casa": [dict(t="blink", st="pre", pts=_tree_pts(), hz=.8), dict(t="motes", st="post", n=26, box=(40, 700, 520, 1500)), dict(t="cloud", st="pre", x=820, y=420)],
 "pasillo": [dict(t="drop", st="post")],
 "hospital": [dict(t="drop", st="post")],
 "bosque": [dict(t="fly", st="pre", n=14, box=(0, 760, 1080, 1500)), dict(t="owl", st="pre", x=170, y=720), dict(t="leaves", st="post", n=16), dict(t="cloud", st="pre", x=820, y=300)],
 "plaza": [dict(t="twinkle", st="pre", n=40, box=(0, 0, 1080, 650)), dict(t="snow", st="post", n=80), dict(t="cloud", st="pre", x=620, y=270)],
 "azotea": [dict(t="twinkle", st="pre", n=50, box=(0, 0, 1080, 800)), dict(t="snow", st="post", n=60), dict(t="cloud", st="pre", x=260, y=300)],
 "dormitorio": [dict(t="cloud", st="pre", x=880, y=420), dict(t="motes", st="post", n=20, box=(600, 700, 1000, 1400))],
 "iglesia": [dict(t="motes", st="post", n=30, box=(200, 300, 900, 1400))],
 "sotano": [dict(t="motes", st="post", n=24, box=(300, 300, 800, 1400)), dict(t="drop", st="post", rate=.93)],
 "cocina": [dict(t="drop", st="post", rate=.95), dict(t="motes", st="post", n=18, box=(300, 420, 780, 1300))],
 "tienda": [dict(t="drop", st="post", rate=.94)],
 "calle_auto": [dict(t="twinkle", st="pre", n=40, box=(0, 0, 1080, 700)), dict(t="cloud", st="pre", x=810, y=320), dict(t="snow", st="post", n=70)],
}
_b = build
def build(name):
    L = _b(name); L["fx"] = FX.get(name, []); return L

# ---------- living de Nochebuena (ep. 121). Mundo = 1080x1920 con margen lateral (x -120..1200); ver noel.py ----------
LK = "#10131f"; LX0, LW = -120, 1320
def _lv_luces():
    r = random.Random(41); pts = []
    cols = [(255, 74, 86), (255, 209, 72), (92, 190, 255), (120, 240, 140), (255, 130, 220)]
    for k in range(7):   # tiras en diagonal sobre el arbol
        y = 520 + k * 80; hw = 46 + (y - 440) * .30
        for j in range(int(hw // 30) + 2):
            u = -1 + 2 * (j + .5) / (int(hw // 30) + 2)
            pts.append((930 + u * hw, y + 22 * u * u - 14 + u * 22 + r.randint(-7, 7), cols[(k + j) % 5]))
    for i in range(22): x = -90 + i * 60; pts.append((x, 74 + 52 * abs(math.sin(i * .62)), cols[i % 5]))   # guirnalda del techo
    for i in range(7): pts.append((-10 + i * 56, 792 + (i % 2) * 12, cols[(i + 2) % 5]))   # repisa
    return pts

def living_svg(osc=False):
    r = random.Random(12); K = LK; o = []
    a = o.append
    def rect(x, y, w, h, c, sw=6, rx=0, extra=""): a(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{c}" stroke="{K}" stroke-width="{sw}" {extra}/>')
    def path(d, c, sw=6, extra=""): a(f'<path d="{d}" fill="{c}" stroke="{K}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" {extra}/>')
    def line(d, c, sw): a(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>')
    def circ(x, y, rr, c, sw=4): a(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rr}" fill="{c}" stroke="{K}" stroke-width="{sw}"/>')
    def regalo(x, y, w, h, c, cinta, sw=6):   # x,y = esquina inferior izquierda
        rect(x, y - h, w, h, c, sw, 6); rect(x - 8, y - h - 6, w + 16, h * .24, c, sw, 6)
        rect(x + w * .42, y - h - 6, w * .16, h + 6, cinta, 4)
        cx, cy = x + w * .5, y - h - 8; s = w * .22
        path(f"M{cx} {cy} C{cx-s*1.5} {cy-s*1.6} {cx-s*1.8} {cy+s*.1} {cx} {cy} C{cx+s*1.8} {cy+s*.1} {cx+s*1.5} {cy-s*1.6} {cx} {cy}Z", cinta, 5); circ(cx, cy - 2, max(6, s * .26), cinta, 4)
    # pared bordo, papel a rayas y molduras
    rect(LX0, 0, LW, 1090, "#5e1c2c", 0)
    for x in range(LX0, 1200, 92): a(f'<rect x="{x}" y="0" width="40" height="860" fill="#6a2233"/>'); a(f'<path d="M{x+66} 0 V860" stroke="#7a2c3d" stroke-width="5"/>')
    for y in range(210, 820, 130):
        for x in range(LX0 + 20, 1200, 92): a(f'<path d="M{x} {y + (65 if (x//92)%2 else 0)} l8 10 l-8 10 l-8 -10z" fill="#8a3a4a"/>')
    rect(LX0, 860, LW, 232, "#1f4a3c", 0); rect(LX0, 848, LW, 26, "#e0c58c", 5)
    for x in range(LX0 + 24, 1200, 190): rect(x, 902, 150, 150, "#25584a", 6, 8); rect(x + 18, 920, 114, 114, "#1f4a3c", 3, 6)
    rect(LX0, 1070, LW, 24, "#c9a86a", 5)
    # ventana con noche
    rect(392, 318, 296, 530, "#e8d3a4", 8, 10)
    a(f'<defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1236"/><stop offset="1" stop-color="#243a78"/></linearGradient></defs>')
    a(f'<rect x="412" y="338" width="256" height="490" fill="url(#cielo)"/>')
    for _ in range(36): a(f'<circle cx="{r.randint(420,660)}" cy="{r.randint(348,640)}" r="{r.choice((2,2,3))}" fill="#dfe6ff"/>')
    circ(622, 392, 30, "#f3f4ff", 3)
    path("M412 760 L450 706 L478 736 L522 690 L560 742 L600 712 L668 768 V828 H412Z", "#0d1530", 4)
    for x, y in ((440, 750), (520, 724), (596, 742), (634, 766)): a(f'<rect x="{x}" y="{y}" width="14" height="18" fill="#ffd45a"/>')
    line("M540 338 V828 M412 583 H668", "#e8d3a4", 14)
    path("M412 828 Q450 800 490 818 Q540 792 590 820 Q640 802 668 828Z", "#eef3ff", 3); rect(372, 838, 336, 30, "#e0c58c", 6, 6)
    for sg, x in ((1, 340), (-1, 740)):
        path(f"M{x} 300 L{x+sg*128} 300 C{x+sg*104} 470 {x+sg*52} 560 {x+sg*46} 630 C{x+sg*56} 720 {x+sg*86} 800 {x+sg*100} 896 L{x-sg*6} 896Z", "#b8273c", 7)
        for d_ in (26, 56, 86): line(f"M{x+sg*d_} 312 C{x+sg*(d_-6)} 450 {x+sg*24} 560 {x+sg*24} 630 C{x+sg*28} 720 {x+sg*d_*.7} 800 {x+sg*d_*.8} 882", "#8c1a2e", 9)
        rect(min(x - sg * 4, x + sg * 56), 616, 60, 26, "#f1c453", 5, 10)
    rect(322, 282, 436, 24, "#f1c453", 6, 12); circ(322, 294, 18, "#f1c453"); circ(758, 294, 18, "#f1c453")
    # reloj en las 12
    circ(900, 290, 82, "#e0a94a", 7); circ(900, 290, 62, "#fbf4e2", 5)
    for i in range(12): an = i * math.pi / 6; line(f"M{900+50*math.sin(an):.0f} {290-50*math.cos(an):.0f} L{900+57*math.sin(an):.0f} {290-57*math.cos(an):.0f}", K, 4)
    line("M900 290 V243", K, 7); line("M900 290 V258", K, 12); circ(900, 290, 8, "#c0283a", 3)
    # perchero con tres ganchos: MAMA y PULGA con abrigo, PAPA vacio
    rect(8, 452, 326, 30, "#8a5a34", 6, 8)
    for x, n in ((64, "MAMÁ"), (171, "PULGA"), (278, "PAPÁ")):
        rect(x - 48, 412, 96, 38, "#f7ecd0", 4, 7); a(f'<text x="{x}" y="440" font-family="Inter" font-weight="900" font-size="27" text-anchor="middle" fill="{K}">{n}</text>')
    path("M64 492 L40 500 L14 700 L40 712 L46 604 L40 722 Q66 734 100 720 L86 600 L98 712 L118 700 L90 502Z", "#6b4aa0"); line("M64 520 V722", "#4d3378", 5); path("M42 496 L64 540 L88 498 Q64 484 42 496Z", "#8a66c0", 4)
    path("M171 492 L146 502 L126 604 L148 612 L152 560 L148 638 Q172 648 198 638 L190 560 L198 612 L216 604 L196 502Z", "#f2b838"); line("M171 510 V642", "#c98f1c", 5); path("M148 500 Q171 478 194 500 Q184 532 171 534 Q158 532 148 500Z", "#ffd062", 4)
    for x in (64, 171, 278): line(f"M{x} 468 v20 q0 16 16 12", "#f1c453", 9)
    # chimenea
    rect(-60, 800, 390, 292, "#9a4a3a", 7)
    for j, y in enumerate(range(806, 1086, 34)):
        for x in range(-60 + (32 if j % 2 else 0), 320, 66): a(f'<rect x="{x}" y="{y}" width="60" height="28" rx="4" fill="{r.choice(("#a9543f","#8f4334","#b25c45"))}" stroke="#5c2a24" stroke-width="3"/>')
    path("M30 1092 V960 Q30 884 150 884 Q270 884 270 960 V1092Z", "#170b10", 9)
    rect(-80, 1086, 430, 34, "#6d6a78", 6, 6)
    line("M70 1070 L228 1040 M76 1040 L232 1072", "#5a3020", 30); line("M70 1070 L228 1040 M76 1040 L232 1072", "#7a4228", 14)
    rect(-90, 768, 452, 40, "#d8b577", 7, 8)
    for i in range(30):   # guirnalda de pino sobre la repisa
        x = -60 + i * 13.6; y = 782 + 20 * abs(math.sin(i * .5))
        path(f"M{x-22} {y} Q{x} {y-18} {x+22} {y+4} Q{x} {y+22} {x-22} {y}Z", r.choice(("#1f7a4a", "#2a9158", "#17603c")), 2)
    for x, c, cuff in ((-2, "#d3293d", "#f4f1ea"), (112, "#2f8f57", "#f4f1ea"), (228, "#d3293d", "#f1c453")):
        path(f"M{x} 812 h56 v78 q0 40 -36 42 h-30 q-24 -4 -20 -28 q4 -20 30 -18z", c, 6); rect(x - 4, 806, 64, 30, cuff, 5, 8)
        line(f"M{x+10} 858 h36 M{x+10} 874 h36", cuff, 6)
    for x, h in ((-26, 62), (20, 44), (300, 66)): rect(x, 768 - h, 28, h, "#f7f0dc", 5, 6); rect(x - 6, 760, 40, 12, "#c99a4a", 4, 4)
    # piso de madera
    rect(LX0, 1092, LW, 830, "#8a5236", 0)
    y = 1120; h = 40
    while y < 1920:
        line(f"M{LX0} {y} H1200", "#633620", 5)
        for x in range(LX0 + r.randint(0, 200), 1200, 330): line(f"M{x} {y} v{h}", "#633620", 4); line(f"M{x+40} {y+h*.55:.0f} h{r.randint(60,160)}", "#9c6444", 3)
        y += h; h = int(h * 1.12) + 2
    line("M-80 1122 H350", "#4a2418", 8)
    # alfombra
    a(f'<ellipse cx="540" cy="1268" rx="560" ry="196" fill="#000" opacity=".22"/><ellipse cx="540" cy="1256" rx="548" ry="188" fill="#a3253a" stroke="{K}" stroke-width="7"/><ellipse cx="540" cy="1256" rx="496" ry="162" fill="none" stroke="#f1c453" stroke-width="14"/><ellipse cx="540" cy="1256" rx="452" ry="142" fill="#8c1c30" stroke="#2a7a52" stroke-width="16"/>')
    for i in range(20): an = i * math.pi / 10; a(f'<circle cx="{540+474*math.cos(an):.0f}" cy="{1256+152*math.sin(an):.0f}" r="9" fill="#f4f1ea"/>')
    for i in range(-10, 11): line(f"M{540+i*26} {1070+abs(i)*.0} m0 0", "#f1c453", 1)
    # arbol
    a('<ellipse cx="930" cy="1100" rx="270" ry="46" fill="#000" opacity=".35"/>')
    rect(896, 1020, 68, 70, "#6a3d22", 6); path("M866 1052 H994 L972 1112 H888Z", "#c0283a", 6); rect(856, 1038, 148, 28, "#f1c453", 5, 6)
    for i, (yt, yb, hw) in enumerate(((760, 1056, 258), (640, 900, 222), (540, 762, 182), (444, 640, 134))):
        d = f"M930 {yt-40} "
        n = 6
        for k in range(1, n + 1): x = 930 - hw * k / n; yy = yt - 40 + (yb - yt + 40) * k / n; d += f"Q{x+26} {yy-18:.0f} {x:.0f} {yy:.0f} " + (f"Q{x+18} {yy-4:.0f} {x+24} {yy-16:.0f} " if k < n else "")
        for k in range(n * 2): x = 930 - hw + 2 * hw * (k + 1) / (n * 2); d += f"Q{x-hw/(n*2):.0f} {yb+34} {x:.0f} {yb} "
        for k in range(n - 1, 0, -1): x = 930 + hw * k / n; yy = yt - 40 + (yb - yt + 40) * k / n; d += f"Q{x+6} {yy-4:.0f} {x+hw/n-26:.0f} {yy+(yb-yt)/n-4:.0f} Q{x} {yy:.0f} {x-4:.0f} {yy-6:.0f} "
        path(d + "Z", ("#155c3a", "#1a6b43", "#1f7a4b", "#248a54")[i], 7)
        for k in range(14):
            x = 930 + r.uniform(-.7, .7) * hw * .9; yy = r.uniform(yt + 40, yb - 6); line(f"M{x:.0f} {yy:.0f} q14 14 30 6", "#35a568", 6)
    for k, (y0, hw) in enumerate(((640, 100), (790, 160), (948, 210))): line(f"M{930-hw} {y0} Q930 {y0+90} {930+hw} {y0-26}", "#f1c453", 10)
    for x, y, c, rr in ((930, 540, "#e5283f", 22), (872, 628, "#f1c453", 24), (996, 650, "#3f8fe0", 22), (846, 742, "#e5283f", 28), (940, 716, "#c04fd0", 22), (1034, 768, "#f1c453", 27), (786, 866, "#3f8fe0", 28), (902, 838, "#f4f1ea", 25), (1002, 872, "#e5283f", 30), (1096, 898, "#3f8fe0", 24), (748, 1000, "#f1c453", 30), (862, 968, "#e5283f", 30), (966, 1004, "#3f8fe0", 28), (1070, 990, "#c04fd0", 30)):
        line(f"M{x} {y-rr-10} v8", "#f1c453", 6); circ(x, y, rr, c, 5); a(f'<ellipse cx="{x-rr*.35:.0f}" cy="{y-rr*.35:.0f}" rx="{rr*.26:.0f}" ry="{rr*.18:.0f}" fill="#fff" opacity=".85"/>')
    for x, y, s in ((992, 560, 26), (830, 808, 30), (1066, 852, 28), (940, 930, 32)):
        path(f"M{x} {y} L{x-s} {y-s*.7:.0f} L{x-s} {y+s*.6:.0f}Z M{x} {y} L{x+s} {y-s*.7:.0f} L{x+s} {y+s*.6:.0f}Z M{x} {y} l{-s*.6:.0f} {s*1.3:.0f} M{x} {y} l{s*.6:.0f} {s*1.3:.0f}", "#e5283f", 5); circ(x, y, 9, "#e5283f", 4)
    path("M930 344 L949 392 L1000 395 L960 428 L974 478 L930 450 L886 478 L900 428 L860 395 L911 392Z", "#ffd45a", 7)
    for x, y, c in _lv_luces(): circ(x, y, 9, "#3a3b52" if osc else "#%02x%02x%02x" % c, 3)
    for i in range(23):   # guirnalda del techo
        x = -100 + i * 60; y = 50 + 52 * abs(math.sin((i - .1) * .62))
        for dx in (0, 20, 40): path(f"M{x+dx-26} {y} Q{x+dx} {y-22} {x+dx+28} {y+8} Q{x+dx} {y+26} {x+dx-26} {y}Z", r.choice(("#1f7a4a", "#2a9158", "#17603c")), 2)
    for x in (80, 540, 1000):
        path(f"M{x} 92 l-48 -26 v56z M{x} 92 l48 -26 v56z M{x} 92 l-30 70 M{x} 92 l30 70", "#e5283f", 6); circ(x, 92, 16, "#e5283f", 5)
    # regalos al pie del arbol y en primer plano
    regalo(700, 1150, 130, 108, "#3f8fe0", "#f4f1ea"); regalo(1040, 1140, 150, 150, "#e5283f", "#f1c453"); regalo(826, 1176, 112, 84, "#f1c453", "#c0283a"); regalo(940, 1186, 130, 104, "#2f8f57", "#e5283f")
    regalo(-70, 1700, 290, 250, "#2f8f57", "#f1c453", 8); regalo(150, 1780, 200, 150, "#e5283f", "#f4f1ea", 8); regalo(860, 1760, 300, 230, "#c04fd0", "#f1c453", 8); regalo(720, 1846, 190, 140, "#3f8fe0", "#e5283f", 8)
    # tren de juguete y pelota
    for x, c, w in ((380, "#e5283f", 110), (500, "#f1c453", 92), (602, "#2f8f57", 92)):
        rect(x, 1606, w, 62, c, 6, 10); circ(x + 22, 1678, 20, "#2b2d42", 6); circ(x + w - 22, 1678, 20, "#2b2d42", 6)
    rect(398, 1560, 48, 50, "#3f8fe0", 6, 6); rect(462, 1576, 22, 34, "#2b2d42", 5); line("M490 1640 h14 M592 1640 h14", "#2b2d42", 9)
    line("M320 1710 H750", "#d8b577", 8)
    circ(300, 1500, 46, "#3f8fe0", 7); line("M258 1488 Q300 1514 344 1484", "#f4f1ea", 12)
    # sombras de rincon
    a('<defs><radialGradient id="vg" cx=".5" cy=".52" r=".75"><stop offset=".55" stop-color="#14040c" stop-opacity="0"/><stop offset="1" stop-color="#14040c" stop-opacity=".55"/></radialGradient></defs>')
    a(f'<rect x="{LX0}" y="0" width="{LW}" height="1920" fill="url(#vg)"/>')
    if osc: a(f'<rect x="{LX0}" y="0" width="{LW}" height="1920" fill="#060a24" opacity=".66"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{LX0} 0 {LW} 1920">' + "".join(o) + "</svg>"

_LVC = {}
def _burst_state(lt):
    """fuegos artificiales: (indice, edad) de cada estallido vivo; el mismo reloj tiñe la escena"""
    out = []
    for n in range(max(0, int((lt - 1.3) / .85)), int(lt / .85) + 2):
        age = lt - (n * .85 - .25)
        if 0 <= age < 1.3: out.append((n, age))
    return out
_BCOL = [(255, 90, 110), (255, 206, 80), (110, 190, 255), (150, 255, 160), (235, 130, 255)]

def living_fx(cv, rect, lt, osc=False):
    """vida del living en coordenadas del mundo: rect = (x0, y0, w, h) del fondo sobre el lienzo (sigue a la camara)"""
    x0, y0, w, h = rect; k = w / LW; cw, ch = cv.size
    M = lambda x, y: (x0 + (x - LX0) * k, y0 + y * k)
    def vis(x, y, m): p, q = M(x, y); return -m * k < p < cw + m * k and -m * k < q < ch + m * k
    def glow(x, y, rad, col, a):
        if not vis(x, y, rad): return
        d_ = max(4, int(rad * 2 * k)); key = (d_, col)
        g = _LVC.get(key) or _LVC.setdefault(key, _glow(d_, col, 255).getchannel("A"))
        p, q = M(x, y); cv.paste(col, (int(p - d_ / 2), int(q - d_ / 2)), g.point(lambda v: int(v * a)))
    d = ImageDraw.Draw(cv)
    br = .5 + .5 * math.sin(lt * 2.6) * math.sin(lt * 1.4 + 1)
    f_ = .55 if osc else 1.0   # fuego bajo cuando suena el telefono
    if vis(150, 1000, 300):
        for j, (col, sc) in enumerate((((214, 62, 24), 1.0), ((255, 138, 30), .72), ((255, 222, 90), .44))):
            for i, (fx, fw, fh) in enumerate(((95, 34, 98), (150, 44, 150), (205, 34, 104))):
                hh = fh * sc * f_ * (1 + .13 * math.sin(lt * 5.2 + i * 2 + j) + .07 * math.sin(lt * 8.3 + i)); lean = 10 * math.sin(lt * 3.1 + i + j)
                b = 1062; ww = fw * (.45 + .55 * sc)
                pts = [(fx - ww, b - 20), (fx - ww * .7, b - hh * .45), (fx - ww * .15 + lean * .4, b - hh * .62), (fx + lean, b - hh), (fx + ww * .45 + lean * .3, b - hh * .52), (fx + ww, b - 24), (fx + ww * .4, b), (fx - ww * .5, b)]
                d.polygon([M(*p) for p in pts], fill=col)
        d.line([M(66, 1072), M(234, 1052)], fill=(94, 48, 30), width=max(2, int(20 * k)))
    glow(150, 1010, 430, (255, 140, 40), (.34 + .10 * br) * f_)
    for x, top in ((-12, 706), (34, 724), (314, 702)):   # velas
        if not vis(x, top, 60): continue
        sw = 3 * math.sin(lt * 6 + x)
        d.polygon([M(x - 8, top - 4), M(x + sw, top - 34), M(x + 8, top - 4), M(x, top + 3)], fill=(255, 190, 60)); d.ellipse([M(x - 4, top - 12), M(x + 4, top)], fill=(255, 244, 190))
        glow(x, top - 14, 70, (255, 200, 90), .45)
    for i, (x, y, col) in enumerate(_lv_luces()):
        if osc and i % 19 != 3: continue
        if not vis(x, y, 40): continue
        b = .5 + .5 * math.sin(lt * (2.6 + (i % 5) * .45) + i * 2.4)
        glow(x, y, 26 + 10 * b, col, .25 + .6 * b)
        c = tuple(min(255, int(v * (.55 + .55 * b))) for v in col); d.ellipse([M(x - 8, y - 8), M(x + 8, y + 8)], fill=c)
        if b > .7: d.ellipse([M(x - 3, y - 4), M(x + 2, y + 1)], fill=(255, 255, 240))
    if not osc: glow(930, 700, 420, (255, 214, 130), .13)
    for n, age in _burst_state(lt):   # fuegos artificiales dentro de la ventana
        cx, cy = [(470, 430), (606, 520), (490, 560), (600, 440)][n % 4]; col = _BCOL[n % 5]
        u = min(1.0, age / .55); rr = 66 * (1 - (1 - u) ** 2); al = max(0.0, 1 - max(0.0, age - .55) / .7) * (.55 if osc else 1)
        if not vis(cx, cy, 90): continue
        glow(cx, cy, 130, col, .5 * al)
        c = tuple(int(v * al + 20 * (1 - al)) for v in col)
        for i in range(14):
            an = i * math.tau / 14 + n; drop = 34 * max(0.0, age - .4) ** 2
            p1 = (cx + math.cos(an) * rr * .5, cy + math.sin(an) * rr * .5 + drop); p2 = (cx + math.cos(an) * rr, cy + math.sin(an) * rr + drop)
            if al < .3 or not (418 < p2[0] < 662 and 344 < p2[1] < 700): continue   # sin chispas apagadas (se veian como puntos negros)
            d.line([M(*p1), M(*p2)], fill=c, width=max(1, int(5 * k * al))); d.ellipse([M(p2[0] - 4, p2[1] - 4), M(p2[0] + 4, p2[1] + 4)], fill=c)

def _living(osc):
    L = _base(); L["back"].append((Image.new("RGBA", (CW, CH), (30, 10, 20, 255)), 1.0)); L["luz"] = ("vela" if osc else "lampara", -1); return L
BUILD.update({"living_nav": lambda: _living(0), "living_nav_osc": lambda: _living(1)})
FX.update({"living_nav": [dict(t="fuegos", st="post", a=.13)], "living_nav_osc": [dict(t="fuegos", st="post", a=.06)]})

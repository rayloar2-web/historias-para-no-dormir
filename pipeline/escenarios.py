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
    d.rectangle([VP[0] - fw, HZ - 120, VP[0] + fw, HZ + 120], fill=(6, 8, 16, 255)); d.rectangle([VP[0] - 70, HZ - 60, VP[0] + 70, HZ + 120], fill=(26, 10, 18, 255))
    for k, t in enumerate((.16, .36, .54, .7)):   # puertas en perspectiva
        for side in (-1, 1):
            xn = VP[0] + side * (fw + (CW / 2 - fw) * (1 - t)); ww = (CW / 2 - fw) * (1 - t) * .22; hh = (HZ + 120 - (HZ - 120)) / 2 + (CH / 2 - 120) * (1 - t)
            x2 = xn + side * ww; d.polygon([(xn, HZ + 120 + (CH - HZ - 120) * (1 - t) * .55), (x2, HZ + 120 + (CH - HZ - 120) * (1 - t) * .55 - 0), (x2, HZ - hh * .35), (xn, HZ - hh * .45)], fill=(34, 22, 26, 255))
    for k in range(1, 9): y = HZ + 120 + (CH - HZ - 120) * (k / 9) ** 2; d.line([(VP[0] - fw - (y - HZ - 120) * .52, y), (VP[0] + fw + (y - HZ - 120) * .52, y)], fill=(34, 48, 56, 255), width=4)
    L["back"].append((p, .5))
    tubes = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); td = ImageDraw.Draw(tubes)
    for k, t in enumerate((.1, .4, .62, .8)): y = (HZ - 120) * (1 - t) ** 1.2 * .9; ww = 40 + 230 * (1 - t); td.rounded_rectangle([VP[0] - ww, y, VP[0] + ww, y + 22 * (1 - t) + 8], radius=6, fill=(230, 255, 245, 255))
    L["back"].append((tubes, .8)); L["glows"].append(dict(x=.5, y=.12, r=.55, c=(210, 255, 240), a=90, flick=3)); L["glows"].append(dict(x=.5, y=.45, r=.18, c=(216, 50, 74), a=70, flick=2))
    fg = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); fd = ImageDraw.Draw(fg); fd.polygon([(0, 0), (140, 0), (60, CH), (0, CH)], fill=(6, 8, 16, 255)); fd.polygon([(CW, 0), (CW - 140, 0), (CW - 60, CH), (CW, CH)], fill=(6, 8, 16, 255)); L["fg"].append((fg, 1.4))
    L["fog"] = dict(y=.5, a=55); L["luz"] = ("tubo", 0); return L

BUILD = {"calle": calle, "casa": casa, "pasillo": pasillo}
def build(name):
    if name not in _C: _C[name] = BUILD[name]()
    return _C[name]

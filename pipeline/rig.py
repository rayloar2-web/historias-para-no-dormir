"""Rig de PNJ: parte el SVG del catalogo (ids del maniqui) en piezas y las anima (caminar, respirar, saludar, señalar, susto)."""
import os, re, math, io
import xml.etree.ElementTree as ET
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".cache", "pylib"))
import cairosvg
from PIL import Image, ImageDraw
CAT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "catalogo")
NS = "http://www.w3.org/2000/svg"; ET.register_namespace("", NS)
_RIG = {}
HIP = {"L": (314, 760), "R": (406, 760)}; SH = {"front": (276, 478), "back": (444, 478)}; NECK = (360, 440)

def _render(root, keep):
    """keep: funcion(elemento_hijo_de_svg_o_g, id) -> bool. Devuelve PNG RGBA 720x1280."""
    r = ET.fromstring(ET.tostring(root))
    outer = [e for e in r if e.tag.endswith("g") and not e.get("id")]
    cont = outer[0] if outer else r
    for g in list(cont):
        if not keep(g):
            cont.remove(g)
    png = cairosvg.svg2png(bytestring=ET.tostring(r), output_width=720, output_height=1280)
    return Image.open(io.BytesIO(png)).convert("RGBA")

def _ids(g):
    return g.get("id") or ""

def load(name):
    if name in _RIG: return _RIG[name]
    root = ET.parse(os.path.join(CAT, name + ".svg")).getroot()
    outer = [e for e in root if e.tag.endswith("g") and not e.get("id")]
    cont = outer[0] if outer else root
    groups = {_ids(g): g for g in cont}
    acc_head = False
    if "accesorio" in groups:   # accesorio alto (gorra, casco, boina) -> cabeza; bajo (cartera, mochila) -> torso
        im = _render(root, lambda g: _ids(g) == "accesorio"); bb = im.getchannel("A").getbbox()
        acc_head = bool(bb) and (bb[1] + bb[3]) / 2 < 430
    parts = {}
    parts["armBack"] = _render(root, lambda g: _ids(g) == "brazo_atras")
    parts["armFront"] = _render(root, lambda g: _ids(g) == "brazo_adelante")
    torso_ids = {"torso"} | (set() if acc_head else {"accesorio"})
    parts["torso"] = _render(root, lambda g: _ids(g) in torso_ids)
    head_ids = {"cuello", "cabeza", "pelo", "ojos", "nariz_boca"} | ({"accesorio"} if acc_head else set())
    parts["head"] = _render(root, lambda g: _ids(g) in head_ids)
    # piernas y pies: cada g tiene dos paths (izq, der)
    for side, idx in (("L", 0), ("R", 1)):
        r = ET.fromstring(ET.tostring(root)); o2 = [e for e in r if e.tag.endswith("g") and not e.get("id")]; c2 = o2[0] if o2 else r
        for g in list(c2):
            if _ids(g) in ("piernas", "pies"):
                kids = list(g)
                for i, k in enumerate(kids):
                    if i != idx: g.remove(k)
            else:
                c2.remove(g)
        parts["leg" + side] = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=ET.tostring(r), output_width=720, output_height=1280))).convert("RGBA")
    base = Image.new("RGBA", (720, 1280)); 
    for k in ("armBack", "legL", "legR", "torso", "head", "armFront"): base.alpha_composite(parts[k])
    bb = base.getchannel("A").getbbox() or (0, 0, 720, 1280)
    _RIG[name] = (parts, bb); _BB.update({id(v): v.getchannel('A').getbbox() for v in parts.values()}); return _RIG[name]

_BB = {}
def _rot(img, ang, c, dx=0, dy=0, out=None):
    """gira y desplaza en UNA transformacion con subpixel (sin saltos de 1 px). Solo calcula la zona ocupada.
    Con `out` compone encima; sin `out` devuelve una imagen nueva del mismo tamano."""
    bb = _BB.get(id(img)) if out is not None else None
    if bb is None: bb = img.getchannel("A").getbbox()
    if out is None: out = Image.new("RGBA", img.size)
    if not bb: return out
    if abs(ang) < .01 and abs(dx) < .01 and abs(dy) < .01: out.alpha_composite(img.crop(bb), bb[:2]); return out
    r = math.radians(-ang); co, si = math.cos(r), math.sin(r); cx, cy = c; tx, ty = cx + dx, cy + dy
    P = [(tx + co * (x - cx) - si * (y - cy), ty + si * (x - cx) + co * (y - cy)) for x in (bb[0], bb[2]) for y in (bb[1], bb[3])]
    x0 = max(0, int(min(q[0] for q in P)) - 2); y0 = max(0, int(min(q[1] for q in P)) - 2)
    x1 = min(img.width, int(max(q[0] for q in P)) + 3); y1 = min(img.height, int(max(q[1] for q in P)) + 3)
    if x1 <= x0 or y1 <= y0: return out
    X, Y = tx - x0, ty - y0
    out.alpha_composite(img.transform((x1 - x0, y1 - y0), Image.AFFINE, (co, si, cx - co * X - si * Y, -si, co, cy + si * X - co * Y), resample=Image.BILINEAR), (x0, y0))
    return out

def pose(name, t, anim="idle", speed=1.0, flip=False, mouth=None, blink=True, nohead=False, noblink=False, blinkat=None, gaze=None, evil=0.0):
    """devuelve (imagen RGBA 720x1280 con la pose, bbox base)"""
    parts, bb = load(name); ph = 2 * math.pi * 1.05 * speed * t
    a = dict(legL=0, legR=0, armF=0, armB=0, head=0, body_dy=0, hx=0)
    br = 3 * math.sin(2 * math.pi * t / 3.8)
    if anim == "walk":
        s = math.sin(ph)
        a.update(legL=22 * s, legR=-22 * s, armF=-24 * s, armB=24 * s, head=1.2 * math.sin(ph), body_dy=-5 * math.sin(ph) ** 2)
    elif anim == "wave":
        a.update(armF=-118 + 13 * math.sin(2 * math.pi * 1.2 * t), body_dy=br * .5, head=2 * math.sin(2 * math.pi * t / 2))
    elif anim == "point":
        a.update(armF=-82 + 2 * math.sin(ph / 2), body_dy=br * .5, head=-4)
    elif anim == "scared":
        a.update(armF=-38 + 3 * math.sin(2 * math.pi * t * .6), armB=38 - 3 * math.sin(2 * math.pi * t * .6), body_dy=br * .4, head=2.5 * math.sin(2 * math.pi * t * .5))
    elif anim == "still":   # parado, inmovil (solo una respiracion minima)
        a.update(body_dy=0.8 * math.sin(2 * math.pi * t / 4.5))
    elif anim == "reach":   # criatura estira ambos brazos hacia adelante
        a.update(armF=-95 + 4 * math.sin(2 * math.pi * t * .4), armB=95 - 4 * math.sin(2 * math.pi * t * .4), body_dy=br, head=3 * math.sin(2 * math.pi * t * .3))
    elif anim == "creep":   # camina lento, cabeza ladeada
        s = math.sin(ph * .5); a.update(legL=14 * s, legR=-14 * s, armF=-8 * s - 6, armB=8 * s + 6, head=-9 + 2 * math.sin(ph), body_dy=-4 * s * s)
    elif anim == "hold":   # sostiene algo adelante
        a.update(armF=-48, armB=40, body_dy=br)
    elif anim == "offerR":   # tiende la mano derecha hacia el centro
        u = min(1.0, t % 100 / .9); u = u * u * (3 - 2 * u); a.update(armB=40 * u, armF=2 * math.sin(2 * math.pi * t / 3.1), body_dy=br, head=3 * u)
    elif anim == "offerL":
        u = min(1.0, t % 100 / .9); u = u * u * (3 - 2 * u); a.update(armF=-40 * u, armB=-2 * math.sin(2 * math.pi * t / 3.1), body_dy=br, head=-3 * u)
    elif anim in ("tiltR", "tiltL"):   # inclina la cabeza, lento, hacia la derecha / izquierda del cuadro
        u = min(1.0, max(0.0, (t - .4) / .9)); u = u * u * (3 - 2 * u); a.update(head=(-11 if anim == "tiltR" else 11) * u, body_dy=br * .6)
    else:   # idle
        a.update(armF=2.2 * math.sin(2 * math.pi * t / 3.1), armB=-2.2 * math.sin(2 * math.pi * t / 3.1), body_dy=br, head=1.8 * math.sin(2 * math.pi * t / 4.4))
    out = Image.new("RGBA", (720, 1280)); dy = a["body_dy"]; hx = a["hx"]
    _rot(parts["armBack"], a["armB"], SH["back"], hx, dy, out=out)
    _rot(parts["legL"], a["legL"], HIP["L"], out=out)
    _rot(parts["legR"], a["legR"], HIP["R"], out=out)
    _rot(parts["torso"], 0, (360, 600), hx, dy, out=out)
    hd = parts["head"].copy()
    if (gaze or evil) and not name.startswith("C_"):   # mirada dirigida (gaze=[dx,dy]) y ojos/sonrisa de impostor (evil 0..1)
        d = ImageDraw.Draw(hd, "RGBA"); gx, gy = gaze or (0, 0)
        for cx in (312, 408):
            w_ = tuple(int(255 + (12 - 255) * evil) for _ in range(3)) + (255,); d.ellipse([cx - 27, 250, cx + 27, 314], fill=w_, outline=(16, 19, 31, 255), width=5)
            r_ = 12 - 7 * evil; pc = tuple(int(a_ + (b_ - a_) * evil) for a_, b_ in ((16, 255), (19, 240), (31, 225))); d.ellipse([cx + gx - r_, 285 + gy - r_, cx + gx + r_, 285 + gy + r_], fill=pc + (255,))
        if evil > .02:
            x_ = 38 + 40 * evil; d.chord([360 - x_, 330 - 26 * evil, 360 + x_, 368 + 40 * evil], 0, 180, fill=(30, 6, 14, 255), outline=(16, 19, 31, 255), width=5)
            yc = (330 - 26 * evil + 368 + 40 * evil) / 2
            for k_ in range(-3, 4): d.polygon([(360 + k_ * x_ / 4.2 - 8, yc), (360 + k_ * x_ / 4.2 + 8, yc), (360 + k_ * x_ / 4.2, yc + 20 * evil)], fill=(240, 236, 220, 255))
    pd_ = (0 <= t - blinkat < 0.22) if blinkat is not None else ((t + 1.6) % 3.4) < 0.14
    if blink and not noblink and not name.startswith("C_") and pd_:   # parpadeo: parpados del color de la piel
        sk = parts["head"].getpixel((360, 215)); d = ImageDraw.Draw(hd, "RGBA")
        for cx in (312, 408): d.ellipse([cx - 30, 280 - 6, cx + 30, 296 + 10], fill=sk); d.line([cx - 24, 292, cx + 24, 292], fill=(16, 19, 31, 255), width=5)
    if mouth and not name.startswith("C_"):   # boca abierta: hablar (se mueve) o miedo (fija)
        op = (6 + 16 * abs(math.sin(t * 9))) if mouth == "talk" else 22
        ImageDraw.Draw(hd, "RGBA").ellipse([360 - 26 , 358 - 2, 360 + 26 , 358 + op], fill=(70, 16, 28, 255), outline=(16, 19, 31, 255), width=5)
    if not nohead: _rot(hd, a["head"], NECK, hx, dy, out=out)
    _rot(parts["armFront"], a["armF"], SH["front"], hx, dy, out=out)
    lean = {"walk": 3.0, "scared": -3 + 1.2 * math.sin(2 * math.pi * t * .5), "creep": 5.0 + 1.0 * math.sin(ph * .5), "reach": 2.0 * math.sin(ph / 2)}.get(anim, 1.4 * math.sin(2 * math.pi * t / 3.4))   # peso del cuerpo: inclinacion alrededor de los pies
    out = _rot(out, lean, (360, 1180))
    if name == "C_NENA":   # aura: borde de luz fria/roja para que se despegue del fondo
        from PIL import ImageFilter
        al = out.getchannel("A").filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * .75)); au = Image.new("RGBA", out.size, (120, 90, 220, 0) if name == "C_SOMBRA" else (200, 200, 255, 0)); au.putalpha(al)
        au.alpha_composite(out); out = au
    if flip: out = out.transpose(Image.FLIP_LEFT_RIGHT)
    return out, bb

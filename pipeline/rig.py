"""Rig de PNJ: parte el SVG del catalogo (ids del maniqui) en piezas y las anima (caminar, respirar, saludar, señalar, susto)."""
import os, re, math, io
import xml.etree.ElementTree as ET
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".cache", "pylib"))
import cairosvg
from PIL import Image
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
    _RIG[name] = (parts, bb); return _RIG[name]

def _rot(img, ang, c, dx=0, dy=0):
    out = img.rotate(ang, center=c, resample=Image.BICUBIC) if ang else img
    if dx or dy:
        t = Image.new("RGBA", img.size); t.paste(out, (int(dx), int(dy))); out = t
    return out

def pose(name, t, anim="idle", speed=1.0, flip=False):
    """devuelve (imagen RGBA 720x1280 con la pose, bbox base)"""
    parts, bb = load(name); ph = 2 * math.pi * 1.6 * speed * t
    a = dict(legL=0, legR=0, armF=0, armB=0, head=0, body_dy=0, hx=0)
    br = 3 * math.sin(2 * math.pi * t / 3.8)
    if anim == "walk":
        s = math.sin(ph)
        a.update(legL=22 * s, legR=-22 * s, armF=-24 * s, armB=24 * s, head=2.5 * math.sin(2 * ph), body_dy=-7 * abs(math.sin(ph)))
    elif anim == "wave":
        a.update(armF=-118 + 12 * math.sin(2 * math.pi * 3.2 * t), body_dy=br * .5, head=2 * math.sin(2 * math.pi * t / 2))
    elif anim == "point":
        a.update(armF=-82 + 2 * math.sin(ph / 2), body_dy=br * .5, head=-4)
    elif anim == "scared":
        a.update(armF=-35 + 6 * math.sin(ph * 4), armB=35 - 6 * math.sin(ph * 4), body_dy=br * .3, hx=2.5 * math.sin(ph * 7), head=3 * math.sin(ph * 5))
    elif anim == "hold":   # sostiene algo adelante
        a.update(armF=-48, armB=40, body_dy=br)
    else:   # idle
        a.update(armF=2.2 * math.sin(2 * math.pi * t / 3.1), armB=-2.2 * math.sin(2 * math.pi * t / 3.1), body_dy=br, head=1.8 * math.sin(2 * math.pi * t / 4.4))
    out = Image.new("RGBA", (720, 1280)); dy = a["body_dy"]; hx = a["hx"]
    out.alpha_composite(_rot(parts["armBack"], a["armB"], SH["back"], hx, dy))
    out.alpha_composite(_rot(parts["legL"], a["legL"], HIP["L"]))
    out.alpha_composite(_rot(parts["legR"], a["legR"], HIP["R"]))
    out.alpha_composite(_rot(parts["torso"], 0, (360, 600), hx, dy))
    out.alpha_composite(_rot(parts["head"], a["head"], NECK, hx, dy))
    out.alpha_composite(_rot(parts["armFront"], a["armF"], SH["front"], hx, dy))
    if flip: out = out.transpose(Image.FLIP_LEFT_RIGHT)
    return out, bb

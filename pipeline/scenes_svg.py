"""Escenas con ilustraciones SVG en capas (cairosvg): chica con pelo al viento y vestido con pliegues,
interior del auto en primera persona (volante, tablero, limpiaparabrisas, retrovisor), asiento vacío y
mojado, puerta de madera con anciana. Se combinan con niebla / luces / lluvia de scenes_v3 (numpy)."""
import io, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import cairosvg
import scenes_v3 as v3
from scenes_v3 import glow, fog, vgrad_np, W, H, xx, yy

NS = 'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"'


def svg(body, w, h, vw=None, vh=None):
    s = f'<svg {NS} width="{w}" height="{h}" viewBox="0 0 {vw or w} {vh or h}">{body}</svg>'
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=s.encode()))).convert("RGBA")


def over(a, im, x=0, y=0, k=1.0):
    """Compone un RGBA (PIL) sobre el array float a en (x, y)."""
    x, y = int(x), int(y)
    w, h = im.size
    x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0: return a
    p = np.asarray(im.crop((x0 - x, y0 - y, x1 - x, y1 - y)), np.float32)
    al = p[..., 3:4] / 255 * k
    a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - al) + p[..., :3] * al
    return a


def blur_add(a, im, r, k):
    """Suma el brillo (bloom) de un RGBA."""
    b = im.filter(ImageFilter.GaussianBlur(r))
    p = np.asarray(b, np.float32)
    a += p[..., :3] * (p[..., 3:4] / 255) * k


# ----------------------------------------------------------------------------- chica
_GIRL = {}


def girl_svg(sway, wrong):
    """Chica en viewBox 260x520 (pies abajo, ojos en y=138). sway en [-1,1] mueve el pelo y la tela."""
    s = sway
    hair_back = (f'<path d="M96 112 C70 140 {66 + 14 * s} 220 {60 + 26 * s} 300 C{56 + 30 * s} 340 {70 + 36 * s} 380 {84 + 44 * s} 410 '
                 f'C{98 + 30 * s} 372 {104 + 20 * s} 330 {108 + 10 * s} 280 L150 280 C{156 + 20 * s} 332 {162 + 36 * s} 372 {178 + 50 * s} 408 '
                 f'C{196 + 50 * s} 372 {196 + 44 * s} 330 {192 + 36 * s} 292 C{196 + 30 * s} 220 {190 + 20 * s} 150 164 112 Z" fill="#0c0a0e"/>'
                 f'<path d="M104 150 C90 220 {84 + 20 * s} 300 {92 + 36 * s} 372" stroke="#2a2630" stroke-width="2" fill="none" opacity=".7"/>'
                 f'<path d="M156 150 C170 230 {176 + 34 * s} 300 {170 + 40 * s} 380" stroke="#2a2630" stroke-width="2" fill="none" opacity=".7"/>')
    hem = ''.join(f' L{196 - i * 13} {488 + 7 * math.sin(i * 1.9 + s * 2)}' for i in range(0, 11))
    dress = (f'<defs><linearGradient id="dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f1f8"/>'
             f'<stop offset="1" stop-color="#aeb2c6"/></linearGradient>'
             f'<linearGradient id="sk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfc8cd"/><stop offset=".5" stop-color="#e0dadd"/><stop offset="1" stop-color="#bdb6bb"/></linearGradient></defs>'
             f'<path d="M104 194 C98 232 {96 + 4 * s} 262 {90 + 10 * s} 292 C{74 + 12 * s} 360 {58 + 18 * s} 430 {62 + 14 * s} 488{hem} '
             f'C{200 + 14 * s} 430 {186 + 14 * s} 360 {170 + 10 * s} 292 C{166 + 6 * s} 262 164 232 156 194 Z" fill="url(#dg)"/>')
    pleats = ''.join(
        f'<path d="M{118 + i * 6} 262 C{110 + i * 9 - 4 * s} 340 {96 + i * 14 + 6 * s} 420 {80 + i * 20 + 8 * s} 492" '
        f'stroke="#7d8196" stroke-width="{1.6 + (i % 2)}" fill="none" opacity="{.35 + .1 * (i % 3)}"/>' for i in range(0, 8))
    wet = ''.join(f'<ellipse cx="{104 + (i * 37) % 60}" cy="{300 + i * 24}" rx="2" ry="3.4" fill="#fff" opacity=".55"/>' for i in range(7))
    belt = '<path d="M104 262 C130 270 140 268 156 262 L158 274 C140 282 128 284 102 274 Z" fill="#9aa0b6"/>'
    legs = ('<rect x="108" y="486" width="9" height="26" rx="4" fill="#cfc8cd"/><rect x="143" y="486" width="9" height="26" rx="4" fill="#cfc8cd"/>'
            '<ellipse cx="112" cy="513" rx="10" ry="4" fill="#bdb6bb"/><ellipse cx="148" cy="513" rx="10" ry="4" fill="#bdb6bb"/>')
    arm_l = ('<path d="M104 206 C92 240 88 276 90 304" stroke="url(#sk)" stroke-width="11" fill="none" stroke-linecap="round"/>'
             '<ellipse cx="90" cy="310" rx="6" ry="9" fill="#d6d0d4"/>')
    ty = 152 + 6 * math.sin(s * 3)
    arm_r = (f'<path d="M156 206 C176 190 188 168 192 {ty}" stroke="url(#sk)" stroke-width="11" fill="none" stroke-linecap="round"/>'
             f'<ellipse cx="193" cy="{ty - 8}" rx="7" ry="10" fill="#d6d0d4"/><rect x="189" y="{ty - 28}" width="6" height="18" rx="3" fill="#d6d0d4"/>')
    neck = '<rect x="120" y="164" width="20" height="36" rx="8" fill="#c9c2c7"/>'
    head = '<ellipse cx="130" cy="140" rx="30" ry="40" fill="#ddd7da"/><ellipse cx="130" cy="152" rx="24" ry="22" fill="#e6e1e3" opacity=".6"/>'
    fringe = ('<path d="M96 132 C98 96 120 88 132 90 C148 88 166 100 164 134 C156 112 140 108 130 112 C118 110 104 114 96 132 Z" fill="#0c0a0e"/>'
              '<path d="M98 140 C96 118 100 110 104 108 L108 150 Z" fill="#0c0a0e"/><path d="M162 140 C164 118 160 110 156 108 L152 150 Z" fill="#0c0a0e"/>')
    if wrong > 0.5:
        eyes = ('<ellipse cx="119" cy="138" rx="6" ry="4.4" fill="#ff2a1c"/><ellipse cx="141" cy="138" rx="6" ry="4.4" fill="#ff2a1c"/>'
                '<circle cx="119" cy="138" r="1.8" fill="#300"/><circle cx="141" cy="138" r="1.8" fill="#300"/>'
                '<path d="M114 160 C124 172 138 172 148 160" stroke="#2a0000" stroke-width="3" fill="none" stroke-linecap="round"/>')
    else:
        eyes = ('<ellipse cx="119" cy="138" rx="5.5" ry="4.2" fill="#15101a"/><ellipse cx="141" cy="138" rx="5.5" ry="4.2" fill="#15101a"/>'
                '<path d="M120 160 L140 160" stroke="#5a3a42" stroke-width="2.4" stroke-linecap="round"/>'
                '<path d="M110 128 C116 124 122 124 126 126 M134 126 C138 124 144 124 150 128" stroke="#3a3238" stroke-width="2" fill="none"/>')
    drips = '<path d="M112 172 L112 186 M148 168 L148 182" stroke="#fff" stroke-width="1.6" opacity=".5"/>'
    return hair_back + neck + arm_l + dress + pleats + wet + belt + legs + arm_r + head + eyes + fringe + drips


def girl_img(scale, T, wrong=0.0, col=None):
    """Misma interfaz que scenes_v3.girl: imagen RGBA con los pies abajo-centro."""
    s = math.sin(T * 1.7) * 0.8 + 0.2 * math.sin(T * 4.3)
    q = int(round((s + 1) * 5))
    key = (q, 1 if wrong > 0.5 else 0)
    if key not in _GIRL:
        _GIRL[key] = svg(girl_svg(q / 5 - 1, key[1]), 520, 1040, 260, 520)   # 2x
    im = _GIRL[key]
    return im.resize((max(2, int(260 * scale)), max(2, int(520 * scale))), Image.LANCZOS)


v3.girl = girl_img   # la escena del camino usa la nueva chica SVG


# ----------------------------------------------------------------------------- auto en 1ra persona
_CAR = {}


def _car_layers():
    if _CAR: return _CAR
    body = f'''
<defs>
 <linearGradient id="dash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1d24"/><stop offset=".25" stop-color="#0d0e12"/><stop offset="1" stop-color="#050507"/></linearGradient>
 <linearGradient id="roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050506"/><stop offset="1" stop-color="#14151a"/></linearGradient>
 <linearGradient id="pill" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#030304"/><stop offset="1" stop-color="#17181d"/></linearGradient>
 <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a5d6a"/><stop offset=".5" stop-color="#16171c"/><stop offset="1" stop-color="#0a0a0d"/></linearGradient>
</defs>
<path d="M0 0 L720 0 L720 150 C560 110 160 110 0 150 Z" fill="url(#roof)"/>
<path d="M0 0 L120 0 C92 220 60 480 0 640 Z" fill="url(#pill)"/>
<path d="M720 0 L600 0 C628 220 660 480 720 640 Z" fill="url(#pill)" transform="scale(1,1)"/>
<path d="M0 930 C120 860 260 840 360 846 C470 840 600 860 720 920 L720 1280 L0 1280 Z" fill="url(#dash)"/>
<path d="M0 930 C120 860 260 840 360 846 C470 840 600 860 720 920" stroke="#3b3e4a" stroke-width="3" fill="none" opacity=".8"/>
<path d="M30 986 C150 930 300 920 400 930 C520 922 620 950 700 990" stroke="#0a0a0c" stroke-width="40" fill="none" opacity=".6"/>
<rect x="250" y="146" width="220" height="64" rx="14" fill="#07080a"/>
<rect x="258" y="152" width="204" height="52" rx="10" fill="#10141c"/>
<path d="M262 158 L330 158 L296 200 L262 200 Z" fill="#fff" opacity=".05"/>
<rect x="352" y="112" width="16" height="40" rx="5" fill="#0a0a0d"/>
<ellipse cx="160" cy="1150" rx="215" ry="168" fill="none" stroke="url(#rim)" stroke-width="44"/>
<ellipse cx="160" cy="1150" rx="215" ry="168" fill="none" stroke="#000" stroke-width="2" opacity=".6"/>
<path d="M-40 1150 L360 1150 M160 1150 L160 1300" stroke="#0b0b0e" stroke-width="30"/>
<ellipse cx="160" cy="1150" rx="64" ry="48" fill="#0e0f13" stroke="#2a2c34" stroke-width="3"/>
<g fill="#b78963" opacity=".9"><ellipse cx="-30" cy="1108" rx="48" ry="26" transform="rotate(-18 -30 1108)"/>
<ellipse cx="338" cy="1052" rx="42" ry="22" transform="rotate(24 338 1052)"/></g>
<g fill="#0b0b0d" opacity=".55"><ellipse cx="-30" cy="1118" rx="52" ry="30" transform="rotate(-18 -30 1118)"/></g>
'''
    _CAR["body"] = svg(body, W, H)
    dials = ''
    for cx in (110, 290):
        dials += f'<circle cx="{cx}" cy="960" r="64" fill="#06080c" stroke="#222530" stroke-width="5"/>'
        dials += f'<path d="M{cx - 46} 990 A52 52 0 1 1 {cx + 46} 990" stroke="#ff8a2a" stroke-width="6" fill="none" stroke-dasharray="3 7"/>'
        dials += f'<path d="M{cx} 960 L{cx + 30 * (1 if cx < 200 else -0.6)} {960 - 22}" stroke="#ff5a1a" stroke-width="3"/>'
    dials += '<text x="200" y="1012" font-family="DejaVu Sans" font-size="16" fill="#44e0ff" text-anchor="middle" opacity=".9">02:47  ·  12°C</text>'
    dials += '<rect x="184" y="936" width="34" height="14" rx="3" fill="#ff2a1c" opacity=".85"/>'
    _CAR["dials"] = svg(dials, W, H)
    r = random.Random(8)
    drops = ''
    for _ in range(120):
        x, y, rr = r.uniform(0, W), r.uniform(120, 880), r.uniform(1.5, 5)
        drops += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rr:.1f}" ry="{rr * 1.35:.1f}" fill="#cfe0f5" opacity=".13"/>'
        drops += f'<ellipse cx="{x - rr * .3:.1f}" cy="{y - rr * .4:.1f}" rx="{rr * .35:.1f}" ry="{rr * .45:.1f}" fill="#fff" opacity=".5"/>'
        if r.random() < 0.25: drops += f'<path d="M{x:.1f} {y + rr:.1f} L{x + r.uniform(-4, 4):.1f} {y + rr + r.uniform(24, 90):.1f}" stroke="#cfe0f5" stroke-width="1.5" opacity=".14"/>'
    _CAR["drops"] = svg(drops, W, H)
    return _CAR


def _wipers(ang):
    """Dos limpiaparabrisas; ang en [0,1] (0 reposo, 1 arriba)."""
    out = ''
    for px, ln in ((200, 560), (540, 520)):
        a = math.radians(176 - 86 * ang)         # reposo casi horizontal hacia la izquierda
        ex, ey = px + ln * math.cos(a), 905 - ln * math.sin(a)
        bx, by = px + (ln * 0.35) * math.cos(a), 905 - (ln * 0.35) * math.sin(a)
        out += (f'<line x1="{px}" y1="905" x2="{ex:.1f}" y2="{ey:.1f}" stroke="#0a0a0c" stroke-width="7" stroke-linecap="round"/>'
                f'<line x1="{bx:.1f}" y1="{by:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" stroke="#15161a" stroke-width="13" stroke-linecap="round"/>')
    return svg(out, W, H)


def car_pov(lt, T, near=False, brake=0.0):
    """Ruta vista desde el asiento del conductor, con la chica a un costado."""
    L = _car_layers()
    app = 4.0 + lt if near else lt * 0.55
    bg = v3.road(app, T, eyes_after=99.0, approach=5.0, rain=False, girl_on=True)
    a = np.asarray(bg, np.float32).copy()
    # haces volumétricos de los faros (conos suaves con ruido)
    cone = Image.new("L", (W, H), 0); dc = ImageDraw.Draw(cone)
    for sx in (-1, 1):
        dc.polygon([(W / 2 + sx * 6, 650), (W / 2 + sx * 40, 650), (W / 2 + sx * 520, H), (W / 2 + sx * 120, H)], fill=60)
    cone = cone.filter(ImageFilter.GaussianBlur(22))
    ca = np.asarray(cone, np.float32) / 255
    sx = int((T * 20) % W)
    ca = ca * (0.6 + 0.6 * v3.FOG_TEX[:H, sx:sx + W] if v3.FOG_TEX.shape[0] >= H else ca)
    a += ca[..., None] * np.array([255, 244, 210], np.float32) * 0.9
    # lluvia sobre el parabrisas (gotas) y limpiaparabrisas
    a = over(a, L["drops"])
    ang = 0.5 - 0.5 * math.cos((T % 1.7) / 1.7 * 2 * math.pi)
    a = over(a, _wipers(ang))
    a = over(a, L["body"])
    dl = L["dials"]
    fl = 0.8 + 0.2 * math.sin(T * 9)
    a = over(a, dl, k=0.9)
    blur_add(a, dl, 14, 0.9 * fl)
    glow(a, 200, 960, 220, (255, 120, 40), 0.18 * fl, 1.2, 0.5)     # luz del tablero
    # retrovisor: refleja luces rojas lejanas
    glow(a, 360, 178, 60, (60, 70, 100), 0.35, 1.5, 0.35)
    # lluvia fina sobre el vidrio
    v3._rain(a, T, 60, 1.0, 0.25)
    if brake > 0:   # frenazo: la cámara cabecea y se aclara el centro
        glow(a, 360, 700, 380, (255, 90, 70), 0.18 * brake)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


# ----------------------------------------------------------------------------- retrovisor con la chica atrás
def mirror(lt, T):
    a = vgrad_np((4, 5, 9), (14, 16, 24))
    # luz de faros que cruza el techo y el interior
    sw = (T * 0.45) % 1.0
    glow(a, -200 + 1100 * sw, 260, 300, (200, 210, 255), 0.18, 1.0, 0.7)
    glow(a, 360, 1180, 340, (255, 110, 40), 0.25, 1.4, 0.5)          # tablero
    v = ''
    v += '<defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26323f"/><stop offset=".6" stop-color="#101820"/><stop offset="1" stop-color="#0a0f14"/></linearGradient>'
    v += '<clipPath id="mc"><rect x="70" y="360" width="580" height="300" rx="46"/></clipPath></defs>'
    v += '<rect x="62" y="352" width="596" height="316" rx="52" fill="#030304"/>'
    v += '<rect x="70" y="360" width="580" height="300" rx="46" fill="url(#mg)"/>'
    v += '<g clip-path="url(#mc)">'
    v += '<rect x="110" y="380" width="500" height="120" rx="20" fill="#2d3a4a" opacity=".55"/>'    # luneta trasera
    v += '<rect x="60" y="600" width="600" height="80" fill="#0a0d12"/>'
    # asiento trasero
    v += '<path d="M120 660 L160 470 L560 470 L600 660 Z" fill="#161a21"/>'
    # la chica sentada atrás, mirando al espejo
    lag = 8 * math.sin(T * 1.3 - 0.9)
    wrong = lt > 2.0
    cx = 360 + lag
    v += f'<path d="M{cx - 120} 660 C{cx - 110} 560 {cx - 70} 540 {cx} 536 C{cx + 70} 540 {cx + 110} 560 {cx + 120} 660 Z" fill="#c7cad8"/>'
    v += f'<path d="M{cx - 54} 420 C{cx - 80} 470 {cx - 84} 560 {cx - 70} 626 L{cx + 70} 626 C{cx + 84} 560 {cx + 80} 470 {cx + 54} 420 Z" fill="#0b090d"/>'
    v += f'<ellipse cx="{cx}" cy="470" rx="38" ry="50" fill="#ddd7da"/>'
    v += f'<path d="M{cx - 42} 452 C{cx - 40} 410 {cx - 10} 404 {cx} 406 C{cx + 20} 404 {cx + 42} 416 {cx + 40} 452 C{cx + 28} 430 {cx + 10} 428 {cx} 432 C{cx - 14} 430 {cx - 30} 434 {cx - 42} 452 Z" fill="#0b090d"/>'
    if wrong:
        v += f'<ellipse cx="{cx - 15}" cy="472" rx="7.5" ry="5.5" fill="#ff2a1c"/><ellipse cx="{cx + 15}" cy="472" rx="7.5" ry="5.5" fill="#ff2a1c"/>'
        v += f'<path d="M{cx - 16} 504 C{cx - 4} 520 {cx + 8} 520 {cx + 18} 504" stroke="#2a0000" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
    else:
        v += f'<ellipse cx="{cx - 15}" cy="472" rx="6.5" ry="5" fill="#120e14"/><ellipse cx="{cx + 15}" cy="472" rx="6.5" ry="5" fill="#120e14"/>'
        v += f'<path d="M{cx - 11} 505 L{cx + 11} 505" stroke="#5a3a42" stroke-width="2.6" stroke-linecap="round"/>'
    v += '</g>'
    v += '<path d="M90 372 L240 372 L90 520 Z" fill="#fff" opacity=".07"/>'
    v += '<rect x="346" y="290" width="28" height="70" rx="8" fill="#08080a"/>'
    # gotas en la ventana lateral
    r = random.Random(3)
    for _ in range(40):
        x, y, rr = r.uniform(0, W), r.uniform(0, 340), r.uniform(1.5, 4.5)
        v += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rr:.1f}" ry="{rr * 1.3:.1f}" fill="#bcd0ea" opacity=".16"/>'
    a = over(a, svg(v, W, H))
    if wrong:
        glow(a, cx - 15, 472, 34, (255, 40, 30), 0.9); glow(a, cx + 15, 472, 34, (255, 40, 30), 0.9)
    v3._rain(a, T, 50, 0.9, 0.22)
    fog(a, T, 700, 1100, (50, 60, 80), 0.25, 8)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


# ----------------------------------------------------------------------------- asiento vacío y mojado
_SEAT = {}


def seat(lt, T):
    """Asiento del acompañante VACÍO, mojado, con gotas; nunca aparece la chica."""
    if "base" not in _SEAT:
        r = random.Random(12)
        b = '''<defs>
<linearGradient id="lea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2e38"/><stop offset=".5" stop-color="#171920"/><stop offset="1" stop-color="#0d0e12"/></linearGradient>
<linearGradient id="cush" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2129"/><stop offset="1" stop-color="#0b0c10"/></linearGradient>
<linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101a2e"/><stop offset="1" stop-color="#05070c"/></linearGradient></defs>
<rect x="400" y="0" width="320" height="760" fill="url(#win)"/>
<path d="M400 0 L420 0 L450 760 L400 760 Z" fill="#050506"/>
<rect x="0" y="940" width="720" height="340" fill="#06070a"/>
<path d="M120 520 C130 360 160 300 200 292 L500 292 C540 300 570 360 580 520 L600 800 L100 800 Z" fill="url(#lea)"/>
<rect x="228" y="120" width="244" height="190" rx="70" fill="url(#lea)"/>
<rect x="224" y="300" width="252" height="14" rx="6" fill="#050506" opacity=".7"/>
<path d="M100 770 C200 740 520 740 620 770 L700 960 C500 1010 220 1010 20 960 Z" fill="url(#cush)"/>
<path d="M100 770 C200 740 520 740 620 770" stroke="#3a3f4d" stroke-width="3" fill="none" opacity=".8"/>
<path d="M214 306 L420 300 L560 740 L430 752 Z" fill="#050507" opacity=".85"/>
<rect x="404" y="610" width="50" height="40" rx="6" fill="#2b2d36" stroke="#080809" stroke-width="3"/>
<path d="M160 520 L170 800" stroke="#000" stroke-width="2" opacity=".5"/>
'''
        # mancha mojada oscura sobre el cojín + gotas con brillo
        b += '<ellipse cx="360" cy="860" rx="190" ry="54" fill="#05070b" opacity=".75"/>'
        b += '<ellipse cx="340" cy="850" rx="140" ry="30" fill="#aab8d4" opacity=".07"/>'
        for _ in range(70):
            x, y, rr = r.uniform(130, 590), r.uniform(330, 940), r.uniform(1.6, 6)
            if y < 760 and not (150 < x < 560): continue
            b += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rr:.1f}" ry="{rr * 1.3:.1f}" fill="#8fa6c8" opacity=".25"/>'
            b += f'<ellipse cx="{x - rr * .35:.1f}" cy="{y - rr * .45:.1f}" rx="{rr * .38:.1f}" ry="{rr * .5:.1f}" fill="#fff" opacity=".75"/>'
        for _ in range(9):   # regueros de agua que bajan por el respaldo
            x = r.uniform(170, 540); y = r.uniform(340, 560)
            b += f'<path d="M{x:.0f} {y:.0f} C{x + 4:.0f} {y + 60:.0f} {x - 6:.0f} {y + 120:.0f} {x:.0f} {y + r.uniform(140, 230):.0f}" stroke="#a8bcdc" stroke-width="2.4" fill="none" opacity=".3"/>'
        _SEAT["base"] = svg(b, W, H)
    a = vgrad_np((5, 7, 14), (12, 16, 26))
    # ventana lateral: luces borrosas que pasan, lluvia en vidrio
    for i in range(7):
        x = (900 - (T * (140 + 40 * i) + i * 260)) % 1100 - 200
        glow(a, x, 380 + 60 * math.sin(i * 2.1), 70, (200, 160, 110) if i % 2 else (120, 160, 240), 0.35, 1.0, 0.8)
    a = over(a, _SEAT["base"])
    # reflejos de luz que recorren el asiento mojado
    sw = (T * 0.35) % 1.0
    glow(a, -150 + 1000 * sw, 640, 260, (210, 225, 255), 0.22, 1.0, 1.2)
    glow(a, 360, 800, 260, (170, 190, 235), 0.16, 1.2, 0.5)           # brillo del agua
    # gotas que caen del borde del cojín al piso
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    rr = random.Random(5)
    for i in range(5):
        x = 200 + i * 80 + rr.uniform(-10, 10); per = 1.3 + 0.2 * i
        t = ((T + i * 0.37) % per) / per
        y = 950 + 260 * t * t
        d.ellipse([x - 3, y - 6, x + 3, y + 6], fill=(190, 210, 240, 190))
        if t > 0.97 or t < 0.05:
            d.ellipse([x - 14, 1214 - 4, x + 14, 1214 + 4], outline=(190, 210, 240, 150), width=2)
    a = over(a, im)
    glow(a, 360, 120, 300, (255, 220, 160), 0.08 + 0.05 * (1 if int(T * 7) % 13 else 0), 1.2, 0.8)  # luz de techo débil
    v3._rain(a, T, 50, 0.9, 0.22)
    fog(a, T, 880, 1200, (50, 60, 80), 0.22, 6)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


# ----------------------------------------------------------------------------- puerta de madera + anciana
def door(lt, T):
    knocks = (0.3, 0.75, 1.2)
    shake = sum(math.exp(-(lt - k) * 14) * math.sin((lt - k) * 90) * 5 for k in knocks if lt > k)
    openf = min(1.0, max(0.0, (lt - 2.3) / 1.2))          # 0 cerrada, 1 abierta
    a = vgrad_np((6, 8, 16), (14, 16, 26))
    # pared de ladrillo
    r = random.Random(2)
    bricks = ''
    for row in range(0, 22):
        for col in range(-1, 10):
            x = col * 84 + (42 if row % 2 else 0); y = row * 36 + 20
            c = r.randint(40, 62)
            bricks += f'<rect x="{x}" y="{y}" width="80" height="32" fill="rgb({c + 10},{c - 10},{c - 14})" opacity=".55"/>'
    a = over(a, svg(bricks, W, H), 0, 0, 0.7)
    cx, top, dw, dh = 360, 220, 330, 800
    hinge = cx - dw / 2
    w_now = dw * (1 - 0.82 * openf) if openf < 1 else dw * 0.18
    inter = ''
    # interior cálido y anciana
    inter += f'<rect x="{hinge}" y="{top}" width="{dw}" height="{dh}" fill="#0a0604"/>'
    if openf > 0:
        inter += f'<rect x="{hinge + 6}" y="{top + 6}" width="{dw - 12}" height="{dh - 12}" fill="#e9a55a" opacity="{0.55 + 0.35 * openf:.2f}"/>'
        wx = cx + 30
        sc = openf
        inter += (f'<g opacity="{sc:.2f}"><path d="M{wx - 70} {top + dh} C{wx - 74} {top + 520} {wx - 50} {top + 380} {wx} {top + 360} '
                  f'C{wx + 50} {top + 380} {wx + 74} {top + 520} {wx + 70} {top + dh} Z" fill="#17120f"/>'
                  f'<ellipse cx="{wx}" cy="{top + 320}" rx="34" ry="42" fill="#c9b6a4"/>'
                  f'<path d="M{wx - 38} {top + 318} C{wx - 36} {top + 262} {wx + 36} {top + 262} {wx + 38} {top + 318} C{wx + 26} {top + 288} {wx - 26} {top + 288} {wx - 38} {top + 318} Z" fill="#cfd0d6"/>'
                  f'<circle cx="{wx}" cy="{top + 254}" r="16" fill="#cfd0d6"/>'
                  f'<path d="M{wx - 56} {top + 380} C{wx - 20} {top + 360} {wx + 20} {top + 360} {wx + 56} {top + 380} L{wx + 70} {top + 560} L{wx - 70} {top + 560} Z" fill="#2c2a35" opacity=".9"/>'
                  f'<path d="M{wx - 14} {top + 322} L{wx - 14} {top + 350} M{wx + 14} {top + 322} L{wx + 14} {top + 350}" stroke="#9fb6d6" stroke-width="2.4" opacity=".9"/>'
                  f'<ellipse cx="{wx - 14}" cy="{top + 312}" rx="4" ry="3" fill="#2a1f1c"/><ellipse cx="{wx + 14}" cy="{top + 312}" rx="4" ry="3" fill="#2a1f1c"/></g>')
    # marco, escalones
    inter += (f'<rect x="{hinge - 22}" y="{top - 26}" width="{dw + 44}" height="{dh + 26}" fill="none" stroke="#1a120d" stroke-width="28"/>'
              f'<rect x="{hinge - 60}" y="{top + dh}" width="{dw + 120}" height="40" fill="#1b1d22"/><rect x="{hinge - 90}" y="{top + dh + 40}" width="{dw + 180}" height="40" fill="#14161a"/>')
    a = over(a, svg(inter, W, H))
    # hoja de la puerta (se angosta al abrir, articulada a la izquierda)
    s = ''
    s += '<defs><linearGradient id="wd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2417"/><stop offset=".5" stop-color="#4b2f1d"/><stop offset="1" stop-color="#2c1a10"/></linearGradient></defs>'
    x0 = hinge + shake
    s += f'<rect x="{x0}" y="{top}" width="{w_now}" height="{dh}" fill="url(#wd)"/>'
    for i in range(0, int(w_now), 9):
        s += f'<line x1="{x0 + i}" y1="{top}" x2="{x0 + i + 4 * math.sin(i)}" y2="{top + dh}" stroke="#1a0e08" stroke-width="1.6" opacity=".5"/>'
    pw = w_now - 70
    if pw > 30:
        for py, ph in ((top + 50, 300), (top + 380, 360)):
            s += f'<rect x="{x0 + 35}" y="{py}" width="{pw}" height="{ph}" fill="#331f13" stroke="#1c0f09" stroke-width="5"/>'
            s += f'<rect x="{x0 + 35}" y="{py}" width="{pw}" height="6" fill="#6b4630" opacity=".5"/>'
        kx = x0 + w_now / 2
        s += f'<circle cx="{kx}" cy="{top + 220}" r="22" fill="none" stroke="#a37d34" stroke-width="7"/><circle cx="{kx}" cy="{top + 192}" r="9" fill="#b8913f"/>'
        s += f'<circle cx="{x0 + w_now - 40}" cy="{top + 430}" r="9" fill="#b8913f"/>'
    a = over(a, svg(s, W, H))
    # farol del porche con polillas
    lamp = '<rect x="560" y="120" width="70" height="90" rx="10" fill="#2a1d10" stroke="#0a0604" stroke-width="5"/><rect x="572" y="132" width="46" height="66" rx="6" fill="#ffd89a"/>'
    a = over(a, svg(lamp, W, H))
    fl = 0.8 + 0.2 * math.sin(T * 13) * (1 if int(T * 3) % 5 == 0 else 0.3)
    glow(a, 595, 165, 330, (255, 190, 110), 0.55 * fl, 1.0, 1.1)
    for i in range(9):
        ang = T * (2 + i * 0.3) + i * 1.7; rr = 26 + 20 * ((i * 7) % 5)
        glow(a, 595 + rr * math.cos(ang), 165 + rr * 0.7 * math.sin(ang * 1.3), 4, (255, 245, 210), 0.9)
    if openf > 0: glow(a, cx, top + 380, 300, (255, 180, 90), 0.35 * openf, 1.0, 1.4)
    v3._rain(a, T, 90, 1.1, 0.3)
    fog(a, T, 880, 1250, (60, 70, 90), 0.3, 7)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))



# ----------------------------------------------------------------------------- departamento: dormitorio, puerta, mirilla

_SEGS = {"0": "abcdef", "1": "bc", "2": "abdeg", "3": "abcdg", "4": "bcfg", "5": "acdfg", "6": "acdefg", "7": "abc", "8": "abcdefg", "9": "abcdfg"}


def _seg_clock(txt, cx, cy, dw, dh, blink=1.0, col="#ff3a2a"):
    """Reloj digital de 7 segmentos centrado exactamente en (cx, cy). txt = 4 digitos."""
    t = dw * 0.24
    g1, g2, colw = dw * 0.28, dw * 0.36, dw * 0.3
    total = 4 * dw + 2 * g1 + 2 * g2 + colw
    x = cx - total / 2
    top = cy - dh / 2
    h = dh / 2
    out = ""
    def seg(x0, n):
        R = {"a": (x0, top, dw, t), "d": (x0, top + dh - t, dw, t), "g": (x0, top + h - t / 2, dw, t),
             "f": (x0, top, t, h + t / 2), "b": (x0 + dw - t, top, t, h + t / 2),
             "e": (x0, top + h - t / 2, t, h + t / 2), "c": (x0 + dw - t, top + h - t / 2, t, h + t / 2)}
        p, q, w, k = R[n]
        return f'<rect x="{p:.1f}" y="{q:.1f}" width="{w:.1f}" height="{k:.1f}" rx="{t * .35:.1f}" fill="{col}"/>'
    for i, ch in enumerate(txt):
        if i == 2:
            cxd = x + g2 + colw / 2
            for yy_ in (0.3, 0.7):
                out += f'<circle cx="{cxd:.1f}" cy="{top + dh * yy_:.1f}" r="{t * .6:.1f}" fill="{col}" opacity="{blink}"/>'
            x += 2 * g2 + colw
        for n in _SEGS[ch]:
            out += seg(x, n)
        x += dw + (g1 if i in (0, 2) else 0)
        if i == 1: pass
    return out


def _bedroom(lt, T, under=False):
    a = vgrad_np((4, 6, 14), (14, 16, 26))
    # ventana con luna y lluvia
    w = ('<rect x="380" y="150" width="270" height="420" fill="#0b1626" stroke="#05070b" stroke-width="14"/>'
         '<line x1="515" y1="150" x2="515" y2="570" stroke="#05070b" stroke-width="10"/><line x1="380" y1="360" x2="650" y2="360" stroke="#05070b" stroke-width="10"/>'
         '<circle cx="470" cy="250" r="26" fill="#dfe6f5"/>')
    a = over(a, svg(w, W, H))
    glow(a, 470, 250, 190, (150, 170, 220), 0.45)
    # cortina que se mueve
    sw = 8 * math.sin(T * 0.8)
    cur = f'<path d="M340 130 C{330 + sw} 300 {350 - sw} 460 {336 + sw} 640 L400 640 C{392 - sw} 470 {380 + sw} 300 {392} 130 Z" fill="#141826" opacity=".95"/>'
    a = over(a, svg(cur, W, H))
    # cama en primer plano
    bed = ('<defs><linearGradient id="bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#242a3a"/><stop offset="1" stop-color="#0c0e15"/></linearGradient></defs>'
           '<path d="M0 760 C180 700 520 700 720 770 L720 1280 L0 1280 Z" fill="url(#bl)"/>'
           '<path d="M0 760 C180 700 520 700 720 770" stroke="#4a5470" stroke-width="3" fill="none" opacity=".7"/>'
           '<path d="M60 840 C160 800 300 820 360 900 C260 940 140 930 60 840 Z" fill="#0d1018" opacity=".7"/>'
           '<path d="M420 880 C520 840 620 860 700 930 C610 960 500 950 420 880 Z" fill="#0d1018" opacity=".6"/>')
    a = over(a, svg(bed, W, H))
    # mesita con reloj digital 03:07
    tbl = ('<rect x="40" y="640" width="250" height="40" rx="6" fill="#161a24"/><rect x="60" y="680" width="210" height="330" fill="#10131b"/>'
           '<rect x="70" y="548" width="190" height="94" rx="10" fill="#07080b" stroke="#1b1e27" stroke-width="4"/>')
    a = over(a, svg(tbl, W, H))
    blink = 1.0 if int(T * 1) % 2 == 0 else 0.25
    clock = _seg_clock("0307", 165, 595, 30, 50, blink)
    ck = svg(clock, W, H)
    a = over(a, ck)
    blur_add(a, ck, 12, 1.2)
    glow(a, 165, 600, 300, (255, 50, 30), 0.14, 1.0, 0.9)
    if under:
        # hueco oscuro bajo la cama con ojos y dedos largos que asoman
        e = min(1.0, lt / 1.5)
        gap = '<path d="M0 1090 L720 1090 L720 1280 L0 1280 Z" fill="#020203"/><path d="M0 1090 C200 1070 520 1070 720 1092" stroke="#2a2f40" stroke-width="3" fill="none"/>'
        a = over(a, svg(gap, W, H))
        for ex in (300, 372):
            glow(a, ex, 1182, 24, (255, 235, 200), 0.95 * e)
        for ex in (300, 372):
            glow(a, ex, 1182, 8, (255, 255, 255), 1.0 * e)
        if lt > 2.2:
            fs = ''.join(f'<path d="M{110 + i * 30} 1100 C{108 + i * 30} {1120 + 8 * math.sin(T * 3 + i)} {104 + i * 30} 1146 {100 + i * 30} 1178" stroke="#b9b2ac" stroke-width="9" stroke-linecap="round" fill="none"/>' for i in range(4))
            a = over(a, svg(fs, W, H))
    v3._rain(a, T, 40, 0.9, 0.18)
    fog(a, T, 780, 1180, (40, 50, 70), 0.18, 5)
    return a


def bedroom(lt, T):
    return Image.fromarray(np.clip(_bedroom(lt, T), 0, 255).astype(np.uint8))


def bed_under(lt, T):
    return Image.fromarray(np.clip(_bedroom(lt, T, True), 0, 255).astype(np.uint8))


def door_in(lt, T, knocks=True, feet=False):
    """Puerta de entrada vista desde adentro: cadena, cerrojo, mirilla, luz del pasillo bajo la puerta."""
    ks = (0.3, 0.75, 1.2)
    shake = sum(math.exp(-(lt - k) * 16) * math.sin((lt - k) * 80) * 6 for k in ks if lt > k) if knocks else 0
    a = vgrad_np((6, 8, 14), (16, 18, 26))
    wall = ''.join(f'<rect x="{x}" y="0" width="60" height="{H}" fill="#{"1a1d29" if (x // 60) % 2 else "171a25"}" opacity=".9"/>' for x in range(0, W, 60))
    a = over(a, svg(wall, W, H))
    cx = 360 + shake; dw, top, dh = 300, 170, 960
    d = (f'<defs><linearGradient id="dd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2a22"/><stop offset=".5" stop-color="#4a362b"/><stop offset="1" stop-color="#2a1d17"/></linearGradient></defs>'
         f'<rect x="{cx - dw / 2 - 18}" y="{top - 18}" width="{dw + 36}" height="{dh + 18}" fill="#0b0b0f"/>'
         f'<rect x="{cx - dw / 2}" y="{top}" width="{dw}" height="{dh}" fill="url(#dd)"/>')
    for i in range(0, dw, 9):
        d += f'<line x1="{cx - dw / 2 + i}" y1="{top}" x2="{cx - dw / 2 + i + 3 * math.sin(i)}" y2="{top + dh}" stroke="#1a0f0a" stroke-width="1.5" opacity=".45"/>'
    d += (f'<rect x="{cx - dw / 2 + 36}" y="{top + 50}" width="{dw - 72}" height="320" fill="#33231b" stroke="#1c0f09" stroke-width="5"/>'
          f'<rect x="{cx - dw / 2 + 36}" y="{top + 420}" width="{dw - 72}" height="450" fill="#33231b" stroke="#1c0f09" stroke-width="5"/>'
          f'<circle cx="{cx}" cy="{top + 150}" r="15" fill="#0a0a0c" stroke="#7f7a70" stroke-width="5"/><circle cx="{cx}" cy="{top + 150}" r="5" fill="#cbe0ff" opacity=".6"/>'
          f'<rect x="{cx + 60}" y="{top + 470}" width="44" height="14" rx="4" fill="#b7a064"/><circle cx="{cx + 82}" cy="{top + 540}" r="20" fill="#b7a064" stroke="#6b5d38" stroke-width="3"/>'
          f'<rect x="{cx + 60}" y="{top + 380}" width="44" height="14" rx="4" fill="#9ea3ad"/>'
          f'<path d="M{cx + 90} {top + 392} C{cx + 20} {top + 440} {cx - 50} {top + 430} {cx - 110} {top + 392}" stroke="#9ea3ad" stroke-width="5" fill="none" stroke-dasharray="9 3"/>')
    a = over(a, svg(d, W, H))
    # luz del pasillo bajo la puerta (parpadea)
    fl = 1.0 if (int(T * 9) % 7) else 0.25
    gap_y = top + dh
    strip = f'<rect x="{cx - dw / 2 - 18}" y="{gap_y - 4}" width="{dw + 36}" height="9" fill="#ffd9a0"/>'
    st = svg(strip, W, H); a = over(a, st, k=fl)
    glow(a, cx, gap_y, 260, (255, 200, 130), 0.4 * fl, 1.3, 0.35)
    if feet:
        sh = (f'<rect x="{cx - 90}" y="{gap_y - 4}" width="60" height="9" fill="#050507"/><rect x="{cx + 30}" y="{gap_y - 4}" width="60" height="9" fill="#050507"/>')
        a = over(a, svg(sh, W, H))
    glow(a, 360, 120, 300, (255, 210, 150), 0.07, 1.4, 0.9)
    fog(a, T, 900, 1200, (50, 60, 80), 0.18, 5)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def door_in_feet(lt, T): return door_in(lt, T, knocks=True, feet=lt > 0.6)
def door_in_quiet(lt, T): return door_in(lt, T, knocks=False)


def peephole(lt, T):
    """Pasillo vacío visto por la mirilla (ojo de pez), luz que parpadea."""
    a = vgrad_np((10, 12, 14), (30, 34, 36))
    # pasillo en perspectiva
    hall = ('<path d="M0 0 L720 0 L720 1280 L0 1280 Z" fill="#202528"/>'
            '<path d="M170 330 L550 330 L550 830 L170 830 Z" fill="#0d1012"/>'
            '<path d="M0 0 L170 330 L170 830 L0 1280 Z" fill="#2c3235"/><path d="M720 0 L550 330 L550 830 L720 1280 Z" fill="#262b2e"/>'
            '<path d="M0 0 L720 0 L550 330 L170 330 Z" fill="#161a1c"/><path d="M0 1280 L720 1280 L550 830 L170 830 Z" fill="#1a1e20"/>')
    a = over(a, svg(hall, W, H))
    # puertas laterales y alfombra
    p = ('<rect x="56" y="330" width="100" height="440" fill="#3a2b22" stroke="#120c08" stroke-width="5"/><rect x="564" y="330" width="100" height="440" fill="#3a2b22" stroke="#120c08" stroke-width="5"/>'
         '<rect x="320" y="360" width="80" height="380" fill="#080a0b"/><path d="M200 1280 L520 1280 L420 840 L300 840 Z" fill="#3b1a1a" opacity=".8"/>')
    a = over(a, svg(p, W, H))
    fl = 1.0 if (int(T * 11) % 9) else 0.15
    glow(a, 360, 330, 330, (255, 235, 190), 0.55 * fl, 1.2, 0.9)
    a *= (0.55 + 0.45 * fl)
    # ojo de pez: viñeta circular + distorsión de color
    r = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (W * 0.62)) ** 2)
    mask = np.clip((1.0 - r) * 7, 0, 1)[..., None]
    a = a * mask * 1.0
    a += np.array([2, 8, 6], np.float32) * mask
    fog(a, T, 640, 1000, (60, 70, 74), 0.15, 4)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def carpov_far(lt, T): return car_pov(lt, T, near=False)
def carpov_near(lt, T): return car_pov(lt, T, near=True, brake=max(0.0, 1 - lt / 0.7))


from scenes_analog import SCENES as _ANALOG  # noqa

SVG_SCENES = {"carpov": carpov_far, "carpov_near": carpov_near, "mirror": mirror, "seat": seat, "door": door,
              "bedroom": bedroom, "bed_under": bed_under, "door_in": door_in, "door_in_feet": door_in_feet, "door_in_quiet": door_in_quiet, "peephole": peephole}
SVG_SCENES.update(_ANALOG)

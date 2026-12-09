"""Escenas nuevas para estilo analog horror (episodio 003 en adelante). SVG en capas + numpy."""
import math, numpy as np
from PIL import Image
from scenes_v3 import glow, fog, vgrad_np, W, H, xx, yy
import scenes_v3 as v3
from scenes_svg import svg, over, blur_add


def _fin(a):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def cam_hall(lt, T, figure=False):
    """Pasillo de edificio visto desde una camara fija en el techo: luces que fallan, puertas, figura al fondo."""
    a = vgrad_np((10, 14, 12), (22, 26, 22))
    fl = 1.0 if (int(T * 9) % 11) not in (3, 4) else 0.25   # luz que parpadea
    s = ('<defs><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2e2a"/><stop offset="1" stop-color="#0d100e"/></linearGradient></defs>'
         '<polygon points="0,0 720,0 520,470 200,470" fill="#171a18"/>'          # techo
         '<polygon points="0,1280 720,1280 520,820 200,820" fill="url(#fl)"/>'    # piso
         '<polygon points="0,0 200,470 200,820 0,1280" fill="#1c201d"/>'         # pared izq
         '<polygon points="720,0 520,470 520,820 720,1280" fill="#1a1e1b"/>'     # pared der
         '<rect x="200" y="470" width="320" height="350" fill="#050605"/>')       # fondo oscuro
    # puertas laterales con numeros
    for i, (x0, x1, y0a, y0b, y1a, y1b) in enumerate(((20, 150, 230, 300, 1010, 930), (570, 700, 300, 230, 930, 1010))):
        s += f'<polygon points="{x0},{y0a} {x1},{y0b} {x1},{y1b - 0} {x0},{y1a}" fill="#2b2118" stroke="#0a0705" stroke-width="4"/>'
    s += '<rect x="318" y="560" width="84" height="258" fill="#241b14" stroke="#090604" stroke-width="3"/><circle cx="388" cy="700" r="5" fill="#8a7440"/>'
    # tubos fluorescentes en el techo
    for k, (ty, tw) in enumerate(((60, 150), (170, 100), (270, 66), (350, 44))):
        on = fl if k != 2 else (1.0 if int(T * 5) % 3 else 0.2)
        s += f'<rect x="{360 - tw / 2}" y="{ty}" width="{tw}" height="{8 + k * 0.0}" rx="3" fill="#dfe8d8" opacity="{0.9 * on}"/>'
    a = over(a, svg(s, W, H))
    for ty, rr in ((64, 330), (174, 230), (274, 150), (354, 90)):
        glow(a, 360, ty + 6, rr, (150, 190, 150), 0.30 * fl)
    if figure:
        e = min(1.0, max(0.0, (lt - 0.6) / 1.8))
        fy = 640 + 40 * e; sc = 0.45 + 0.9 * e
        fg = (f'<g transform="translate(360 {fy}) scale({sc})" opacity="{min(1, e * 2)}">'
              '<ellipse cx="0" cy="-196" rx="21" ry="27" fill="#030303"/><path d="M-30 -170 C-52 -120 -58 -30 -40 90 L-18 90 L-8 10 L8 10 L18 90 L40 90 C58 -30 52 -120 30 -170 Z" fill="#030303"/>'
              '<path d="M-34 -150 C-70 -80 -74 0 -64 70" stroke="#030303" stroke-width="12" fill="none" stroke-linecap="round"/>'
              '<path d="M34 -150 C70 -80 74 0 64 70" stroke="#030303" stroke-width="12" fill="none" stroke-linecap="round"/></g>')
        a = over(a, svg(fg, W, H))
    fog(a, T, 560, 1000, (50, 60, 55), 0.22, 4)
    return _fin(a)


def window_night(lt, T, figure=True):
    """Ventana del departamento: calle mojada, farol, figura inmovil abajo mirando hacia arriba."""
    a = vgrad_np((3, 5, 12), (10, 14, 22))
    s = ('<rect x="0" y="0" width="720" height="1280" fill="#06080f"/>'
         '<rect x="0" y="880" width="720" height="400" fill="#0a0d14"/>'
         '<path d="M0 880 L720 880" stroke="#1c2230" stroke-width="3"/>'
         '<rect x="90" y="360" width="80" height="520" fill="#070a10"/><rect x="520" y="300" width="110" height="580" fill="#070a10"/>')
    for bx, by in ((105, 400), (125, 400), (105, 460), (125, 520), (545, 340), (585, 400), (545, 520)):
        s += f'<rect x="{bx}" y="{by}" width="14" height="22" fill="#d8b868" opacity="{0.35 + 0.3 * ((bx * by) % 3) / 3}"/>'
    s += '<rect x="352" y="600" width="12" height="360" fill="#0b0d12"/><rect x="330" y="590" width="56" height="16" rx="6" fill="#0b0d12"/>'
    a = over(a, svg(s, W, H))
    fl = 0.85 + 0.15 * math.sin(T * 7) * (1 if int(T * 2) % 3 == 0 else 0.3)
    glow(a, 358, 604, 330, (255, 200, 120), 0.5 * fl, 1.0, 1.1)
    if figure:
        e = min(1.0, lt / 1.5)
        fg = (f'<g transform="translate(358 960)" opacity="{e}">'
              '<ellipse cx="0" cy="-168" rx="14" ry="18" fill="#020202"/><path d="M-20 -150 C-30 -90 -28 -20 -18 60 L-6 60 L0 0 L6 60 L18 60 C28 -20 30 -90 20 -150 Z" fill="#020202"/></g>')
        a = over(a, svg(fg, W, H))
    # marco de la ventana y cortinas en primer plano
    fr = ('<rect x="0" y="0" width="720" height="1280" fill="none" stroke="#02030a" stroke-width="70"/>'
          '<line x1="360" y1="0" x2="360" y2="1280" stroke="#02030a" stroke-width="14"/><line x1="0" y1="640" x2="720" y2="640" stroke="#02030a" stroke-width="14"/>'
          '<path d="M0 0 L120 0 C110 400 130 800 100 1280 L0 1280 Z" fill="#12151f" opacity=".92"/>')
    a = over(a, svg(fr, W, H))
    v3._rain(a, T, 120, 1.2, 0.3)
    fog(a, T, 860, 1250, (40, 50, 70), 0.3, 6)
    return _fin(a)


def living_tv(lt, T):
    """Living oscuro, tele con estatica iluminando un sillon vacio."""
    a = vgrad_np((4, 5, 9), (12, 12, 18))
    s = ('<rect x="0" y="900" width="720" height="380" fill="#0c0d12"/>'
         '<rect x="130" y="470" width="460" height="290" rx="14" fill="#050507" stroke="#1a1b22" stroke-width="8"/>'
         '<rect x="320" y="760" width="80" height="60" fill="#09090c"/><rect x="250" y="816" width="220" height="16" fill="#09090c"/>'
         '<path d="M40 1040 C40 950 120 930 200 940 L520 940 C600 930 680 950 680 1040 L680 1200 L40 1200 Z" fill="#12141c"/>'
         '<rect x="60" y="1000" width="600" height="60" rx="20" fill="#0e1016"/>')
    a = over(a, svg(s, W, H))
    # estatica de la pantalla
    rng = np.random.default_rng(int(T * 30))
    scr = rng.random((270, 440, 1)).astype(np.float32) * 210
    scr = np.repeat(scr, 3, axis=2) * np.array([0.9, 1.0, 1.05])
    band = int((T * 140) % 270)
    scr[band:band + 14] *= 0.3
    a[485:755, 140:580] = scr[:270, :440][:270 if False else 270]
    glow(a, 360, 620, 460, (150, 170, 200), 0.38 + 0.08 * math.sin(T * 40), 1.0, 1.0)
    fog(a, T, 880, 1240, (50, 55, 70), 0.2, 5)
    return _fin(a)


SCENES = {"cam_hall": cam_hall, "cam_hall_figure": lambda lt, T: cam_hall(lt, T, True),
          "window_night": window_night, "living_tv": living_tv}


# ----------------------------------------------------------------------------- filtro analog horror (VHS / camara)
def analog(img, T, lt, idx, scare_idx, tstamp=None, label="REC"):
    from PIL import ImageDraw, ImageFont
    a = np.asarray(img).astype(np.float32)
    Hh, Ww = a.shape[:2]
    # desaturar + tinte verde frio
    g = a.mean(axis=2, keepdims=True)
    a = g + (a - g) * 0.45
    a = a * np.array([0.92, 1.04, 0.96])
    # aberracion cromatica
    sh = 3
    a[:, :, 0] = np.roll(a[:, :, 0], sh, axis=1)
    a[:, :, 2] = np.roll(a[:, :, 2], -sh, axis=1)
    # banda de tracking que sube lentamente + desplazamiento horizontal
    by = int((Hh - (T * 90) % (Hh + 200)) )
    for off in range(0, 70, 2):
        yb = by + off
        if 0 <= yb < Hh:
            a[yb] = np.roll(a[yb], int(14 * math.sin(off * .3 + T * 20) * (1 - off / 70)), axis=0)
            a[yb] = a[yb] * 0.85 + 22
    # glitch fuerte en el giro
    if idx == scare_idx and lt < 0.9:
        for _ in range(8):
            y0 = np.random.randint(0, Hh - 30); hh = np.random.randint(6, 30)
            a[y0:y0 + hh] = np.roll(a[y0:y0 + hh], np.random.randint(-60, 60), axis=1)
    # scanlines + ruido + vignette
    a[::4] *= 0.80
    a += np.random.normal(0, 9, a.shape[:2])[..., None]
    vy = (yy - Hh / 2) / (Hh / 2); vx = (xx - Ww / 2) / (Ww / 2)
    a *= (1 - 0.35 * (vx ** 2 + vy ** 2))[..., None]
    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(out)
    try:
        f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 26)
    except Exception:
        f = ImageFont.load_default()
    sec = int(T)
    ts = tstamp or f"03:07:{sec % 60:02d}"
    if label == "REC":
        if int(T * 2) % 2 == 0:
            d.ellipse([34, 52, 52, 70], fill=(235, 30, 30))
        d.text((62, 46), "REC", font=f, fill=(235, 235, 235))
    else:
        d.text((34, 46), label, font=f, fill=(235, 235, 235))
    d.text((Ww - 210, 46), ts, font=f, fill=(235, 235, 235))
    d.text((34, 90), "SP 0:" + f"{sec // 60:02d}:{sec % 60:02d}", font=f, fill=(200, 200, 200))
    return out


# ----------------------------------------------------------------------------- episodio "La cinta que no se pausa"
def _fig(x, y, s, op=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})" opacity="{op}"><ellipse cx="0" cy="-196" rx="21" ry="27" fill="#020202"/>'
            '<path d="M-30 -170 C-52 -120 -58 -30 -40 90 L-18 90 L-8 10 L8 10 L18 90 L40 90 C58 -30 52 -120 30 -170 Z" fill="#020202"/>'
            '<path d="M-34 -150 C-70 -80 -74 0 -64 70" stroke="#020202" stroke-width="12" fill="none" stroke-linecap="round"/>'
            '<path d="M34 -150 C70 -80 74 0 64 70" stroke="#020202" stroke-width="12" fill="none" stroke-linecap="round"/></g>')


def _living_svg(T, stage):
    s = '<rect width="720" height="1280" fill="#1a1d18"/>'
    for i in range(0, 720, 36):
        s += f'<rect x="{i}" y="0" width="18" height="930" fill="#20241d"/>'
    s += ('<polygon points="0,930 720,930 720,1280 0,1280" fill="#15160f"/><rect x="0" y="925" width="720" height="10" fill="#0c0d09"/>'
          '<ellipse cx="380" cy="1090" rx="300" ry="70" fill="#2a1b16" opacity=".8"/>')
    # reloj de pared clavado en 2:47
    cx, cy = 360, 300
    s += f'<circle cx="{cx}" cy="{cy}" r="74" fill="#d8d2b8" stroke="#2a1d10" stroke-width="10"/>'
    for k in range(12):
        ang = math.radians(k * 30)
        s += f'<line x1="{cx + 60 * math.sin(ang):.1f}" y1="{cy - 60 * math.cos(ang):.1f}" x2="{cx + 68 * math.sin(ang):.1f}" y2="{cy - 68 * math.cos(ang):.1f}" stroke="#222" stroke-width="3"/>'
    for ang, L, w in ((83.5, 38, 6), (282, 56, 4)):
        r = math.radians(ang)
        s += f'<line x1="{cx}" y1="{cy}" x2="{cx + L * math.sin(r):.1f}" y2="{cy - L * math.cos(r):.1f}" stroke="#111" stroke-width="{w}" stroke-linecap="round"/>'
    # sillon verde
    s += ('<path d="M40 800 C40 720 100 690 170 700 L430 700 C500 690 560 720 560 800 L560 1010 L40 1010 Z" fill="#23402c"/>'
          '<rect x="70" y="860" width="460" height="130" rx="30" fill="#2c5237"/><path d="M60 720 C60 700 120 690 180 700" stroke="#3a6b48" stroke-width="5" fill="none"/>'
          '<rect x="20" y="780" width="70" height="230" rx="30" fill="#1d3624"/><rect x="510" y="780" width="70" height="230" rx="30" fill="#1d3624"/>')
    # velador y cuadro
    s += '<rect x="610" y="820" width="90" height="110" fill="#2b1d12"/><rect x="630" y="760" width="50" height="60" rx="8" fill="#3a3020"/>'
    s += '<rect x="560" y="180" width="110" height="150" fill="#13140f" stroke="#2b1d12" stroke-width="8"/><rect x="580" y="200" width="70" height="110" fill="#2b3128"/>'
    return s


def crt_living(lt, T, stage=0, osd=None):
    a = vgrad_np((8, 10, 8), (20, 22, 18))
    a = over(a, svg(_living_svg(T, stage), W, H))
    f = ""
    if stage == 1: f = _fig(655, 960, 0.55, 0.9)
    elif stage == 2: f = _fig(520, 1000, 0.85)
    elif stage == 3: f = _fig(360, 1060, 1.5)
    elif stage == 4: f = ('<path d="M90 330 C60 600 40 1000 70 1280 L650 1280 C680 1000 660 600 630 330 Z" fill="#010101"/>'
                          '<path d="M90 380 C0 520 0 700 40 900" stroke="#010101" stroke-width="40" fill="none" stroke-linecap="round"/>')
    if f: a = over(a, svg(f, W, H))
    glow(a, 360, 300, 300, (160, 190, 150), 0.12)
    fog(a, T, 880, 1240, (40, 46, 40), 0.15, 4)
    img = _fin(a)
    if osd:
        from PIL import ImageDraw, ImageFont
        d = ImageDraw.Draw(img)
        try: ft = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 44)
        except Exception: ft = ImageFont.load_default()
        if int(T * 3) % 4 != 3: d.text((40, 1130), osd, font=ft, fill=(90, 255, 120))
    return img


def tv_reflection(lt, T):
    """Pantalla de CRT apagada: se refleja el living y alguien parado detras del sillon."""
    a = vgrad_np((3, 4, 5), (9, 11, 12))
    r = '<g opacity=".55">' + _living_svg(T, 0).replace('width="720" height="1280" fill="#1a1d18"', 'width="720" height="1280" fill="#0c0e0b"') + '</g>'
    ref = svg(r, W, H)
    a = over(a, ref, 0, 0, 0.35)
    a = over(a, svg(_fig(470, 900, 0.95, 0.95), W, H), 0, 0, 0.9)
    e = max(0.0, 1.0 - lt / 0.7)
    if e > 0: glow(a, 360, 640, 90 + 400 * (1 - e), (230, 240, 255), 0.9 * e, 1.0, 1.0)
    fr = '<rect width="720" height="1280" fill="none" stroke="#050607" stroke-width="90"/><rect x="40" y="40" width="640" height="1200" rx="90" fill="none" stroke="#020303" stroke-width="40"/>'
    a = over(a, svg(fr, W, H))
    return _fin(a)


def vhs_stall(lt, T):
    """Puesto de feria con cajon de VHS usados y una mano que saca una cinta con etiqueta."""
    a = vgrad_np((12, 12, 14), (30, 28, 24))
    s = '<rect x="0" y="780" width="720" height="500" fill="#1d1a14"/><rect x="0" y="770" width="720" height="16" fill="#3a3326"/>'
    for i in range(9):
        x = 40 + i * 74
        s += f'<rect x="{x}" y="{560 + (i % 3) * 18}" width="62" height="230" fill="#0d0d10" stroke="#2a2a30" stroke-width="3"/><rect x="{x + 8}" y="{600 + (i % 3) * 18}" width="46" height="90" fill="{["#c9c3a8", "#b9b090", "#d3cdb5"][i % 3]}"/>'
    # cinta sacada con etiqueta a mano
    s += ('<g transform="rotate(-8 360 420)"><rect x="170" y="270" width="380" height="210" rx="10" fill="#08080a" stroke="#2a2a30" stroke-width="6"/>'
          '<rect x="215" y="300" width="290" height="70" fill="#e6dfc4"/>'
          '<text x="360" y="352" font-family="DejaVu Sans" font-weight="bold" font-style="italic" font-size="44" fill="#1d2a6b" text-anchor="middle">NO PAUSAR</text>'
          '<circle cx="270" cy="425" r="30" fill="#1a1a1e"/><circle cx="450" cy="425" r="30" fill="#1a1a1e"/></g>'
          '<path d="M120 640 C170 520 250 470 330 480 L330 520 C270 530 210 580 190 700 Z" fill="#c7a487"/>'
          '<path d="M600 640 C550 520 470 470 400 480 L400 520 C450 530 510 580 540 700 Z" fill="#b89478"/>')
    a = over(a, svg(s, W, H))
    glow(a, 360, 420, 520, (255, 245, 220), 0.35, 1.0, 0.8)
    return _fin(a)


def play_black(lt, T):
    a = np.zeros((H, W, 3), np.float32) + 3
    e = min(1.0, max(0.0, (lt - 0.8) / 1.2))
    glow(a, 360, 700, 280, (70, 90, 130), 0.30 * e, 1.0, 1.0)
    face = ('<ellipse cx="360" cy="700" rx="150" ry="205" fill="#0a0d14"/><circle cx="305" cy="660" r="16" fill="#02030a"/><circle cx="415" cy="660" r="16" fill="#02030a"/>'
            '<path d="M300 780 C340 810 380 810 420 780" stroke="#02030a" stroke-width="8" fill="none"/>')
    a = over(a, svg(face, W, H), 0, 0, 0.55 * e)
    img = _fin(a)
    from PIL import ImageDraw, ImageFont
    d = ImageDraw.Draw(img)
    try: ft = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 48)
    except Exception: ft = ImageFont.load_default()
    if lt < 1.0: d.text((50, 1100), "PLAY ▶", font=ft, fill=(90, 255, 120))
    return img


SCENES.update({
    "vhs_stall": vhs_stall, "tv_reflection": tv_reflection, "play_black": play_black,
    "crt_living0": lambda lt, T: crt_living(lt, T, 0), "crt_living1": lambda lt, T: crt_living(lt, T, 1, "PAUSA"),
    "crt_living2": lambda lt, T: crt_living(lt, T, 2, "PAUSA" if int(T * 2) % 2 else None),
    "crt_living3": lambda lt, T: crt_living(lt, T, 3, "PAUSA"), "crt_living4": lambda lt, T: crt_living(lt, T, 4, "PAUSA"),
})

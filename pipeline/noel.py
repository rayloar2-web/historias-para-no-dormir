"""Episodio 121 "Dos Papa Noel": personajes, props y tomas. Regenerable.
Uso: python3 pipeline/noel.py  ->  assets/catalogo/L_*, assets/121_lay.json y scenes/cuts/cues en stories/121_dos_papa_noel.json"""
import base64, json, math, os, random, sys
R = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(R), ".cache", "pylib")); sys.path.insert(0, R)
import cairosvg
from PIL import Image, ImageFilter
import escenarios as E
CAT = os.path.join(R, "assets", "catalogo"); K = "#10131f"; SKIN = "#f0c39a"; ROJO = "#d3293d"; PELUCHE = "#f7f5ef"

def wrap(body, vb="0 0 720 1280", sw=8):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><g stroke="{K}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round">{body}</g></svg>'

def png(name, svg, out):
    cairosvg.svg2png(bytestring=svg.encode(), write_to=os.path.join(CAT, name + ".png"), output_width=out)

def rig_svg(name, body):   # personaje para rig.py (+ png de catalogo)
    s = wrap(body); open(os.path.join(CAT, name + ".svg"), "w").write(s); png(name, s, 720)

def G(i, x): return f'<g id="{i}">{x}</g>'
def P(d, fill, extra=""): return f'<path d="{d}" fill="{fill}" {extra}/>'
def L_(d, col, w): return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}"/>'
def E_(x, y, rx, ry, fill, extra=""): return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" {extra}/>'
def R_(x, y, w, h, fill, rx=0, extra=""): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" {extra}/>'
def MIR(x): return f'<g transform="translate(720,0) scale(-1,1)">{x}</g>'
def nube(circs, fill, line=K, sw=8, sombra=None):   # union esponjosa de circulos con un solo contorno
    o = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{line}" stroke-width="{sw*2}"/>' for x, y, r in circs)
    o += "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="none"/>' for x, y, r in circs)
    if sombra: o += "".join(f'<path d="M{x-r*.55:.0f} {y+r*.25:.0f} q{r*.5:.0f} {r*.45:.0f} {r*1.05:.0f} {r*.05:.0f}" fill="none" stroke="{sombra}" stroke-width="5"/>' for x, y, r in circs)
    return o

# ================= NOEL 1 (papa disfrazado) =================
def zapa():   # zapatilla celeste/azul con cordones blancos (pie izquierdo)
    o = P("M258 1104 L350 1104 C358 1132 360 1154 356 1170 L220 1170 C212 1140 232 1122 262 1118Z", "#2477e8")
    o += R_(214, 1164, 148, 28, "#ffffff", 13)
    o += P("M222 1150 C226 1132 244 1124 262 1124 L268 1164 L220 1164Z", "#ffffff", 'stroke-width="5"')
    for i in range(3): y = 1116 + i * 15; o += L_(f"M{272-i*10} {y} L{326-i*6} {y+10} M{326-i*6} {y} L{272-i*10} {y+10}", "#ffffff", 8)
    o += L_("M300 1110 C272 1086 258 1112 296 1114 C330 1092 348 1118 304 1116 M298 1114 l-14 26 M304 1114 l18 24", "#ffffff", 8)
    o += L_("M232 1178 h104", "#2477e8", 6)
    return o

def pierna(): return P("M262 778 L358 778 L350 1096 L272 1096Z", "#b01f33") + R_(260, 1070, 100, 40, PELUCHE, 18)
def brazo(manga, puno, mano, ancho=0):
    o = P(f"M284 462 C{232-ancho} 494 {204-ancho} 590 {206-ancho} 700 L274 704 C270 626 280 560 306 522Z", manga)
    o += E_(238 - ancho, 740, 32, 34, mano) + L_(f"M{222-ancho} 752 q10 10 22 6", K, 5)
    return o + R_(194 - ancho, 678, 92, 42, puno, 20)

def barba1():   # barba de algodon: esponjosa, blanca, con ELASTICO visible hasta las orejas
    el = L_("M286 352 C250 336 232 306 244 272 C250 254 272 256 270 274", "#35384a", 9) + L_("M434 352 C470 336 488 306 476 272 C470 254 448 256 450 274", "#35384a", 9)
    cl = [(282, 366, 28), (302, 398, 38), (330, 436, 46), (360, 470, 50), (392, 436, 46), (418, 398, 38), (438, 366, 28), (316, 372, 30), (404, 372, 30), (360, 410, 58), (360, 510, 30), (312, 470, 30), (408, 470, 30)]
    big = nube(cl, "#ffffff", K, 6, "#c3cbe0")
    big += nube([(314, 352, 24), (340, 346, 24), (380, 346, 24), (406, 352, 24), (360, 344, 16)], "#ffffff", K, 4)
    return el + big + P("M330 376 Q360 400 390 376 Q360 384 330 376Z", "#5a1a24", 'stroke-width="5"')

def gorro(c=ROJO, pelu=PELUCHE, bajo=0, tilt=0):
    o = P(f"M248 {214+bajo} C244 {106+bajo} 306 {62+bajo} 382 {76+bajo} C458 {88+bajo} 516 {140+bajo} 530 {244+bajo} L490 {250+bajo} C478 {200+bajo} 466 {188+bajo} 456 {214+bajo}Z", c)
    o += L_(f"M330 {100+bajo} C396 {96+bajo} 450 {130+bajo} 470 {176+bajo}", "#8c1426", 7)
    o += R_(236, 196 + bajo, 248, 46, pelu, 23)
    o += nube([(512, 262 + bajo, 24), (496, 250 + bajo, 16), (528, 250 + bajo, 15), (518, 282 + bajo, 16), (498, 276 + bajo, 15)], pelu, K, 5)
    return f'<g transform="rotate({tilt} 360 220)">{o}</g>'

def cabeza(skin=SKIN): return E_(250, 292, 24, 30, skin) + E_(470, 292, 24, 30, skin) + P("M252 250 C250 150 470 150 468 250 C470 350 430 420 360 420 C290 420 250 350 252 250Z", skin)
def ojos(px=0, py=0, r=12, sc=1.0):
    return "".join(E_(x, 282, 27, 32 * sc, "#fff", 'stroke-width="6"') + f'<circle cx="{x+px}" cy="{286+py}" r="{r}" fill="{K}" stroke="none"/><circle cx="{x+px+4}" cy="{281+py}" r="{r*.35:.1f}" fill="#fff" stroke="none"/>' for x in (312, 408))
def nariz(c="#e89a86"): return E_(360, 325, 22, 19, c, 'stroke-width="6"') + E_(280, 334, 18, 11, "#ef8f80", 'stroke="none" opacity=".65"') + E_(440, 334, 18, 11, "#ef8f80", 'stroke="none" opacity=".65"')
CASTANO = "#7a4a26"
def pelo_papa():
    o = P("M252 240 C246 280 252 318 268 336 L272 280 C280 262 284 248 282 236Z", CASTANO) + P("M468 240 C474 280 468 318 452 336 L448 280 C440 262 436 248 438 236Z", CASTANO)
    o += P("M258 236 C290 226 300 244 322 236 C336 252 356 240 368 232 C398 252 430 232 462 240 L462 214 L258 214Z", CASTANO)
    return o + L_("M290 244 Q312 234 334 244 M386 244 Q408 234 430 244", CASTANO, 11)
def boca_papa(): return P("M324 374 Q360 390 396 374 Q390 412 360 412 Q330 412 324 374Z", "#6b1a22", 'stroke-width="6"') + P("M330 378 Q360 391 390 378 L388 388 Q360 399 332 388Z", "#fff", 'stroke-width="0"') + P("M360 352 Q334 340 312 358 Q300 368 290 360 Q296 386 326 382 Q348 378 360 368 Q372 378 394 382 Q424 386 430 360 Q420 368 408 358 Q386 340 360 352Z", "#4a2a14", 'stroke-width="6"')

def torso1():
    o = P("M270 452 C310 428 410 428 450 452 C494 540 500 690 468 806 L252 806 C220 690 226 540 270 452Z", ROJO)
    o += R_(338, 446, 44, 350, PELUCHE, 8) + R_(242, 770, 236, 46, PELUCHE, 22)
    o += R_(232, 658, 256, 54, "#2b1a22", 8) + R_(326, 648, 68, 74, "#f1c453", 10) + R_(344, 668, 32, 34, "#2b1a22", 4)
    return o + P("M270 452 C300 500 330 494 360 472 C390 494 420 500 450 452 C420 436 300 436 270 452Z", PELUCHE)

def noel1(barba=True, ojo=(0, 0), brazos=True, extra=""):
    o = G("brazo_atras", MIR(brazo(ROJO, PELUCHE, SKIN)) if brazos else "")
    o += G("piernas", f"<g>{pierna()}</g><g>{MIR(pierna())}</g>") + G("pies", f"<g>{zapa()}</g><g>{MIR(zapa())}</g>")
    o += G("torso", torso1()) + G("cuello", P("M326 396 L394 396 L398 452 L322 452Z", SKIN)) + G("cabeza", cabeza()) + G("ojos", ojos(*ojo)) + G("nariz_boca", nariz())
    cara = (L_("M290 240 Q312 230 334 240 M386 240 Q408 230 430 240", "#fff", 13) + barba1()) if barba else (pelo_papa() + boca_papa())
    o += G("pelo", cara + gorro() + extra)
    return o + G("brazo_adelante", brazo(ROJO, PELUCHE, SKIN) if brazos else "")

def noel1_malo():   # la cara de papa corrida, como careta mal puesta
    cuerpo = noel1(False)
    atras = P("M240 248 C236 136 462 128 460 250 C464 356 424 426 348 426 C276 424 238 352 240 248Z", "#0b0610")
    atras += E_(292, 290, 20, 26, "#000", 'stroke="none"')
    cara = E_(250, 292, 22, 28, SKIN) + P("M252 250 C250 150 470 150 468 250 C470 350 430 420 360 420 C290 420 250 350 252 250Z", "#f3cfae")
    for x in (312, 408): cara += E_(x, 282, 30, 36, "#05030a", 'stroke="#7a4a3a" stroke-width="6"') + f'<circle cx="{x+3}" cy="286" r="6" fill="#fff" stroke="none"/>'
    cara += nariz("#d98a78") + pelo_papa()
    cara += P("M270 342 Q360 374 450 340 Q432 414 360 418 Q290 416 270 342Z", "#1e050c", 'stroke-width="7"')
    for i in range(11): x = 286 + i * 15; y = 349 + 13 * math.sin(math.pi * (i + .5) / 11); cara += P(f"M{x-6} {y:.0f} L{x+6} {y:.0f} L{x} {y+30:.0f}Z", "#f2ead6", 'stroke-width="2"')
    for i in range(9): x = 301 + i * 15; y = 404 - 12 * abs(i - 4) / 4; cara += P(f"M{x-6} {y:.0f} L{x+6} {y:.0f} L{x} {y-24:.0f}Z", "#e6dcc4", 'stroke-width="2"')
    cara += L_("M268 342 q-12 -8 -10 -22 M452 340 q12 -8 10 -22", K, 7)
    masc = f'<g transform="translate(20,10) rotate(9 360 290)">{cara}{gorro()}</g>'
    cord = L_("M270 270 C254 250 246 262 250 290", "#35384a", 7)
    a, rest = cuerpo.split('<g id="cabeza">', 1); b = rest.split('<g id="brazo_adelante">', 1)[1]
    return a + G("cabeza", atras) + G("pelo", masc + cord) + '<g id="brazo_adelante">' + b

# ================= NOEL 2 (el otro) =================
OSCURO = "#741827"; GRISP = "#bdb8ab"; BARRO = "#8a6a44"
def bota():
    o = P("M250 1000 L356 1000 L358 1160 C362 1184 350 1194 334 1194 L206 1194 C186 1192 190 1150 228 1140 L250 1130Z", "#181519")
    o += R_(194, 1176, 170, 22, "#050406", 8) + R_(242, 986, 122, 34, "#2c252b", 10) + L_("M262 1040 q30 12 80 0 M262 1128 q22 10 40 2", "#4a414c", 7)
    o += P("M198 1178 q10 -34 34 -22 q6 -24 28 -8 q24 -4 18 20 q26 -10 30 16 q22 -12 30 10 q14 -4 24 6 L204 1198Z", BARRO, 'stroke-width="4"')
    for x, y, r in ((272, 1096, 9), (326, 1140, 12), (296, 1066, 5), (338, 1080, 7), (246, 1150, 6), (316, 1024, 4)): o += f'<circle cx="{x}" cy="{y}" r="{r}" fill="{BARRO}" stroke="none"/>'
    return o
def pierna2(): return P("M236 800 L360 800 L354 1010 L254 1010Z", "#4e101b") + L_("M270 860 l30 30 M300 930 l-26 22", "#2c070e", 6)
def brazo2():
    o = P("M268 458 C186 482 150 592 158 706 L250 712 C248 628 262 566 302 530Z", OSCURO)
    o += E_(204, 754, 44, 46, "#17131a") + L_("M178 770 q10 18 28 16 M200 778 q10 14 26 8", "#3a3240", 6)
    return o + R_(146, 684, 112, 50, GRISP, 18) + L_("M164 700 l14 14 M224 694 l-8 18", "#8a857a", 6)

def barba2(sonrisa=0):
    o = ""
    b = P("M262 330 C236 372 262 396 246 438 C276 440 262 486 296 492 C290 528 330 530 332 566 C350 552 356 590 370 612 C380 580 402 574 398 544 C428 548 428 512 448 506 C440 470 478 466 462 436 C486 408 460 372 458 330 C430 366 400 344 360 352 C320 344 290 366 262 330Z", "#8f909b")
    b += L_("M286 392 q4 50 34 82 M318 388 q-4 70 30 130 M360 402 q10 70 4 160 M402 388 q8 66 -20 126 M436 390 q-2 44 -34 84 M270 424 q18 24 26 50 M448 428 q-12 30 -30 46", "#c9cad2", 6)
    b += L_("M300 420 q6 36 30 62 M380 420 q4 50 -6 100 M420 414 q-8 30 -24 50", "#5d5e6a", 5)
    b += P("M360 344 C330 324 292 340 274 384 C304 372 318 392 360 360 C402 392 416 372 446 384 C428 340 390 324 360 344Z", "#a4a5af")
    w = 26 + 44 * sonrisa; y = 392
    b += P(f"M{360-w:.0f} {y-18*sonrisa:.0f} Q360 {y+12+30*sonrisa:.0f} {360+w:.0f} {y-18*sonrisa:.0f} Q360 {y+2+4*sonrisa:.0f} {360-w:.0f} {y-18*sonrisa:.0f}Z", "#1d040a", 'stroke-width="5"')
    if sonrisa > .3:
        for i in range(-3, 4): x = 360 + i * w / 4.2; yy = y - 8 * sonrisa - 4 * abs(i) * sonrisa; b += P(f"M{x-5:.0f} {yy:.0f} L{x+5:.0f} {yy:.0f} L{x:.0f} {yy+17*sonrisa:.0f}Z", "#e8e0c8", 'stroke-width="2"')
    return o + b

def noel2(sonrisa=0.0, abre=False, parte=None):
    o = G("brazo_atras", MIR(brazo2())) + G("piernas", f"<g>{pierna2()}</g><g>{MIR(pierna2())}</g>") + G("pies", f"<g>{bota()}</g><g>{MIR(bota())}</g>")
    t = P("M246 448 C300 416 420 416 474 448 C536 540 552 700 500 832 L220 832 C168 700 184 540 246 448Z", OSCURO)
    t += R_(334, 446, 52, 380, GRISP, 6) + P("M214 800 l30 16 l24 -16 l30 18 l28 -14 l30 18 l34 -18 l30 16 l28 -16 l30 14 l28 -18 l2 46 L220 842Z", GRISP)
    t += R_(196, 662, 328, 60, "#120c10", 6) + R_(322, 652, 76, 80, "#8d7a3e", 6) + R_(342, 674, 36, 36, "#120c10", 2)
    t += R_(234, 556, 62, 56, "#57111c", 4, 'transform="rotate(-10 265 584)"') + L_("M230 566 l16 -4 M232 596 l16 -4 M288 556 l14 -4 M292 590 l14 -2", "#c9b9a0", 5)
    t += E_(440, 760, 34, 22, "#3b0b13", 'stroke="none"') + E_(282, 748, 20, 30, "#3b0b13", 'stroke="none"') + E_(450, 578, 16, 26, "#3b0b13", 'stroke="none"')
    t += L_("M338 500 l36 6 M340 620 l40 -4", "#77705f", 6)
    o += G("torso", t) + G("cuello", P("M318 396 L402 396 L410 452 L310 452Z", "#c59a82")) + G("cabeza", cabeza("#d9b196")) + G("nariz_boca", nariz("#b97c6c"))
    if abre == "poco":
        oj = "".join(E_(x, 287, 27, 24, "#d8dcd0", 'stroke-width="6"') + f'<circle cx="{x}" cy="289" r="6" fill="{K}" stroke="none"/>' for x in (312, 408))
        som = P("M254 232 L466 232 L466 268 Q360 286 254 268Z", "#16060e", 'stroke="none" opacity=".55"')
    elif abre:
        oj = "".join(E_(x, 290, 29, 30, "#eef0ea", 'stroke-width="7"') + f'<circle cx="{x}" cy="291" r="6" fill="{K}" stroke="none"/>' + L_(f"M{x-24} 322 q24 12 48 0", "#8a5a50", 5) for x in (312, 408))
        som = P("M254 234 L466 234 L466 262 Q360 276 254 262Z", "#1a0a12", 'stroke="none" opacity=".55"')
    else:
        oj = "".join(E_(x, 286, 27, 17, "#17090f", 'stroke-width="5"') + f'<circle cx="{x+2}" cy="288" r="5" fill="#e8ecdf" stroke="none"/>' for x in (312, 408))
        som = P("M254 232 L466 232 C470 268 466 296 456 312 Q408 292 360 304 Q312 292 264 312 C254 296 250 268 254 232Z", "#16060e", 'stroke="none" opacity=".55"')
    pelos = P("M254 246 C232 300 236 350 254 396 C262 360 274 350 276 330 C268 300 272 270 282 248Z", "#8f909b") + MIR(P("M254 246 C232 300 236 350 254 396 C262 360 274 350 276 330 C268 300 272 270 282 248Z", "#8f909b"))
    cejas = L_("M284 252 L340 268 M436 252 L380 268", "#77787f", 13)
    o += G("ojos", oj) + G("pelo", som + pelos + cejas + barba2(sonrisa) + gorro(OSCURO, GRISP, 22 if abre is not True else 0, -3))
    o += G("brazo_adelante", brazo2())
    if parte:   # cuerpo sin cabeza / cabeza sola (para que la cabeza baje con el tiron)
        i_, j_ = o.index('<g id="cabeza">'), o.index('<g id="brazo_adelante">')
        return o[i_:j_] if parte == "cabeza" else o[:i_] + o[j_:]
    return o

# ================= PULGA (nena en pijama) =================
PJ = "#69c2b0"; PELO = "#6b3822"
def manga_n():
    return P("M286 500 C248 532 232 606 234 690 L282 692 C282 630 290 580 310 550Z", PJ) + E_(258, 716, 26, 30, SKIN) + R_(230, 672, 56, 26, "#f7f5ef", 12)
def pierna_n(): return P("M282 780 L358 780 L352 1062 L292 1062Z", PJ) + "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="#f7f5ef" stroke="none"/>' for x, y in ((310, 830), (334, 900), (312, 968), (336, 1020)))
def pantufla():
    return P("M288 1052 L354 1052 C362 1076 362 1096 352 1106 L262 1106 C248 1084 262 1062 290 1064Z", "#ef6f86") + E_(276, 1062, 9, 18, "#ef6f86", 'transform="rotate(-30 276 1062)" stroke-width="5"') + E_(296, 1056, 9, 18, "#ef6f86", 'stroke-width="5"') + f'<circle cx="278" cy="1084" r="5" fill="{K}" stroke="none"/><circle cx="300" cy="1082" r="5" fill="{K}" stroke="none"/>'
def torso_n(dorso=False):
    o = P("M290 480 C320 456 400 456 430 480 C456 580 456 700 448 820 L272 820 C264 700 264 580 290 480Z", PJ)
    for x, y in ((306, 540), (402, 570), (330, 640), (418, 690), (298, 718), (370, 770), (310, 790), (392, 500), (354, 586)): o += f'<circle cx="{x}" cy="{y}" r="9" fill="#f7f5ef" stroke="none"/>'
    if not dorso: o += P("M300 472 L360 520 L342 468Z", "#f7f5ef", 'stroke-width="6"') + P("M420 472 L360 520 L378 468Z", "#f7f5ef", 'stroke-width="6"') + "".join(f'<circle cx="360" cy="{y}" r="8" fill="#e5465f" stroke-width="4"/>' for y in (560, 620, 680, 740))
    return o
def colita(): return P("M258 262 C190 270 176 350 200 420 C214 398 224 400 232 420 C240 398 262 396 262 372 C276 340 278 300 270 276Z", PELO) + R_(236, 248, 40, 30, "#e5283f", 12, 'transform="rotate(-24 256 263)"')
def cara_n(ojo=(0, 0), r=14, boca="", gran=1.0, cejas="M290 236 Q312 228 334 238 M386 238 Q408 228 430 236"):
    o = "".join(E_(x, 286, 30 * gran, 36 * gran, "#fff", 'stroke-width="6"') + f'<circle cx="{x+ojo[0]}" cy="{290+ojo[1]}" r="{r}" fill="{K}" stroke="none"/><circle cx="{x+ojo[0]+5}" cy="{284+ojo[1]}" r="{r*.36:.1f}" fill="#fff" stroke="none"/>' for x in (312, 408))
    o += L_(cejas, PELO, 9) + L_("M360 318 q-10 18 4 20", "#b97a5c", 6) + E_(284, 342, 20, 12, "#f08a80", 'stroke="none" opacity=".6"') + E_(436, 342, 20, 12, "#f08a80", 'stroke="none" opacity=".6"')
    return o + (boca or L_("M334 366 Q360 382 386 366", K, 7))
FLEQUILLO = "M246 290 C224 130 300 108 362 108 C430 108 496 134 474 290 C462 240 446 226 438 214 C420 240 396 236 388 210 C368 244 330 240 320 214 C300 246 276 240 272 228 C262 244 252 262 246 290Z"
def nena(cara=None, brazo_del=True, extra=""):
    o = G("brazo_atras", MIR(manga_n())) + G("piernas", f"<g>{pierna_n()}</g><g>{MIR(pierna_n())}</g>") + G("pies", f"<g>{pantufla()}</g><g>{MIR(pantufla())}</g>")
    o += G("torso", torso_n()) + G("cuello", P("M334 412 L386 412 L390 478 L330 478Z", SKIN))
    o += G("cabeza", colita() + MIR(colita()) + E_(360, 282, 112, 144, SKIN)) + G("ojos", cara or cara_n()) + G("pelo", P(FLEQUILLO, PELO) + L_("M300 140 C330 126 380 124 414 138", "#935436", 8) + extra)
    return o + G("brazo_adelante", manga_n() if brazo_del else "")
def nena_dorso():
    o = G("brazo_atras", MIR(manga_n())) + G("piernas", f"<g>{pierna_n()}</g><g>{MIR(pierna_n())}</g>") + G("pies", f"<g>{pantufla()}</g><g>{MIR(pantufla())}</g>")
    o += G("torso", torso_n(True)) + G("cuello", P("M334 412 L386 412 L390 478 L330 478Z", SKIN))
    pelo = E_(360, 278, 118, 150, PELO) + L_("M360 134 C352 220 368 320 360 424", "#3f1f10", 8) + L_("M300 170 C270 220 268 290 276 350 M420 170 C450 220 452 290 444 350 M320 200 C306 260 310 330 322 380 M400 200 C414 260 410 330 398 380", "#935436", 7)
    return o + G("cabeza", colita() + MIR(colita())) + G("ojos", "") + G("nariz_boca", "") + G("pelo", pelo) + G("brazo_adelante", manga_n())

# ================= props =================
def svg_en(w, h, body, sw=8): return wrap(body, f"0 0 {w} {h}", sw)

def huella():
    b = P("M52 8 C92 6 104 50 96 92 C90 124 86 138 88 152 L28 152 C30 136 18 118 12 90 C2 48 16 10 52 8Z", "#120c0c", 'stroke="none"')
    b += R_(26, 164, 66, 52, "#120c0c", 20, 'stroke="none"') + L_("M26 50 h58 M22 76 h66 M26 102 h58", "#4a342a", 8)
    for x, y, r in ((106, 120, 7), (6, 140, 5), (100, 186, 5), (14, 30, 4)): b += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#120c0c" stroke="none"/>'
    b = P("M52 8 C92 6 104 50 96 92 C90 124 86 138 88 152 L28 152 C30 136 18 118 12 90 C2 48 16 10 52 8Z", "none", 'stroke="#ffe9c4" stroke-width="16"') + R_(26, 164, 66, 52, "none", 20, 'stroke="#ffe9c4" stroke-width="16"') + b
    png("L_HUELLA", svg_en(132, 240, f'<g transform="translate(8,8)">{b}</g>'), 264)

def regalo_grande():
    b = R_(40, 120, 720, 520, "#c0283a", 16) + R_(14, 90, 772, 110, "#e5364a", 14) + R_(350, 90, 100, 550, "#f1c453")
    for x, y in ((130, 280), (260, 420), (150, 540), (560, 300), (660, 470), (540, 560), (250, 250), (690, 240)): b += f'<path d="M{x} {y-22} l7 15 16 2 -12 11 4 16 -15 -8 -15 8 4 -16 -12 -11 16 -2z" fill="#ffd9a0" stroke="none"/>'
    b += P("M400 92 C340 0 220 16 250 70 C270 108 360 96 400 92 C440 96 530 108 550 70 C580 16 460 0 400 92Z", "#f1c453") + E_(400, 92, 34, 26, "#f1c453")
    for x in (170, 630): b += E_(x, 100, 46, 30, SKIN) + L_(f"M{x-20} 108 v18 M{x} 112 v18 M{x+20} 108 v18", K, 6)   # deditos agarrados
    png("L_REGALOG", svg_en(800, 1100, R_(60, 600, 680, 480, "#a81f33", 16) + R_(350, 600, 90, 480, "#f1c453") + b), 1200)

def mesita_tel():
    b = R_(150, 420, 40, 330, "#6a3d22", 10) + R_(610, 420, 40, 330, "#6a3d22", 10) + R_(90, 370, 620, 70, "#8a5a34", 18) + R_(130, 436, 540, 60, "#7a4a2a", 8)
    b += E_(400, 376, 230, 24, "#000", 'stroke="none" opacity=".25"')
    b += f'<g transform="translate(400 200) rotate(-7)">' + R_(-122, -200, 244, 400, "#20222e", 34) + R_(-102, -176, 204, 340, "#d8f4ff", 10)
    b += '<text x="0" y="-86" font-family="Inter" font-weight="900" font-size="56" text-anchor="middle" fill="#10131f" stroke="none">PAPÁ</text>'
    b += f'<circle cx="0" cy="6" r="60" fill="#2f6fb0"/>' + E_(0, -4, 24, 27, SKIN, 'stroke-width="5"') + P("M-40 52 Q0 8 40 52Z", "#e0a526", 'stroke-width="5"')
    b += '<circle cx="-50" cy="116" r="32" fill="#e5283f" stroke-width="5"/><circle cx="50" cy="116" r="32" fill="#39b36b" stroke-width="5"/></g>'
    for d in ("M236 110 q-56 90 0 180", "M192 80 q-86 120 0 240", "M564 90 q56 90 0 180", "M608 60 q86 120 0 240"): b += L_(d, "#bfefff", 14)
    png("L_MESITA", svg_en(800, 760, b), 1200)
    apagado = b[:b.index('<g transform="translate(400 200)')] + f'<g transform="translate(400 200) rotate(-7)">' + R_(-122, -200, 244, 400, "#20222e", 34) + R_(-102, -176, 204, 340, "#0d1020", 10) + "</g>"
    png("L_MESITA0", svg_en(800, 760, apagado), 1200)

def pantalla():
    foto = wrap(noel1(False).split('<g id="cuello">')[1].split('<g id="brazo_adelante">')[0].join(['<g id="cuello">', '']), "200 130 320 320")
    foto = wrap(P("M230 470 C270 420 450 420 490 470 L490 520 L230 520Z", "#2f8f57") + P("M326 396 L394 396 L398 452 L322 452Z", SKIN) + cabeza() + ojos() + nariz() + pelo_papa() + boca_papa() + P("M250 252 C236 120 484 120 470 252 C440 184 392 196 360 186 C316 180 270 196 250 252Z", CASTANO), "200 130 320 320")
    uri = "data:image/png;base64," + base64.b64encode(cairosvg.svg2png(bytestring=foto.encode(), output_width=500)).decode()
    T = 'font-family="Inter" font-weight="900" text-anchor="middle" stroke="none"'
    b = R_(20, 20, 760, 1180, "#14151f", 90) + R_(56, 62, 688, 1096, "#e6f6ff", 56) + R_(300, 34, 200, 20, "#05060a", 10, 'stroke="none"')
    b += f'<text x="400" y="220" font-size="150" {T} fill="#10131f">PAPÁ</text><text x="400" y="292" font-size="56" {T} fill="#12703f">llamando…</text>'
    for r_, o_ in ((265, .18), (240, .3)): b += f'<circle cx="400" cy="590" r="{r_}" fill="#7fc8ff" stroke="none" opacity="{o_}"/>'
    b += f'<clipPath id="c"><circle cx="400" cy="590" r="218"/></clipPath><rect x="180" y="370" width="440" height="440" fill="#f0c468" clip-path="url(#c)" stroke="none"/><image x="180" y="372" width="440" height="440" href="{uri}" xlink:href="{uri}" clip-path="url(#c)"/><circle cx="400" cy="590" r="218" fill="none" stroke="#2f6fb0" stroke-width="14"/>'
    for x, c, rot in ((230, "#e5283f", 135), (570, "#2fbf6a", 0)):
        b += f'<circle cx="{x}" cy="970" r="96" fill="{c}"/><path transform="translate({x} 970) rotate({rot})" d="M-44 -26 q14 -18 30 -2 l12 20 l-14 14 q12 24 34 34 l14 -14 l22 14 q10 14 -8 30 q-16 12 -40 2 q-46 -22 -62 -68 q-4 -18 12 -30z" fill="#fff" stroke="none"/>'
    s = svg_en(800, 1220, b).replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"')
    png("L_CELPANT", s, 1200)

def luces():
    def rad(name, col, a):
        png(name, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><radialGradient id="g"><stop offset="0" stop-color="{col}" stop-opacity="{a}"/><stop offset=".45" stop-color="{col}" stop-opacity="{a*.55}"/><stop offset="1" stop-color="{col}" stop-opacity="0"/></radialGradient><rect width="400" height="400" fill="url(#g)"/></svg>', 800)
    rad("L_DESTELLO", "#ffd9a0", .6); rad("L_HALO", "#a8dcff", .85)

def globo():
    b = P("M70 30 H830 Q880 30 880 90 V260 Q880 320 830 320 H620 L690 420 L510 320 H70 Q20 320 20 260 V90 Q20 30 70 30Z", "#fffdf4", 'stroke-width="14"')
    # "Pulga" en letra manuscrita (trazos a mano)
    letras = ("M150 270 C160 200 170 130 180 90 M178 96 C240 62 300 96 270 146 C250 180 200 186 166 176",
              "M330 160 C326 190 312 240 336 250 C366 258 384 210 394 164 C388 200 376 246 404 248",
              "M434 236 C486 196 524 106 500 90 C472 76 452 180 456 222 C460 256 488 256 512 232",
              "M626 176 C604 146 552 176 554 216 C556 262 614 244 626 180 C626 220 606 300 570 304 C540 306 540 276 572 264 C600 254 640 252 662 232",
              "M760 180 C736 148 686 182 688 220 C690 266 748 246 758 180 C752 220 746 250 778 246")
    b += "".join(L_(d, "#7a1530", 19) for d in letras)
    png("L_GLOBO121", svg_en(900, 440, b), 900)

def carteles():
    T = 'font-family="Inter" font-weight="900" text-anchor="middle" stroke="none"'
    def c(name, a, b_, fs=92):
        png(name, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 230"><rect x="10" y="10" width="980" height="210" rx="40" fill="{K}" stroke="#ffd62e" stroke-width="10"/><text x="500" y="82" font-size="58" {T} fill="#ffd62e">{a}</text><text x="500" y="176" font-size="{fs}" {T} fill="#fff">{b_}</text></svg>', 1000)
    c("L_PN1", "PISTA 1", "LOS PIES"); c("L_PN2", "PISTA 2", "¿CÓMO ME DICE?", 82); c("L_PN3", "PISTA 3", "LA BARBA")
    png("L_UNOODOS", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300"><rect x="10" y="10" width="980" height="280" rx="50" fill="{K}" stroke="#ffd62e" stroke-width="12"/><text x="240" y="212" font-size="180" {T} fill="#fff">¿1</text><text x="500" y="212" font-size="180" {T} fill="#ffd62e">O</text><text x="770" y="212" font-size="180" {T} fill="#fff">2?</text></svg>', 1000)
    reloj = lambda x, mm: f'<circle cx="{x}" cy="115" r="78" fill="#fbf4e2" stroke="#ffd62e" stroke-width="12"/><path d="M{x} 115 V55 M{x} 115 L{x+44*math.sin(mm*math.pi/30):.0f} {115-44*math.cos(mm*math.pi/30):.0f}" stroke="{K}" stroke-width="11" stroke-linecap="round"/>'
    png("L_DIEZ", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 230"><rect x="10" y="10" width="980" height="210" rx="40" fill="{K}" stroke="#ffd62e" stroke-width="10"/>{reloj(125, 0)}<text x="580" y="103" font-size="84" {T} fill="#fff">10 MINUTOS</text><text x="580" y="184" font-size="56" {T} fill="#ffd62e">12:00 → 12:10</text></svg>', 1000)

def mano_nena():   # brazo de Pulga que sube a tirar de la barba (mano cerrada arriba)
    b = P("M150 1400 C128 900 128 400 150 190 L252 190 C262 400 262 900 280 1400Z", PJ) + R_(138, 184, 128, 56, "#f7f5ef", 24)
    b += P("M152 196 C120 150 124 90 162 66 C186 40 250 46 268 82 C292 120 280 170 250 196Z", SKIN) + L_("M160 92 q30 -18 46 6 M208 78 q30 -10 44 20 M168 132 q36 -16 90 -4", K, 7)
    for x, y in ((180, 320), (228, 410), (170, 480)): b += f'<circle cx="{x}" cy="{y}" r="12" fill="#f7f5ef" stroke="none"/>'
    png("L_MANITO", svg_en(400, 1400, b), 600)

def gota():
    png("L_GOTA", svg_en(100, 140, P("M50 8 C66 50 90 70 90 96 C90 122 72 134 50 134 C28 134 10 122 10 96 C10 70 34 50 50 8Z", "#8fd8ff") + L_("M28 98 q4 18 20 20", "#fff", 8), 7), 200)

def abrazo():   # Pulga abrazada a su papa (cuerpo cortado por abajo del cuadro)
    d = P("M190 470 C260 424 470 424 540 470 C620 580 640 800 620 1200 L110 1200 C90 800 110 580 190 470Z", ROJO) + R_(342, 460, 46, 740, PELUCHE, 8)
    d += P("M326 396 L394 396 L398 462 L322 462Z", SKIN) + f'<g transform="rotate(10 360 400)">{cabeza()}'
    d += "".join(L_(f"M{x-24} 290 Q{x} 268 {x+24} 290", K, 9) for x in (312, 408)) + nariz() + pelo_papa() + boca_papa() + gorro() + "</g>"
    # Pulga, de perfil apoyada en su pecho, ojos cerrados
    g = P("M300 760 C380 700 520 710 556 790 C596 900 600 1050 592 1200 L290 1200 C270 1030 270 850 300 760Z", PJ)
    for x, y in ((340, 830), (470, 880), (380, 980), (520, 1040), (330, 1100), (450, 1140)): g += f'<circle cx="{x}" cy="{y}" r="13" fill="#f7f5ef" stroke="none"/>'
    cab = E_(360, 282, 112, 140, SKIN) + L_("M290 292 Q312 312 336 294 M386 294 Q408 312 432 292", K, 9) + L_("M360 318 q-10 18 4 20", "#b97a5c", 6) + L_("M330 362 Q360 392 392 362", K, 8) + E_(286, 344, 22, 13, "#f08a80", 'stroke="none" opacity=".7"') + E_(436, 344, 22, 13, "#f08a80", 'stroke="none" opacity=".7"')
    g += f'<g transform="translate(96,330) rotate(-18 360 300)">{colita()}{MIR(colita())}{cab}{P(FLEQUILLO, PELO)}</g>'
    br = P("M176 500 C96 640 100 850 220 940 C300 1000 440 1000 540 940 L516 858 C420 900 320 900 262 860 C200 800 210 660 270 560Z", ROJO)
    br += f'<g transform="rotate(-24 540 920)">' + R_(500, 862, 62, 110, PELUCHE, 26) + E_(596, 916, 52, 44, SKIN) + L_("M606 892 h36 M612 916 h38 M606 938 h34", K, 7) + "</g>"
    br2 = P("M556 502 C636 620 660 780 604 880 C560 950 470 990 380 1000 L372 916 C450 902 512 870 538 830 C570 770 556 660 486 570Z", ROJO)
    br2 += R_(356, 904, 62, 108, PELUCHE, 26) + E_(330, 960, 46, 46, SKIN) + L_("M292 940 h34 M288 962 h38 M294 984 h32", K, 7)
    png("L_ABRAZO", wrap(d + g + br2 + br, "60 40 610 1160"), 1100)

def nena_tel():   # Pulga con el telefono en la oreja, ojos enormes, y la mano de "papa" todavia en su hombro
    cara = cara_n(r=9, gran=1.22, boca=E_(360, 380, 20, 24, "#5a1420", 'stroke-width="6"'), cejas="M286 222 Q312 206 338 224 M382 224 Q408 206 434 222")
    b = torso_n() + P("M334 412 L386 412 L390 478 L330 478Z", SKIN) + colita() + MIR(colita()) + E_(360, 282, 112, 144, SKIN) + cara + P(FLEQUILLO, PELO)
    b += P("M436 520 C490 600 540 590 556 500 C560 440 540 380 500 350 L462 372 C490 420 500 480 488 520 C476 530 456 500 440 470Z", PJ)
    b += f'<g transform="rotate(-12 480 310)">' + R_(452, 236, 60, 150, "#20222e", 18) + L_("M466 252 h30", "#8fe3ff", 7) + "</g>"
    b += E_(492, 352, 34, 40, SKIN) + L_("M466 334 h30 M462 354 h34 M468 374 h28", K, 6)
    patas = P("M276 800 L356 800 L352 1310 L284 1310Z", PJ) + P("M364 800 L444 800 L436 1310 L368 1310Z", PJ)
    atras = P("M250 1310 L262 470 C320 424 448 428 492 480 C530 640 520 900 500 1310Z", ROJO) + R_(358, 450, 42, 860, PELUCHE, 8) + R_(250, 700, 262, 56, "#2b1a22", 8)
    atras += P("M326 396 L394 396 L398 462 L322 462Z", SKIN) + cabeza() + ojos(8, 4) + nariz() + pelo_papa() + boca_papa() + gorro()
    atras = f'<g transform="translate(-205,-120)">{atras}</g>'
    # brazo: sale de su hombro y apoya la mano sobre el hombro de ella
    br = P("M118 352 C190 340 250 400 300 470 L262 540 C220 488 170 448 100 456Z", ROJO) + R_(250, 466, 48, 88, PELUCHE, 22, 'transform="rotate(-38 274 510)"')
    br += P("M286 478 C318 462 354 478 358 502 C374 506 374 530 356 532 C364 550 348 566 330 556 C328 574 304 576 294 562 C278 562 268 544 272 524Z", SKIN) + L_("M320 510 l36 6 M314 532 l40 8 M306 550 l24 8", K, 6)
    png("L_NENATEL", wrap(atras + patas + b + br, "-80 -80 720 1390"), 1100)

def busto(name, body, vb, out): png(name, wrap(body, vb), out)

def personajes():
    rig_svg("L_NOEL1", noel1()); rig_svg("L_PAPA", noel1(False)); rig_svg("L_NOEL2", noel2())
    rig_svg("L_PJ", nena()); rig_svg("L_PJESP", nena_dorso())
    busto("L_PIES1", noel1(), "160 640 400 620", 1500)
    busto("L_PIES2", noel2(), "150 600 420 640", 1500)
    cabeza1 = "130 40 460 1160"
    busto("L_B1", noel1(ojo=(13, 2)), cabeza1, 1100)
    busto("L_B1D", noel1(), cabeza1, 1400)
    for n, a in (("L_B2", dict()), ("L_B2S1", dict(sonrisa=.5)), ("L_B2S2", dict(sonrisa=1.0)), ("L_B2O", dict(abre=True)), ("L_B2C", dict(parte="cuerpo")), ("L_B2H", dict(parte="cabeza")), ("L_B2HP", dict(parte="cabeza", abre="poco"))):
        busto(n, noel2(**a), cabeza1, 1300)
    png("L_BARBA1", wrap(barba1(), "216 244 288 320"), 800)
    busto("L_PAPAB", noel1(False), cabeza1, 1100)
    busto("L_CUERPO", noel1(False), "150 50 420 1160", 1100)
    busto("L_CUERPOM", noel1_malo(), "150 50 420 1160", 1100)
    vb = "120 60 480 1140"
    busto("L_NC", nena(cara_n()), vb, 1000)
    asus = lambda dx: cara_n((dx, 2), 11, E_(360, 378, 18, 14, "#5a1420", 'stroke-width="6"'), 1.08, "M290 226 Q312 222 336 238 M384 238 Q408 222 430 226")
    busto("L_NE", nena(cara_n((13, 2), 13, L_("M344 368 q16 8 32 -2", K, 7))), vb, 1000)
    busto("L_NL", nena(asus(-14)), vb, 1000); busto("L_NR", nena(asus(14)), vb, 1000)
    busto("L_NASK", nena(cara_n((0, -4), 14, E_(360, 374, 22, 16, "#5a1420", 'stroke-width="6"'), 1.0, "M290 226 Q312 214 334 228 M386 238 Q408 232 430 238")), vb, 1000)
    busto("L_NS", nena(cara_n((0, 0), 9, E_(360, 382, 22, 28, "#5a1420", 'stroke-width="6"'), 1.2, "M286 220 Q312 204 338 222 M382 222 Q408 204 434 220")), vb, 1000)

def fondos():
    for name, osc in (("L_LIVING", False), ("L_LIVINGO", True)):
        data = cairosvg.svg2png(bytestring=E.living_svg(osc).encode(), output_width=2640)
        p = os.path.join(CAT, name + ".png"); open(p, "wb").write(data)
        Image.open(p).convert("RGBA").filter(ImageFilter.GaussianBlur(7)).save(os.path.join(CAT, name + "B.png"))

def props():
    fondos(); personajes(); huella(); regalo_grande(); mesita_tel(); pantalla(); globo(); carteles(); mano_nena(); gota(); abrazo(); nena_tel(); luces()

# ================= tomas =================
ALTO = {"L_NOEL1": .265, "L_PAPA": .265, "L_NOEL2": .29, "L_PJ": .165, "L_PJESP": .165}
PIE = .626

class Cam:
    """camara virtual: K = zoom, c = centro inicial, c1 = final (paneo entre t[0] y t[1]), en coordenadas de pantalla a K=1"""
    def __init__(s, K=1.0, c=(.5, .47), c1=None, t=(0, 1.0)): s.K, s.c, s.c1, s.t = K, c, c1 or c, t
    def xy(s, p, c): return [round(.5 + (p[0] - c[0]) * s.K, 4), round(.47 + (p[1] - c[1]) * s.K, 4)]
    def P(s, p):
        d = dict(p0=s.xy(p, s.c))
        if s.c1 != s.c: d.update(p1=s.xy(p, s.c1), t=list(s.t), ease="io")
        return d
    def bg(s, osc=False, blur=False):
        d = dict(world=1, s0=s.K, luz=0, **s.P((.5, .5)))
        return [dict(src="L_LIVING" + ("O" if osc else "") + ("B" if blur else ""), ord=-10, **d), dict(src="L_LIVING", ord=-9, fxw="osc" if osc else "on", **d)]
    def rig(s, q, x, pie=PIE, h=None, anim="idle", ord=0, **kw):
        d = dict(rig=q, pie=1, fixs=1, anim=anim, ord=ord, s0=round((h or ALTO[q]) * s.K, 4), toff=dict(L_NOEL1=.2, L_PAPA=.2, L_NOEL2=1.3).get(q, 0), **s.P((x, pie)))
        if q in ("L_NOEL2", "L_PJESP"): d["noblink"] = True
        d.update(kw); return d
    def src(s, name, x, y, h, ord=1, **kw):
        d = dict(src=name, ord=ord, s0=round(h * s.K, 4), luz=0, **s.P((x, y))); d.update(kw); return d
    def num(s, n, x, y, **kw): return s.src(f"L_N{n}", x, y, .046 * min(s.K, 1.25) / s.K, ord=5, hud=1, **kw)

def hud(name, y, h, x=.5, **kw):   # carteles fijos en pantalla
    d = dict(src=name, p0=[x, y], s0=h, luz=0, hud=1, ord=8); d.update(kw); return d
def pop(name, x, y, h, t, **kw):   # aparece con rebote en el segundo t
    return hud(name, y, h * 1.6, x, s1=h, t=[t, t + .25], ease="out", a0=0, a1=1, **kw)
def toma(layers, z=(1.0, 1.05), f=(.5, .47), hand=.1):
    return dict(esc="living_nav", z=list(z), f=[list(f), list(f)], hand=hand, layers=layers)
def osc(t): t["esc"] = "living_nav_osc"; return t

def trio(C, nums=True, n1="L_NOEL1", a1="idle", a2="idle", nena_=True, m1=None, m2=None):
    L = C.bg() + [C.rig(n1, .245, anim=a1, **({"mouth": m1} if m1 else {})), C.rig("L_NOEL2", .755, anim=a2, **({"mouth": m2} if m2 else {}))]
    if nena_: L.append(C.rig("L_PJESP", .5, pie=.652, ord=2))
    if nums: L += [C.num(1, .245, .325), C.num(2, .755, .305)]
    return L

def frente(mueve=True):
    """los dos Noel cerca (gancho y final): cabezas debajo del gancho, pies .73, numeros junto a las cabezas"""
    C = Cam(1.45); K_ = C.K; pie = .47 + (.712 - .47) / K_
    L = C.bg() + [C.rig("L_NOEL1", .5 - .345 / K_, pie=pie, h=.34 / K_, anim="tiltR" if mueve else "idle", toff=0), C.rig("L_NOEL2", .5 + .345 / K_, pie=pie, h=.37 / K_, anim="tiltL" if mueve else "idle", toff=0),
                  C.rig("L_PJESP", .5, pie=.47 + (.73 - .47) / K_, h=.26 / K_, ord=2)]
    L += [hud("L_N1", .435, .046, .285), hud("L_N2", .41, .046, .715)]
    return L

def cerca(C, name, x, y, h, **kw): return C.src(name, x, y, h, world=1, luz=1, **kw)

VB = dict(cab=(130, 40, 460, 1160), pj=(120, 60, 480, 1140), p1=(160, 640, 400, 620), p2=(150, 600, 420, 640), tel=(-80, -80, 720, 1390), abr=(60, 40, 610, 1160))
def ancla(name, vb, pt, at, sc, ord=1, **kw):
    """recorte nitido: el punto pt del dibujo cae en la pantalla en `at`; sc = fraccion de alto por unidad del dibujo"""
    x0, y0, w, h = VB[vb]
    p0 = [round(at[0] - (pt[0] - x0 - w / 2) * sc * 1920 / 1080, 4), round(at[1] - (pt[1] - y0 - h / 2) * sc, 4)]
    d = dict(src=name, world=1, luz=0, ord=ord, s0=round(h * sc, 4), p0=p0); d.update(kw); return d
def cara(name, at=(.5, .42), sc=.0008, **kw): return ancla(name, "cab", (360, 290), at, sc, **kw)
def pj(name, at=(.5, .42), sc=.00084, **kw): return ancla(name, "pj", (360, 285), at, sc, **kw)

def tomas():
    D, sc, cu = {}, [], []
    def linea(*ts):
        i = len(sc); ids = []
        for j, (w, t) in enumerate(ts): k = f"img_121_a{i}{'abcdef'[j]}"; D[k] = t; ids.append(k)
        sc.append("+".join(ids)); cu.append([w for w, _ in ts])
    X1, X2 = .245, .755
    n = Cam()
    destello = dict(src="L_DESTELLO", world=1, luz=0, ord=4, s0=.75, p0=[.5, .36], vis=[.6, 1.6], a0=1, a1=0, t=[.8, 1.6])
    hook = toma(frente() + [destello], z=(1.03, 1.0))
    # 0 -- ¿cual es mi papa?
    p = Cam(1.8, (.3, .47), (.7, .47), (.2, .85))
    linea((0, hook), (11, toma(trio(p), z=(1.0, 1.03))))
    # 1 -- las doce / espiar / ahi estaban
    r = Cam(1.35, (.67, .36), (.64, .37), (0, 1.6))
    e = Cam(1.25, (.5, .47))
    peek = e.bg(blur=True) + [pj("L_NE", (.5, .50), .00062, p1=pj("L_NE", (.5, .445), .00062)["p0"], t=[.15, .8], ease="out"),
                              cerca(e, "L_REGALOG", .5, .713, .404, ord=2)]
    ahi = Cam(1.35, (.68, .47))
    juntos = [ahi.rig("L_NOEL1", .56, pie=.615, ord=1), ahi.rig("L_NOEL2", .835, pie=.60, ord=.5)]
    oscuro = [dict(l, dark=.9, a0=1, a1=0, t=[.05, .38], ord=l["ord"] + .1, nosh=1) for l in juntos]
    linea((0, toma(r.bg(), z=(1.0, 1.08), f=(.6, .4))), (4, toma(peek, z=(1.0, 1.1), f=(.5, .45))), (9, toma(ahi.bg() + juntos + oscuro, z=(1.0, 1.06))))
    # 2 -- veni, soy papa
    m = Cam(1.25, (.5, .48))
    dos = m.bg() + [m.rig("L_NOEL1", .332, anim="offerR", mouth="talk"), m.rig("L_NOEL2", .668, anim="offerL", mouth="talk"), m.rig("L_PJESP", .5, pie=.64, h=.17, ord=2)]
    c2 = Cam(2.0, (.5, .5))
    miedo = c2.bg(blur=True) + [pj("L_NL", vis=[0, .42]), pj("L_NR", vis=[.42, .82]), pj("L_NL", vis=[.82, 99])]
    linea((0, toma(dos, z=(1.0, 1.1))), (6, toma(miedo, z=(1.04, 1.12))))
    # 3 -- pista 1: los pies
    b = Cam(1.45, (.5, .43), (.5, .58), (.5, 1.35))
    pies = Cam(2.0, (.3, .6))
    zap = pies.bg(blur=True) + [ancla("L_PIES1", "p1", (360, 1150), (.5, .48), .0011)]
    linea((0, toma(trio(b, nums=True, nena_=False) + [hud("L_PN1", .15, .085)])),
          (4, toma(zap + [hud("L_PN1", .15, .07), hud("L_N1", .25, .05, .17), pop("L_TICK", .82, .29, .085, .79)], z=(1.0, 1.08), f=(.5, .45))))
    # 4 -- botas y huellas
    bo = Cam(2.0, (.7, .6))
    botas = bo.bg(blur=True) + [ancla("L_PIES2", "p2", (360, 1130), (.5, .45), .00108)]
    hu = Cam(1.3, (.515, .56))
    pasos = hu.bg() + [hu.rig("L_NOEL2", .735)]
    for i, (x, y) in enumerate(((.15, .592), (.27, .638), (.39, .598), (.51, .642), (.62, .604))):
        pasos.append(hu.src("L_HUELLA", x, y, .07, ord=-1, r0=-82 - (i % 2) * 16, a0=0, a1=1, t=[.05 + .19 * i, .12 + .19 * i]))
    linea((0, toma(botas + [hud("L_N2", .25, .05, .83)], z=(1.0, 1.08), f=(.5, .45))), (4, toma(pasos, z=(1.0, 1.08), f=(.5, .52))))
    # 5 -- pista 2
    q = Cam(1.9, (.5, .5))
    preg = q.bg(blur=True) + [pj("L_NASK", (.5, .43))]
    u = Cam(2.1, (.27, .42))
    callado = u.bg(blur=True) + [cara("L_B1"), dict(src="L_GOTA", p0=[.71, .34], p1=[.72, .40], t=[.2, .9], ease="io", s0=.055, ord=3, luz=0)]
    linea((0, toma(preg + [hud("L_PN2", .15, .085), pop("L_QM", .84, .30, .08, 1.38)], z=(1.0, 1.08), f=(.5, .45))),
          (6, toma(callado + [hud("L_N1", .2, .05, .16), pop("L_QM", .84, .25, .085, .55)], z=(1.0, 1.1), f=(.5, .42))))
    # 6 -- "Pulga"
    v = Cam(2.1, (.73, .42))
    def cab2(C, name, dy=0, **kw): return cara(name, (.5, .42 + dy), **kw)
    sonr = v.bg(blur=True) + [cab2(v, "L_B2", vis=[0, .65]), cab2(v, "L_B2S1", vis=[.65, .92]), cab2(v, "L_B2S2", vis=[.92, 99])]
    dice = v.bg(blur=True) + [cab2(v, "L_B2S1", dy=.04), hud("L_GLOBO121", .2, .155, .5, s1=.14, a0=0, a1=1, t=[0, .2], ease="out")]
    s6 = Cam(1.6, (.6, .5))
    sorp = s6.bg(blur=True) + [s6.rig("L_NOEL2", .755, pie=.64, h=.31, ord=0), pj("L_NS", (.3, .47), .00062, ord=2), pop("L_TICK", .84, .19, .085, .35), hud("L_N2", .19, .05, .6)]
    linea((0, toma(sonr + [hud("L_N2", .19, .05, .84)], z=(1.0, 1.12), f=(.5, .42))), (3, toma(dice, z=(1.0, 1.06), f=(.5, .4))), (6, toma(sorp, z=(1.0, 1.06), f=(.5, .45))))
    # 7 -- pista 3: la barba
    w = Cam(1.55, (.5, .46))
    ambos = w.bg() + [w.rig("L_NOEL1", .29, pie=.645), w.rig("L_NOEL2", .71, pie=.645), hud("L_PN3", .14, .085)]
    d1 = Cam(2.2, (.27, .42))
    det = d1.bg(blur=True) + [cara("L_B1D", (.5, .39), .00105)]
    linea((0, toma(ambos, z=(1.0, 1.07))), (4, toma(det + [hud("L_N1", .2, .05, .15)], z=(1.0, 1.14), f=(.5, .44))))
    # 8 -- la del 2 no sale
    Tm = dict(agarra=.65, tira=.85, frena=1.4, ojos=1.78)
    bx = lambda name, **kw: cara(name, **kw)
    yk = bx("L_B2H")["p0"]; baja = .05
    cab = lambda name, vis: bx(name, vis=vis, ord=1.5, p1=[yk[0], round(yk[1] + baja, 4)], t=[Tm["tira"], Tm["frena"]], ease="io")
    mano = dict(src="L_MANITO", ord=3, luz=0, s0=.75)
    tira = v.bg(blur=True) + [bx("L_B2C"), cab("L_B2H", [0, Tm["ojos"]]), cab("L_B2HP", [Tm["ojos"], 99]),
                              dict(mano, p0=[.43, 1.06], p1=[.40, .878], t=[0, Tm["agarra"]], ease="out", vis=[0, Tm["tira"]]),
                              dict(mano, p0=[.40, .878], p1=[.40, round(.878 + baja, 4)], t=[Tm["tira"], Tm["frena"]], ease="io", vis=[Tm["tira"], 99])]
    y8 = Cam(2.9, (.73, .415))
    fijo = y8.bg(blur=True) + [cara("L_B2O", (.5, .41), .00118)]
    linea((0, toma(tira + [hud("L_N2", .19, .05, .84)], z=(1.0, 1.06), f=(.5, .45))), (7, toma(fijo, z=(1.0, 1.16), f=(.5, .41), hand=0)))
    # 9 -- la del 1 sale
    S_ = 1.33
    sale = u.bg(blur=True) + [cara("L_PAPAB", vis=[S_, 99]), cara("L_B1", vis=[0, S_]),
                              dict(src="L_BARBA1", ord=2, luz=0, s0=.19, vis=[S_, 99], p0=[.5, .50], p1=[.80, .25], r0=0, r1=-38, t=[S_, S_ + .45], ease="out"),
                              dict(src="L_MANITO", ord=3, luz=0, s0=.70, p0=[.45, 1.10], p1=[.45, .91], t=[0, .65], ease="out", vis=[0, S_]),
                              dict(src="L_MANITO", ord=3, luz=0, s0=.70, p0=[.45, .91], p1=[.78, .65], t=[S_, S_ + .45], ease="out", vis=[S_, 99])]
    papa = u.bg(blur=True) + [cara("L_PAPAB")]
    ab = Cam(1.5, (.47, .46))
    abr = ab.bg(blur=True) + [ab.rig("L_NOEL2", .70, pie=.625, h=.31, anim="still", ord=0), ancla("L_ABRAZO", "abr", (360, 290), (.40, .35), .00062, ord=2)]
    linea((0, toma(sale + [hud("L_N1", .19, .05, .15)], z=(1.0, 1.05), f=(.5, .45))), (6, toma(papa + [pop("L_TICK", .84, .24, .085, .2)], z=(1.02, 1.12), f=(.5, .43))),
          (8, toma(abr, z=(1.0, 1.1), f=(.5, .43))))
    # 10 -- el telefono
    tl = Cam(1.25, (.5, .47))
    tel = tl.bg(osc=True) + [tl.src("L_MESITA0", .5, .535, .28, world=1, ord=1, vis=[0, 1.19]), tl.src("L_MESITA", .5, .535, .28, world=1, ord=1, vis=[1.19, 99], sway=[3.5, 7.0])]
    linea((0, osc(toma(tel, z=(1.0, 1.14), f=(.5, .46)))))
    # 11 -- la llamada
    pant = [dict(n.bg(osc=True, blur=True)[0], dark=.45), n.src("L_HALO", .5, .39, .62, world=1, ord=0), n.src("L_CELPANT", .5, .39, .37, world=1, ord=1, sway=[2.5, 8.0])]
    of = Cam(1.45, (.5, .46))
    oido = of.bg(osc=True, blur=True) + [ancla("L_NENATEL", "tel", (360, 285), (.62, .44), .00064, ord=2)]
    linea((0, osc(toma(pant, z=(1.0, 1.05), f=(.5, .42)))), (3, osc(toma(oido, z=(1.0, 1.12), f=(.52, .45)))))
    # 12 -- ¿y quien tiene sus zapatillas?
    H = 1.15
    def cy(uy, sy): return round(sy + H / 2 - (uy - 50) / 1160 * H, 4)   # y del centro para que la unidad uy del muñeco quede en sy
    def cuerpo(name, y0, y1, t, **kw): return dict(src=name, world=1, luz=0, dark=.12, ord=1, s0=H, p0=[.5, y0], p1=[.5, y1], t=t, ease="io", **kw)
    def fondo(y0, y1, t):
        out = []
        for l in Cam(1.7, (.5, .52)).bg(osc=True, blur=True): out.append(dict(l, p0=[l["p0"][0], y0], p1=[l["p0"][0], y1], t=t, ease="io"))
        return out
    sube = fondo(.30, .52, [.25, .92]) + [cuerpo("L_CUERPO", cy(1150, .46), cy(720, .46), [.25, .92])]
    rostro = fondo(.52, .66, [0, .5]) + [cuerpo("L_CUERPO", cy(720, .46), cy(300, .40), [0, .5], vis=[0, .8]),
                                         dict(src="L_CUERPOM", world=1, luz=0, dark=.08, ord=2, s0=H, p0=[.5, cy(300, .40)], a0=0, a1=1, t=[.6, .8])]
    linea((0, osc(toma(sube, z=(1.0, 1.03)))), (3, osc(toma(rostro, z=(1.0, 1.1), f=(.5, .41), hand=.05))))
    # 13 -- comentame 1 o 2
    elegir = frente(False) + [pop("L_DIEZ", .5, .2, .07, 1.24)]
    cartel = frente(False) + [pop("L_UNOODOS", .5, .215, .085, .75)]
    linea((0, toma(elegir, z=(1.06, 1.0))), (6, toma(cartel, z=(1.0, 1.06))), (14, json.loads(json.dumps(hook))))
    return D, sc, cu

def cues():
    Q = ((0, 0, "sub", .45, 0), (0, 0, "clin", .2, 0), (0, 7, "tap", .3, 0), (0, 11, "whoosh", .3, 0),
         (1, 1, "clin", .25, 0), (1, 1, "clin", .2, .35), (1, 1, "tap", .25, .7), (1, 4, "whoosh", .3, -.05), (1, 9, "sub", .35, 0), (1, 9, "clin", .25, 0),
         (2, 6, "whoosh", .3, 0), (3, 0, "tap", .4, 0), (3, 4, "whoosh", .3, -.05), (3, 8, "tap", .45, 0),
         (4, 0, "whoosh", .3, 0), (4, 4, "tap", .35, .05), (4, 4, "tap", .35, .24), (4, 4, "tap", .35, .43), (4, 4, "tap", .35, .62), (4, 4, "tap", .35, .81),
         (5, 0, "tap", .4, 0), (5, 6, "whoosh", .25, 0), (6, 0, "sub", .25, 0), (6, 3, "clin", .2, 0), (6, 6, "tap", .45, .35),
         (7, 0, "tap", .4, 0), (7, 4, "whoosh", .3, -.05), (8, 0, "whoosh", .3, 0), (8, 6, "sub", .4, 0), (8, 7, "sub", .7, .2),
         (9, 0, "whoosh", .3, 0), (9, 5, "whoosh", .45, 0), (9, 6, "tap", .4, .2), (9, 8, "clin", .2, 0),
         (10, 2, "ring", .35, 0), (10, 2, "ring", .35, 1.0), (11, 0, "whoosh", .3, 0), (11, 7, "tap", .3, 0),
         (12, 0, "whoosh", .25, 0), (12, 5, "sub", .75, .12), (13, 0, "tap", .35, 0), (13, 6, "whoosh", .3, 0), (13, 7, "tap", .4, 0), (13, 9, "tap", .4, 0), (13, 14, "clin", .2, 0))
    return [dict(line=l, word=w, type=ty, gain=g, dt=dt) for l, w, ty, g, dt in Q]

if __name__ == "__main__":
    if "--solo-tomas" not in sys.argv: props()
    D, sc, cu = tomas()
    json.dump(D, open(os.path.join(R, "assets", "121_lay.json"), "w"), ensure_ascii=False)
    sp = os.path.join(R, "stories", "121_dos_papa_noel.json"); S = json.load(open(sp))
    S["scenes"] = sc; S["cuts"] = cu; S["cues"] = cues()
    json.dump(S, open(sp, "w"), ensure_ascii=False, indent=1)
    print("ok", len(D), "tomas")

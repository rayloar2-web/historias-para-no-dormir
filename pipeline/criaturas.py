"""Genera SVG de criaturas con los mismos ids del maniqui (rig.py las anima igual que a los PNJ). python3 pipeline/criaturas.py"""
import os
CAT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "catalogo")
def svg(body, line="#10131f", sw=8): return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 1280"><g stroke="%s" stroke-width="%d" stroke-linejoin="round" stroke-linecap="round">%s</g></svg>' % (line, sw, body)
def arm(side, col, length, hand, thick=44, w=0):
    x = 268 if side == "f" else 452; d = -1 if side == "f" else 1
    pts = "M%d 470 C%d 560 %d %d %d %d L%d %d C%d %d %d 560 %d 520Z" % (x, x + d * 50, x + d * 56, 470 + length // 2, x + d * 40, 470 + length, x + d * 40 + d * thick, 470 + length, x + d * 70, 470 + length // 2, x + d * 40, x + d * 30)
    hx = x + d * 40 + d * thick // 2
    return '<g id="%s"><path d="%s" fill="%s"/>%s</g>' % ("brazo_adelante" if side == "f" else "brazo_atras", pts, col, hand(hx, 470 + length))
def claw(col, n=4, ln=110):
    def f(x, y): return "".join('<path d="M%d %d L%d %d L%d %d Z" fill="%s"/>' % (x - 24 + i * 16, y, x - 22 + i * 16 + (i - 1.5) * 8, y + ln, x - 14 + i * 16, y, col) for i in range(n))
    return f
def eyes(cx1, cx2, y, col="#ffffff", r=24, pupil=None):
    s = '<ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="%s"/><ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="%s"/>' % (cx1, y, r, r + 8, col, cx2, y, r, r + 8, col)
    if pupil: s += '<circle cx="%d" cy="%d" r="7" fill="%s"/><circle cx="%d" cy="%d" r="7" fill="%s"/>' % (cx1, y + 4, pupil, cx2, y + 4, pupil)
    return '<g id="ojos">%s</g>' % s
def legs(col, shoe, top=800, bot=1150, wid=40):
    a = '<g id="piernas"><path d="M300 %d L%d %d L%d %d L292 %d Z" fill="%s"/><path d="M420 %d L%d %d L%d %d L412 %d Z" fill="%s"/></g>' % (top, 300 + wid, top, 306 + wid, bot, bot, col, top, 420 + wid, top, 428 + wid, bot, bot, col)
    b = '<g id="pies"><path d="M286 %d L%d %d L%d %d L262 %d Z" fill="%s"/><path d="M406 %d L%d %d L%d %d L406 %d Z" fill="%s"/></g>' % (bot, 346, bot, 346, bot + 40, bot + 40, shoe, bot, 446, bot, 470, bot + 40, bot + 40, shoe)
    return a + b
def mk(name, parts): open(os.path.join(CAT, name + ".svg"), "w").write(svg(parts[0], parts[1], parts[2] if len(parts) > 2 else 8))

# SOMBRA: negra, flaquisima, brazos larguisimos, ojos blancos
mk("C_SOMBRA", ("".join([arm("b", "#0b0d1a", 760, claw("#0b0d1a", 4, 130), 30), legs("#0b0d1a", "#0b0d1a", 790, 1180, 30),
  '<g id="torso"><path d="M300 450 C330 430 392 430 420 450 C430 560 424 700 412 800 L308 800 C296 700 290 560 300 450Z" fill="#0b0d1a"/></g>', arm("f", "#0b0d1a", 760, claw("#0b0d1a", 4, 130), 30),
  '<g id="cuello"><path d="M336 400 L384 400 L388 452 L332 452Z" fill="#0b0d1a"/></g>', '<g id="cabeza"><path d="M290 270 C290 170 430 170 430 270 C432 360 400 420 360 420 C320 420 288 360 290 270Z" fill="#0b0d1a"/></g>',
  eyes(328, 392, 292, "#f4f7ff", 20), '<g id="nariz_boca"><path d="M326 360 Q360 392 394 360" fill="none" stroke="#f4f7ff" stroke-width="6"/></g>'] ), "#3b4278", 7))
# ARBOL: monstruo de ramas secas con estrella rota
br = lambda x, y, dx: '<path d="M%d %d l%d 60 l-20 -10 l-%d 70" fill="none"/>' % (x, y, dx, dx)
mk("C_ARBOL", ("".join([arm("b", "#3a2a22", 800, claw("#3a2a22", 5, 120), 36), legs("#3a2a22", "#2a1e1a", 790, 1180, 34),
  '<g id="torso"><path d="M286 450 L330 430 L400 430 L440 456 L424 560 L446 640 L420 800 L300 800 L282 640 L300 560Z" fill="#3a2a22"/><path d="M300 520 l-50 -40 M420 540 l60 -50 M310 640 l-40 30 M410 660 l50 30" stroke="#5a4034" fill="none"/></g>',
  arm("f", "#3a2a22", 800, claw("#3a2a22", 5, 120), 36), '<g id="cuello"><path d="M334 400 L388 400 L392 452 L330 452Z" fill="#3a2a22"/></g>',
  '<g id="cabeza"><path d="M270 280 L300 190 L330 220 L360 160 L392 220 L430 190 L452 280 C452 360 410 420 360 420 C310 420 270 360 270 280Z" fill="#3a2a22"/><path d="M360 110 l16 36 l40 2 l-32 26 l12 40 l-36 -22 l-36 22 l12 -40 l-32 -26 l40 -2Z" fill="#ffd24a"/></g>',
  eyes(324, 396, 290, "#ffd24a", 20, "#10131f"), '<g id="nariz_boca"><path d="M310 366 L330 350 L350 372 L370 350 L390 372 L410 350" fill="#10131f"/></g>']), "#7a5c4a", 7))
# NENA: palida, pelo negro largo tapando media cara, camison gris
mk("C_NENA", ("".join([arm("b", "#b9b9c8", 620, lambda x, y: '<ellipse cx="%d" cy="%d" rx="26" ry="34" fill="#d9d9e8"/>' % (x, y + 18), 38), legs("#d9d9e8", "#d9d9e8", 900, 1180, 36),
  '<g id="torso"><path d="M268 460 C310 436 410 436 452 460 L476 900 L244 900Z" fill="#b9b9c8"/></g>', arm("f", "#b9b9c8", 620, lambda x, y: '<ellipse cx="%d" cy="%d" rx="26" ry="34" fill="#d9d9e8"/>' % (x, y + 18), 38),
  '<g id="cuello"><path d="M332 400 L388 400 L392 452 L328 452Z" fill="#d9d9e8"/></g>', '<g id="cabeza"><path d="M262 260 C262 160 458 160 458 260 C460 350 420 420 360 420 C300 420 260 350 262 260Z" fill="#d9d9e8"/></g>',
  '<g id="pelo"><path d="M250 270 C250 150 470 150 470 270 L470 700 L410 640 L396 300 C360 250 330 300 312 330 L300 700 L246 640Z" fill="#0c0c14"/></g>', eyes(402, 402, 290, "#ffffff", 16, "#10131f"),
  '<g id="nariz_boca"><path d="M392 366 Q408 376 424 366" fill="none" stroke="#6b3040" stroke-width="5"/></g>']), "#10131f", 7))
# MUNECO: porcelana rajada, traje bordo, sonrisa pintada
mk("C_MUNECO", ("".join([arm("b", "#7a1f3a", 520, lambda x, y: '<circle cx="%d" cy="%d" r="30" fill="#f1e4d6"/>' % (x, y + 14), 40), legs("#7a1f3a", "#10131f", 790, 1150, 40),
  '<g id="torso"><path d="M262 460 C310 436 410 436 458 460 C470 560 464 700 454 800 L266 800 C256 700 250 560 262 460Z" fill="#7a1f3a"/><circle cx="360" cy="560" r="10" fill="#ffd24a"/><circle cx="360" cy="620" r="10" fill="#ffd24a"/></g>',
  arm("f", "#7a1f3a", 520, lambda x, y: '<circle cx="%d" cy="%d" r="30" fill="#f1e4d6"/>' % (x, y + 14), 40), '<g id="cuello"><path d="M326 400 L394 400 L398 452 L322 452Z" fill="#f1e4d6"/></g>',
  '<g id="cabeza"><circle cx="360" cy="270" r="158" fill="#f1e4d6"/><path d="M300 130 L322 200 L300 250 L330 300" fill="none" stroke="#7b6a60" stroke-width="5"/></g>', '<g id="pelo"><path d="M204 250 C206 120 514 120 516 250 C470 180 250 180 204 250Z" fill="#2a1a14"/></g>',
  eyes(316, 404, 270, "#ffffff", 28, "#10131f"), '<g id="nariz_boca"><path d="M296 350 Q360 410 424 350" fill="#b3203a"/><circle cx="270" cy="320" r="18" fill="#e8908c"/><circle cx="450" cy="320" r="18" fill="#e8908c"/></g>']), "#10131f", 7))
print("ok")

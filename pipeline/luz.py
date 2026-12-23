"""Luz comun para recortes RGBA (probado con L_ABUELA y maniqui). dirx=-1: la luz viene de la IZQUIERDA; +1 de la derecha; 0 cenital."""
from PIL import Image, ImageChops, ImageFilter, ImageDraw
LUZ = {  # color de borde (rim), tinte ambiente (multiplica), alfa de sombra de forma, alfa y largo de sombra en piso
 'farol':    dict(rim=(255,201,74),  amb=(205,205,240), form=80, suelo=.50, largo=1.2),
 'luna':     dict(rim=(150,190,255), amb=(170,190,240), form=95, suelo=.40, largo=.9),
 'lampara':  dict(rim=(255,214,140), amb=(250,232,210), form=60, suelo=.40, largo=.5),
 'vela':     dict(rim=(255,150,60),  amb=(225,175,150), form=110, suelo=.55, largo=1.6),
 'tubo':     dict(rim=(200,255,235), amb=(215,240,235), form=55, suelo=.35, largo=.3),
 'linterna': dict(rim=(255,250,220), amb=(150,160,205), form=120, suelo=.60, largo=1.8),
 'maldad':   dict(rim=(216,50,74),   amb=(185,150,185), form=110, suelo=.55, largo=1.4)}
OSC = (16, 19, 31)
def relight(im, luz, dirx):
    """im: recorte RGBA ya escalado y rotado."""
    p = LUZ[luz]; a = im.getchannel('A'); w, h = im.size
    rgb = ImageChops.multiply(im.convert('RGB'), Image.new('RGB', im.size, p['amb']))
    if dirx:                                   # sombra dura: 38% del ancho del lado opuesto a la luz
        m = Image.new('L', im.size, 0); x = int(w * .62)
        ImageDraw.Draw(m).rectangle([x, 0, w, h] if dirx < 0 else [0, 0, w - x, h], fill=p['form'])
        rgb.paste(OSC, (0, 0, w, h), ImageChops.multiply(m, a))
    g = max(2, int(h * .009)); corr = Image.new('L', im.size, 0); corr.paste(a, (-dirx * g, g // 2 if dirx else g))
    rgb.paste(p['rim'], (0, 0, w, h), ImageChops.subtract(a, corr).point(lambda v: int(v * .85)))
    o = rgb.convert('RGBA'); o.putalpha(a); return o
def sombra(cv, im, px, py, luz, dirx):
    """Dibuja en cv la sombra; (px, py) = punto de apoyo de los pies. Llamar ANTES de pegar el recorte."""
    p = LUZ[luz]; w = im.width; h = max(2, int(im.height * .26)); a = im.getchannel('A').resize((w, h))
    k = -dirx * p['largo']; pad = int(abs(k) * h)
    s = a.transform((w + pad, h), Image.AFFINE, (1, k, -k * h if k >= 0 else -pad - k * h, 0, 1, 0))
    s = s.filter(ImageFilter.GaussianBlur(3)).point(lambda v: int(v * min(255, p['suelo'] * 1.35)))
    cv.paste((8, 10, 22), (px - w // 2 - (pad if k < 0 else 0), py - h), s)
    ew, eh = int(w * .55), max(3, int(im.height * .018)); c = Image.new('L', (ew * 2, eh * 4), 0)   # contacto
    ImageDraw.Draw(c).ellipse([4, eh, ew * 2 - 4, eh * 3], fill=215); c = c.filter(ImageFilter.GaussianBlur(eh // 2 + 1))
    cv.paste((8, 10, 22), (px - ew, py - eh * 2), c)

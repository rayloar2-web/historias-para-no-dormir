import math, random
from PIL import Image, ImageDraw, ImageFilter
from scenes_base import vgrad, W, H

EXTRA_BG = {
    "forest": vgrad((3, 10, 12), (14, 30, 28)),
    "road": vgrad((4, 6, 16), (16, 18, 34)),
    "mirror": vgrad((10, 14, 18), (28, 34, 40)),
}
_rnd = random.Random(5)
_TREES = [(_rnd.randint(-40, W + 40), _rnd.randint(14, 34), _rnd.random()) for _ in range(26)]
_STARS = [(_rnd.randint(0, W), _rnd.randint(0, 520), _rnd.random() * 6) for _ in range(60)]


def forest(lt, T):
    img = EXTRA_BG["forest"].copy()
    d = ImageDraw.Draw(img, "RGBA")
    # moon shafts
    for k in range(4):
        x = 150 + k * 140 + 20 * math.sin(T * 0.4 + k)
        d.polygon([(x, 0), (x + 60, 0), (x + 220, H), (x + 90, H)], fill=(190, 220, 230, 14))
    # tree layers with parallax (far -> near)
    for layer in range(3):
        shade = 14 + layer * 6
        for x, wd, ph in _TREES[layer * 9:(layer + 1) * 9]:
            sx = (x - lt * (3 + layer * 4)) % (W + 120) - 60
            tw = wd + layer * 14
            d.rectangle([sx, 120 - layer * 40, sx + tw, H - 200 + layer * 60], fill=(shade - 8, shade, shade - 2, 255))
            for b in range(4):
                by = 300 + b * 160 - layer * 30
                d.line([(sx + tw / 2, by), (sx + tw / 2 + (60 + layer * 20) * (1 if b % 2 else -1), by - 70)],
                       fill=(shade - 8, shade, shade - 2, 255), width=6 + layer * 2)
    # path
    d.polygon([(W * 0.35, H * 0.55), (W * 0.65, H * 0.55), (W * 1.05, H), (-W * 0.05, H)], fill=(24, 30, 30, 120))
    # eyes watching between trees
    if lt > 1.0:
        a = int(min(255, (lt - 1.0) * 160)) if int(T * 3) % 7 else 90
        for ex in (300, 352):
            d.ellipse([ex, 640, ex + 14, 650], fill=(255, 60, 40, a))
    for i in range(6):
        fx = (i * 220 + T * (10 + 4 * i)) % (W + 600) - 300
        d.ellipse([fx - 260, 820 + 60 * i - 50, fx + 260, 820 + 60 * i + 50], fill=(200, 215, 225, 16))
    return img


def road(lt, T):
    img = EXTRA_BG["road"].copy()
    d = ImageDraw.Draw(img, "RGBA")
    for x, y, ph in _STARS:
        d.ellipse([x, y, x + 3, y + 3], fill=(255, 255, 255, int(110 + 100 * math.sin(T * 2 + ph))))
    hy = 640
    d.rectangle([0, hy, W, H], fill=(10, 10, 14, 255))
    # silhouetted hills / trees on horizon
    for i in range(9):
        x = i * 100 - 20
        d.polygon([(x, hy), (x + 50, hy - 90 - 25 * (i % 3)), (x + 100, hy)], fill=(5, 7, 10, 255))
    # road in perspective
    d.polygon([(W * 0.46, hy), (W * 0.54, hy), (W * 1.2, H), (-W * 0.2, H)], fill=(30, 30, 38, 255))
    # moving dashes
    for k in range(10):
        f = ((k / 10) + (T * 0.5) % 1.0 / 10) % 1.0
        y = hy + (H - hy) * f ** 2.0
        wd = 4 + 26 * f ** 2.0
        hh = 6 + 70 * f ** 2.0
        d.rectangle([W / 2 - wd / 2, y, W / 2 + wd / 2, y + hh], fill=(230, 220, 160, int(60 + 180 * f)))
    # headlight cone
    d.polygon([(W * 0.46, hy + 10), (W * 0.54, hy + 10), (W * 1.0, H), (0, H)], fill=(255, 245, 210, 26))
    # lone figure at roadside, appears gradually
    fa = int(min(255, lt * 120))
    fx, fy = 470, hy + 40
    d.ellipse([fx, fy - 100, fx + 24, fy - 76], fill=(220, 220, 230, fa))
    d.rectangle([fx - 6, fy - 76, fx + 30, fy + 20], fill=(210, 210, 225, fa))
    d.rectangle([fx - 2, fy + 20, fx + 8, fy + 60], fill=(200, 200, 215, fa))
    d.rectangle([fx + 14, fy + 20, fx + 24, fy + 60], fill=(200, 200, 215, fa))
    # raised thumb arm
    d.line([(fx + 30, fy - 60), (fx + 60, fy - 110)], fill=(210, 210, 225, fa), width=8)
    for i in range(4):
        fx2 = (i * 250 + T * 18) % (W + 500) - 250
        d.ellipse([fx2 - 240, hy + 20 + i * 30, fx2 + 240, hy + 70 + i * 30], fill=(200, 210, 230, 14))
    return img


def mirror(lt, T):
    img = EXTRA_BG["mirror"].copy()
    d = ImageDraw.Draw(img, "RGBA")
    d.rectangle([0, 900, W, H], fill=(14, 16, 20, 255))
    # mirror frame
    d.rounded_rectangle([140, 160, 580, 920], 28, fill=(60, 48, 38, 255))
    d.rounded_rectangle([162, 182, 558, 898], 18, fill=(40, 58, 70, 255))
    # reflection: a figure that lags behind and, later, smiles wrongly
    sway = 6 * math.sin(T * 1.3)
    lag = 14 * math.sin(T * 1.3 - 0.9)
    cx = 360 + sway
    d.rectangle([cx - 95, 560, cx + 95, 898], fill=(120, 132, 150, 255))
    d.rectangle([cx - 95, 760, cx + 95, 898], fill=(70, 84, 104, 255))
    d.rectangle([cx - 78, 340, cx - 40, 700], fill=(14, 12, 14, 255))
    d.rectangle([cx + 40, 340, cx + 78, 700], fill=(14, 12, 14, 255))
    d.ellipse([cx - 62, 330, cx + 62, 480], fill=(214, 206, 206, 255))
    d.rectangle([cx - 14, 480, cx + 14, 560], fill=(214, 206, 206, 255))
    d.ellipse([cx - 70, 318, cx + 70, 410], fill=(14, 12, 14, 255))
    wrong = lt > 2.0
    ec = (255, 50, 50, 255) if wrong else (20, 20, 20, 255)
    for ex in (-26, 26):
        d.ellipse([cx + ex - 7 + lag * 0.3, 400, cx + ex + 7 + lag * 0.3, 414], fill=ec)
    if wrong:
        d.arc([cx - 30, 420, cx + 30, 470], 10, 170, fill=(20, 0, 0, 255), width=5)
        d.rectangle([162 + 8, 182, 558 - 8, 898], outline=(120, 0, 0, 90), width=10)
    else:
        d.line([(cx - 18, 450), (cx + 18, 450)], fill=(60, 30, 30, 255), width=4)
    # glass shine
    d.polygon([(190, 190), (260, 190), (190, 340)], fill=(255, 255, 255, 18))
    # dim bulb flicker
    fl = 0.5 if int(T * 8) % 11 == 0 else 1.0
    for r in range(260, 0, -40):
        d.ellipse([360 - r, 90 - r, 360 + r, 90 + r], fill=(255, 215, 150, int(9 * fl)))
    d.ellipse([345, 70, 375, 100], fill=(255, 230, 170, int(255 * fl)))
    return img


EXTRA = {"forest": forest, "road": road, "mirror": mirror}

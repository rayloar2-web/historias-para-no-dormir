import math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H = 720, 1280
random.seed(7)

F_BIG = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Black.otf", 54)
stars = [(random.randint(0, W), random.randint(0, 600), random.random() * 6) for _ in range(70)]

def vgrad(c1, c2):
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    for y in range(H):
        f = y / H
        d.line([(0, y), (W, y)], fill=tuple(int(c1[j] * (1 - f) + c2[j] * f) for j in range(3)))
    return img

BG = {
    "house": vgrad((8, 10, 30), (30, 24, 50)),
    "kitchen": vgrad((6, 12, 18), (18, 30, 36)),
    "hall": vgrad((5, 5, 8), (22, 14, 14)),
    "bed": vgrad((16, 12, 30), (40, 24, 44)),
    "shadow": vgrad((4, 2, 6), (28, 6, 10)),
    "moon": vgrad((6, 8, 26), (26, 20, 46)),
}

def draw_scene(name, lt, T):
    img = BG[name].copy()
    d = ImageDraw.Draw(img, "RGBA")
    z = 1 + 0.06 * lt  # slow push-in handled by shifting shapes
    if name in ("house", "moon"):
        for x, y, ph in stars:
            a = int(120 + 120 * math.sin(T * 2 + ph))
            d.ellipse([x, y, x + 3, y + 3], fill=(255, 255, 255, max(30, a)))
        mx, my = 520, 260 + (0 if name == "house" else 40 * math.sin(T))
        for r, a in ((150, 20), (110, 35), (80, 60)):
            d.ellipse([mx - r, my - r, mx + r, my + r], fill=(230, 235, 255, a))
        d.ellipse([mx - 55, my - 55, mx + 55, my + 55], fill=(245, 245, 235, 255))
        d.ellipse([mx - 20, my - 25, mx - 2, my - 7], fill=(215, 215, 205, 255))
        # house
        hx = 90 - 12 * lt if name == "house" else 120
        base = 1010
        d.rectangle([hx, base - 320, hx + 420, base], fill=(10, 8, 14, 255))
        d.polygon([(hx - 30, base - 320), (hx + 210, base - 520), (hx + 450, base - 320)], fill=(8, 6, 12, 255))
        d.rectangle([hx + 330, base - 520, hx + 370, base - 400], fill=(8, 6, 12, 255))
        flick = 1 if (int(T * 7) % 9) else 0.35
        for wx, wy in ((hx + 60, base - 250), (hx + 290, base - 250), (hx + 175, base - 440)):
            d.rectangle([wx, wy, wx + 70, wy + 90], fill=(255, int(190 * flick), 80, int(255 * flick)))
        d.rectangle([hx + 175, base - 150, hx + 245, base], fill=(3, 3, 5, 255))
        # trees
        for tx in (30, 640, 560):
            d.rectangle([tx, base - 260, tx + 14, base], fill=(6, 5, 10, 255))
            for k in range(5):
                d.line([(tx + 7, base - 240 + k * 30), (tx - 50 + 20 * math.sin(T + k), base - 290 + k * 30)], fill=(6, 5, 10, 255), width=7)
                d.line([(tx + 7, base - 240 + k * 30), (tx + 60 + 20 * math.sin(T + k), base - 290 + k * 30)], fill=(6, 5, 10, 255), width=7)
        d.rectangle([0, base, W, H], fill=(6, 5, 10, 255))
    elif name == "kitchen":
        d.rectangle([0, 760, W, H], fill=(10, 14, 16, 255))
        d.rectangle([90, 200, 630, 700], fill=(14, 22, 40, 255), outline=(40, 50, 60, 255), width=10)
        d.line([(360, 200), (360, 700)], fill=(40, 50, 60, 255), width=8)
        d.line([(90, 450), (630, 450)], fill=(40, 50, 60, 255), width=8)
        for x, y, ph in stars[:25]:
            d.ellipse([100 + x % 520, 215 + y % 470, 104 + x % 520, 219 + y % 470], fill=(255, 255, 255, 120))
        # table + two chairs + faint figure at door
        d.rectangle([180, 840, 540, 870], fill=(30, 22, 18, 255))
        d.rectangle([200, 870, 215, 1020], fill=(30, 22, 18, 255)); d.rectangle([505, 870, 520, 1020], fill=(30, 22, 18, 255))
        a = int(40 + 30 * math.sin(T * 3))
        d.ellipse([320, 480, 400, 580], fill=(0, 0, 0, 160))
        d.rectangle([310, 560, 410, 700], fill=(0, 0, 0, 120))
        d.ellipse([335, 515, 345, 525], fill=(255, 255, 255, a + 90)); d.ellipse([375, 515, 385, 525], fill=(255, 255, 255, a + 90))
    elif name == "hall":
        # perspective corridor
        d.polygon([(0, 0), (W, 0), (460, 460), (260, 460)], fill=(14, 10, 12, 255))
        d.polygon([(0, H), (W, H), (460, 820), (260, 820)], fill=(24, 18, 16, 255))
        d.polygon([(0, 0), (260, 460), (260, 820), (0, H)], fill=(18, 12, 14, 255))
        d.polygon([(W, 0), (460, 460), (460, 820), (W, H)], fill=(18, 12, 14, 255))
        d.rectangle([260, 460, 460, 820], fill=(6, 4, 6, 255))
        glow = 0.6 + 0.4 * math.sin(T * 5)
        d.rectangle([330, 540, 395, 820], fill=(255, 200, 110, int(200 * glow)))
        for r in range(140, 0, -20):
            d.ellipse([362 - r, 700 - r, 362 + r, 700 + r], fill=(255, 190, 90, int(10 * glow)))
        d.polygon([(330, 820), (395, 820), (600, H), (130, H)], fill=(255, 200, 110, int(55 * glow)))
    elif name == "bed":
        d.rectangle([0, 900, W, H], fill=(24, 16, 26, 255))
        d.rectangle([110, 700, 610, 960], fill=(70, 50, 88, 255))
        d.rectangle([110, 640, 150, 1010], fill=(40, 28, 44, 255))
        d.rounded_rectangle([140, 690, 280, 770], 30, fill=(200, 190, 210, 255))
        br = 1 + 0.025 * math.sin(T * 2.2)
        d.ellipse([170, 700, 235, 765], fill=(214, 168, 140, 255))
        d.rectangle([140, 770, 610, 770 + int(110 * br)], fill=(100, 70, 120, 255))
        d.rectangle([640, 780, 700, 1010], fill=(36, 24, 40, 255))
        d.ellipse([650, 700, 690, 770], fill=(255, 210, 120, 230)); d.polygon([(650, 770), (690, 770), (710, 790), (630, 790)], fill=(255, 210, 120, 230))
        # lamp glow
        for r in range(260, 0, -30):
            d.ellipse([670 - r, 735 - r, 670 + r, 735 + r], fill=(255, 190, 90, 9))
        # shadow creeping behind on wall
        sx = 650 - 90 * min(1, lt / 2.5)
        d.ellipse([sx - 60, 300, sx + 60, 440], fill=(0, 0, 0, 150))
        d.rectangle([sx - 90, 420, sx + 90, 700], fill=(0, 0, 0, 120))
    elif name == "shadow":
        k = min(1, lt / 2)
        s = 1 + 0.5 * k
        cx, cy = W // 2, 520
        d.ellipse([cx - 200 * s, cy - 260 * s, cx + 200 * s, cy + 260 * s], fill=(0, 0, 0, 235))
        d.rectangle([cx - 260 * s, cy + 120 * s, cx + 260 * s, H], fill=(0, 0, 0, 240))
        eye = 255 if int(T * 4) % 6 else 120
        for ex in (-70, 70):
            d.ellipse([cx + ex * s - 28 * s, cy - 40 * s - 12 * s, cx + ex * s + 28 * s, cy - 40 * s + 12 * s], fill=(255, 40, 40, eye))
        for r in range(220, 0, -30):
            d.ellipse([cx - r, cy - r + 40, cx + r, cy + r + 40], fill=(120, 0, 0, 8))
    # fog
    for i in range(5):
        fx = (i * 260 + T * (14 + 6 * i)) % (W + 600) - 300
        fy = 820 + 70 * i
        d.ellipse([fx - 260, fy - 55, fx + 260, fy + 55], fill=(210, 215, 235, 14))
    # camera jitter on shadow scene
    if name == "shadow":
        img = img.transform(img.size, Image.AFFINE, (1, 0, random.randint(-4, 4), 0, 1, random.randint(-4, 4)))
    # vignette
    return img


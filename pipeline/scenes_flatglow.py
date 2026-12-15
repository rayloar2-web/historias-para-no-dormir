"""Estilo Flat Glow: colores planos (posterizado), bordes de luz neon suave y bloom. Sin VHS."""
import math
import numpy as np
from PIL import Image, ImageFilter


def flatglow(img, T, lt, idx, scare_idx):
    base = img.filter(ImageFilter.GaussianBlur(1.2))
    a = np.asarray(base).astype(np.float32)
    Hh, Ww = a.shape[:2]
    # colores planos: cuantiza a pocos niveles y satura
    a = 255.0 * (a / 255.0) ** 0.75 * 1.15
    a = np.clip(a, 0, 255)
    g = a.mean(axis=2, keepdims=True)
    a = g + (a - g) * 1.3
    lv = 10.0
    a = np.round(a / 255.0 * lv) / lv * 255.0
    # bordes -> brillo neon (cian/magenta segun la zona)
    lum = a.mean(axis=2)
    gx = np.abs(np.diff(lum, axis=1, prepend=lum[:, :1]))
    gy = np.abs(np.diff(lum, axis=0, prepend=lum[:1, :]))
    edge = np.clip((gx + gy) / 40.0, 0, 1)
    edge_img = Image.fromarray((edge * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))
    e = np.asarray(edge_img).astype(np.float32)[..., None] / 255.0
    xx = np.linspace(0, 1, Ww)[None, :, None]
    pulse = 0.85 + 0.15 * math.sin(T * 2.2)
    neon = np.concatenate([40 + 215 * xx, 200 - 90 * xx, 255 - 60 * xx], axis=2) * np.ones((Hh, 1, 1))
    k = 1.25 if (idx == scare_idx and lt < 0.9) else 1.0
    a = a + e * neon * 0.45 * pulse * k
    # bloom de altas luces
    hi = np.clip(a - 205, 0, 255).astype(np.uint8)
    bl = np.asarray(Image.fromarray(hi).filter(ImageFilter.GaussianBlur(14))).astype(np.float32)
    a = a + bl * 0.4
    # vignette suave y tinte frio
    yy, xx2 = np.mgrid[0:Hh, 0:Ww]
    vy = (yy - Hh / 2) / (Hh / 2); vx = (xx2 - Ww / 2) / (Ww / 2)
    a *= (1 - 0.22 * (vx ** 2 + vy ** 2))[..., None]
    a *= np.array([0.95, 1.0, 1.08])
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

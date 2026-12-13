"""Curvas de movimiento (reglas animation-principles/gsap): anticipacion, overshoot, rebote suave, resorte.
Nada lineal: todo movimiento usa estas funciones. t en segundos, devuelven 0..1 (puede pasar de 1 = overshoot)."""
import math

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def out_cubic(x): x = clamp(x); return 1 - (1 - x) ** 3
def in_cubic(x): x = clamp(x); return x ** 3
def in_out_cubic(x):
    x = clamp(x); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def out_back(x, s=1.70158):
    x = clamp(x); c3 = s + 1; return 1 + c3 * (x - 1) ** 3 + s * (x - 1) ** 2
def in_back(x, s=1.70158):
    x = clamp(x); return (s + 1) * x ** 3 - s * x ** 2
def out_bounce(x):
    x = clamp(x); n, d = 7.5625, 2.75
    if x < 1 / d: return n * x * x
    if x < 2 / d: x -= 1.5 / d; return n * x * x + .75
    if x < 2.5 / d: x -= 2.25 / d; return n * x * x + .9375
    x -= 2.625 / d; return n * x * x + .984375
def spring(t, freq=5.0, damp=7.0):
    """resorte amortiguado 0->1 con overshoot suave (t en s)"""
    if t <= 0: return 0.0
    return 1 - math.exp(-damp * t) * math.cos(2 * math.pi * freq * t)
def anticipate(t, dur=0.45, back=0.12):
    """pequeno retroceso (anticipacion) y luego salto con overshoot: 0 -> -back -> 1.04 -> 1"""
    x = clamp(t / dur)
    if x < .22: return -back * out_cubic(x / .22)
    return -back + (1 + back) * out_back((x - .22) / .78, 2.2)
def breathe(T, period=4.0, ph=0.0): return math.sin(2 * math.pi * T / period + ph)
def handheld(T, seed=0.0):
    """micro-temblor continuo no periodico (suma de senos inconmensurables)"""
    return (math.sin(T * 1.7 + seed) * .55 + math.sin(T * 2.9 + seed * 1.7) * .3 + math.sin(T * 5.3 + seed * .6) * .15)

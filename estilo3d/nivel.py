#!/usr/bin/env python3
"""Volumen final parejo con el nicho: python3 estilo3d/nivel.py entrada.wav salida.wav [-15]
Sube TODO por igual (voz y ambiente conservan su relación, no cambia el timbre) y frena solo los picos. Motivo (31/12/2026): veníamos a -21 LUFS, 15 de 17 Shorts del nicho medidos están entre -16,5 y -5, y YouTube baja los fuertes pero no sube los bajos."""
import re, subprocess, sys
def medir(f):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr.split("Summary:")[-1]
    return [float(re.search(p, e).group(1)) for p in (r"I:\s+(-?[\d.]+)", r"LRA:\s+(-?[\d.]+)", r"Peak:\s+(-?[\d.]+)")]
def nivelar(a, b, meta=-15.):
    i, _, _ = medir(a); g = max(0., min(9., meta - i))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-af", f"volume={g:.2f}dB,aresample=176400,alimiter=limit=0.80:attack=4:release=80:level=false:latency=true,aresample=44100", b], check=True)
    n = medir(b); return f"volumen {i:.1f} -> {n[0]:.1f} LUFS (rango {n[1]:.1f}, pico {n[2]:.1f} dB, subió {g:.1f} dB)"
if __name__ == "__main__": print(nivelar(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else -15.))

#!/usr/bin/env python3
"""Oído local y sin cupo: dice qué suena en un audio (AST, 527 clases de AudioSet).
python3 pipeline/reconoce.py a.mp3 [b.wav ...]   ->  etiquetas con su puntaje (0-1). Baja el modelo la primera vez (90 MB)."""
import json, os, subprocess, sys, urllib.request
import numpy as np
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".cache/ast"); R = "https://huggingface.co/Xenova/ast-finetuned-audioset-10-10-0.4593/resolve/main/"
_s = None
def _modelo():
    global _s
    if _s is None:
        os.makedirs(D, exist_ok=True)
        for f, u in (("m.onnx", "onnx/model_quantized.onnx"), ("config.json", "config.json")):
            if not os.path.exists(f"{D}/{f}"): urllib.request.urlretrieve(R + u, f"{D}/{f}")
        import onnxruntime as o; q = o.SessionOptions(); q.intra_op_num_threads = int(os.environ.get("HILOS", 2))
        _s = (o.InferenceSession(D + "/m.onnx", q), json.load(open(D + "/config.json"))["id2label"])
    return _s
def _mel(x, sr=16000):   # fbank estilo kaldi: ventana hanning 25 ms, paso 10 ms, 128 bandas
    n = 1 + max(0, (len(x) - 400) // 160); F = np.stack([x[i * 160:i * 160 + 400] for i in range(n)]); F = F - F.mean(1, keepdims=True)
    F = np.concatenate([F[:, :1] * 0.03, F[:, 1:] - 0.97 * F[:, :-1]], 1) * np.hanning(400); P = np.abs(np.fft.rfft(F, 512)) ** 2
    m = lambda f: 1127 * np.log(1 + f / 700); b = np.linspace(m(20), m(sr / 2), 130); k = m(np.arange(257) * sr / 512)
    W = np.maximum(0, np.minimum((k[None] - b[:-2, None]) / (b[1:-1] - b[:-2])[:, None], (b[2:, None] - k[None]) / (b[2:] - b[1:-1])[:, None])); W[:, 256] = 0
    return np.log(np.maximum(P @ W.T, 1.19e-7))
def reconocer(f, n=5):
    s, L = _modelo(); x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float)
    if len(x) < 400: x = np.pad(x, (0, 400 - len(x)))
    M = _mel(x)[:1024]; M = np.pad(M, ((0, 1024 - len(M)), (0, 0))); M = (M + 4.2677393) / (4.5689974 * 2)   # se rellena con 0 antes de normalizar, como en el entrenamiento
    z = s.run(None, {s.get_inputs()[0].name: M[None].astype("f4")})[0][0]; p = 1 / (1 + np.exp(-z)); return [(L[str(i)], round(float(p[i]), 2)) for i in np.argsort(-p)[:n]]
if __name__ == "__main__":
    for f in sys.argv[1:]: print(os.path.basename(f), "|", ", ".join(f"{a} {b}" for a, b in reconocer(f)), flush=True)

"""Tiempos de palabra a partir de la voz real: segmentos con voz, recorte de pausas y alineacion por puntuacion."""
import wave
import numpy as np

def estirar(v, historia):
    """Filtro de velocidad. "audio": "humana" usa rubberband (no metaliza al acelerar); lo viejo sigue con atempo."""
    if historia.get("audio") != "humana": return "atempo=%s" % v
    return "anull" if abs(float(v) - 1) < 0.005 else "rubberband=tempo=%s:formant=preserved" % v

def voz_segmentos(fn, maxp=None):
    """(duracion, [(ini, fin) con voz]). Con maxp recorta los silencios internos mas largos que maxp segundos."""
    with wave.open(fn) as w: sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2")
    h = sr // 100; r = np.array([np.sqrt(np.mean(x[k:k + h].astype(float) ** 2)) for k in range(0, len(x) - h, h)]) / 32768
    on = np.flatnonzero(r > 10 ** (-38 / 20)); seg = []
    for k in on:
        if seg and k - seg[-1][1] < 12: seg[-1][1] = k + 1   # huecos < 0.12 s no son pausa
        else: seg.append([k, k + 1])
    if not seg: return len(x) / sr, [(0.0, len(x) / sr)]
    if maxp:
        mp_ = int(maxp * 100); out = []; pos = 0; ns = []
        for j, (a, b) in enumerate(seg):
            pre = a if j == 0 else a - seg[j - 1][1]; keep = min(pre, 2 if j == 0 else mp_)
            if j: # mitad del silencio de cada lado, sin cortar colas de palabra
                q = keep // 2; pb = seg[j - 1][1]; out.append(x[pb * h:(pb + q) * h]); out.append(x[(a - (keep - q)) * h:a * h])
            else: out.append(x[(a - keep) * h:a * h])
            pos += keep; ns.append([pos, pos + b - a]); out.append(x[a * h:b * h]); pos += b - a
        out.append(x[seg[-1][1] * h:]); x = np.concatenate(out); seg = ns
        with wave.open(fn, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(x.astype("<i2").tobytes())
    return len(x) / sr, [(a / 100, b / 100) for a, b in seg]

def alinear(words, seg, d):
    """[(palabra, ini, fin)]. Las palabras que cierran frase (. , ! ? ...) se anclan a la pausa mas cercana;
    entre anclas se reparte por largo, contando solo el tiempo con voz."""
    n = len(words); L = np.array([len(w) + 1 for w in words], float); cum = np.cumsum(L) / L.sum()
    V = sum(b - a for a, b in seg); vc = np.cumsum([b - a for a, b in seg])      # tiempo con voz acumulado
    pts = [k for k in range(n - 1) if words[k][-1] in ".,;:!?"]; gaps = list(range(len(seg) - 1))
    # emparejar en orden cierres de frase con pausas minimizando el desvio (programacion dinamica)
    INF = 1e9; P, G = len(pts), len(gaps); C = np.full((P + 1, G + 1), INF); C[0] = 0; ch = {}
    for i in range(P + 1):
        for j in range(G + 1):
            if i == j == 0: continue
            op = []
            if i: op.append((C[i - 1][j] + .30, "p"))       # cierre sin pausa
            if j: op.append((C[i][j - 1] + .25 * min(1, (seg[j][0] - seg[j - 1][1]) / .3), "g"))   # pausa sin cierre
            if i and j: op.append((C[i - 1][j - 1] + abs(cum[pts[i - 1]] * V - vc[j - 1]), "m"))
            C[i][j], ch[i, j] = min(op)
    an = {}; i, j = P, G
    while i or j:
        o = ch[i, j]
        if o == "m": an[pts[i - 1]] = j - 1; i -= 1; j -= 1
        elif o == "p": i -= 1
        else: j -= 1
    def real(v, fin):   # tiempo con voz -> tiempo real
        for k, (a, b) in enumerate(seg):
            v0 = vc[k] - (b - a)
            if v < vc[k] - 1e-6 or (fin and v <= vc[k] + 1e-6): return a + max(0, v - v0)
        return seg[-1][1]
    out = []; k0 = 0; v0 = 0.0
    for k in sorted(an) + [n - 1]:
        v1 = vc[an[k]] if k in an else V; c = np.concatenate([[0], np.cumsum(L[k0:k + 1])]) / L[k0:k + 1].sum() * (v1 - v0) + v0
        for q in range(k0, k + 1): out.append((words[q], float(real(c[q - k0], False)), float(real(c[q - k0 + 1], True))))
        k0, v0 = k + 1, v1
    out[0] = (out[0][0], 0.0, out[0][2]); out[-1] = (out[-1][0], out[-1][1], d)
    return out

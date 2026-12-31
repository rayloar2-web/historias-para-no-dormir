#!/usr/bin/env python3
"""tiempos por palabra de un episodio (mismos recortes, tempo y pausas que pipeline/make_video.py) -> build/N/tiempos.json"""
import json, os, subprocess, sys, glob, importlib.util
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); N = sys.argv[1]
S = json.load(open(glob.glob(f"{RAIZ}/pipeline/stories/{N}_*.json")[0])); B = f"{AQUI}/build/{N}"; os.makedirs(B, exist_ok=True)
sp = importlib.util.spec_from_file_location("voz", RAIZ + "/pipeline/voz.py"); voz = importlib.util.module_from_spec(sp); sys.dont_write_bytecode = True; sp.loader.exec_module(voz)
t, lineas, ini = S.get("lead", 0.35), [], []
for i, texto in enumerate(S["lines"]):
    f = f"{B}/l{i}.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{RAIZ}/{S['voice_dir']}/l{i}.mp3", "-af", voz.estirar(S.get('tempo_linea', {}).get(str(i), S['voice_tempo']), S), "-ar", "24000", "-ac", "1", f], check=True)
    d, seg = voz.voz_segmentos(f, S.get("max_pause", {}).get(str(i)))
    d, wt = voz.encajar(f, voz.alinear(texto.split(), seg, d), d, S, i, RAIZ)
    ini.append(t); lineas.append([(w, round(t + a, 3), round(t + b, 3)) for w, a, b in wt])
    fin = t + d; t = fin + S.get("pad", 0.15) + S.get("gaps", {}).get(str(i), 0)
total = fin + S["tail"]
json.dump({"total": total, "inicios": ini, "lineas": lineas, "claves": S["keywords"], "gancho": S["hook"]}, open(B + "/tiempos.json", "w"), ensure_ascii=False)
print("total", round(total, 3))

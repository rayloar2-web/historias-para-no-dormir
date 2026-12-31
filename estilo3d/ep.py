#!/usr/bin/env python3
"""Un solo comando por paso; salida corta (el detalle va a estilo3d/build/N/*.log).
  ep.py voz N                 voz local de cada línea + transcripción (solo muestra las líneas que no coinciden)
  ep.py tiempos N             audio final con efectos + tiempos por palabra (no hace falta el video 2D)
  ep.py fluidez N [a3,a7]     movimiento sin renderizar: tirones, temblor, partes congeladas, pies que patinan, sin arrastre
  ep.py ritmo N               regla del usuario: un suceso cada 2 s (episodios/N_ritmo.json) y cámara nunca quieta (mide de nuevo)
  ep.py tecnicas N            las 10 técnicas de imagen del usuario (después de una hoja): tiene que decir TECNICAS OK
  ep.py hoja N [a3,a7]        un cuadro por toma (o solo esas) -> build/N/hoja.jpg o mirar.png
  ep.py render N [a3,a7]      cuadros (todos o solo esas tomas) + montaje -> videos/N_*_3d.mp4
  ep.py errores ROL           errores ya cometidos de tu rol (leer ANTES de empezar)
  ep.py aprender ROL "qué falló | por qué | qué hacer"   guarda un error corregido (al terminar)
  ep.py control N             control gratis del guion y los tiempos (antes de la voz y antes del render)
  ep.py revisar N             medidas técnicas, saltos, hoja del MP4 final (final.jpg) y nota de 2 modelos Gemini
"""
import glob, json, os, re, shutil, subprocess, sys, time, difflib, unicodedata
from concurrent.futures import ThreadPoolExecutor
if len(sys.argv) < 3: sys.exit(__doc__)
A = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(A); paso, N = sys.argv[1:3]
tomas = sys.argv[3] if len(sys.argv) > 3 else None
REG = R + "/.claude/skills/video-3d/ERRORES.md"; ROLES = "todos direccion guionista gancho guion voz armador animador utilero revisor".split()
if paso in ("errores", "aprender"):
    rol = N.replace("v3d-", ""); reg = open(REG).read()
    if rol not in ROLES: sys.exit("roles: " + " ".join(ROLES))
    filas = [l for l in reg.splitlines() if l.startswith("- [")]
    if paso == "errores": print("\n".join(l for l in filas if l.startswith((f"- [{rol}]", "- [todos]")))); sys.exit()
    t = " ".join((tomas or "").split())
    if t.count("|") != 2 or len(t) > 300: sys.exit('formato: "qué falló | por qué | qué hacer desde el principio" (hasta 300 caracteres)')
    pal = lambda x: set(re.findall(r"[a-záéíóúñ]{5,}", x.lower()))
    igual = [l for l in filas if len(pal(t) & pal(l)) / max(1, min(len(pal(t)), len(pal(l)))) > .55]
    if igual: sys.exit("YA ESTÁ (si se repitió, sumale x2 y proponé un control automático):\n" + igual[0])
    open(REG, "a").write(f"- [{rol}] {t}\n"); print("guardado"); sys.exit()
def fluidez():   # no necesita historia: sirve también para demos
    os.makedirs(f"{A}/build/{N}", exist_ok=True)
    r = subprocess.run(["node", "render.cjs", "ep", N, "--medir"], cwd=A, capture_output=True, text=True)
    if r.returncode or "medidos" not in r.stdout or "ERR" in r.stdout: sys.exit("FALLÓ medir:\n" + (r.stdout + r.stderr)[-1500:])
    subprocess.run(["python3", "fluidez.py", N] + ([tomas] if tomas else []), cwd=A, check=True)
if paso == "fluidez": fluidez(); sys.exit()
if paso == "ritmo":
    r = subprocess.run(["node", "render.cjs", "ep", N, "--medir"], cwd=A, capture_output=True, text=True)
    if r.returncode or "medidos" not in r.stdout or "ERR" in r.stdout: sys.exit("FALLÓ medir:\n" + (r.stdout + r.stderr)[-1500:])
    subprocess.run(["python3", "ritmo.py", N], cwd=A, check=True); sys.exit()
hist = glob.glob(f"{R}/pipeline/stories/{N}_*.json")
if len(hist) != 1: sys.exit(f"se esperaba una historia {N}_*.json y hay {len(hist)}")
hist = hist[0]; S = json.load(open(hist)); B = f"{A}/build/{N}"; os.makedirs(B, exist_ok=True)
VID = f"{R}/videos/{os.path.basename(hist)[:-5]}_3d.mp4"
MODELOS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]

ELEGI = S.get("serie") == "elegi"; RANGO = (80, 105) if ELEGI else (50, 58); PESO = 80 if ELEGI else 50   # nicho A/B medido el 29/12/2026 (ELEGI.md)
def control():   # errores ya cometidos que se pueden comprobar sin gastar tokens
    L = S["lines"]; todo = " ".join(L); m = []
    pal = len(todo.split()); lo, hi = (235, 300) if ELEGI else (140, 170)
    if not lo <= pal <= hi: m.append(f"{pal} palabras (van {lo} a {hi})")
    if len(S["title"]) > 100: m.append(f"título de {len(S['title'])} caracteres (máximo 100)")
    for x in ("like", "comentame", "subscribite", "bebé Jesús"):
        if re.search(rf"\b{x}\b", todo, re.I): m.append(f'palabra que la voz dice mal: "{x}"')
    for i, l in enumerate(L):
        if re.search(r"(^|[.?!] )[AB]:", l): m.append(f'l{i}: escribir "La A:" / "La B:"')
        if len(l.split()) > 18: m.append(f"l{i}: {len(l.split())} palabras, partirla (máximo 18)")
    limpio = re.sub(r"[^a-záéíóúñ ]", "", todo.lower())
    m += [f'clave que no se dice: {k}' for k in S["keywords"] if k.lower() not in limpio.split()]
    if ELEGI:
        if "parte dos" in L[-1].lower() and not any(re.search(r"eleg[íi]s vos|vos eleg[íi]s|vos decid[íi]s", l, re.I) for l in L[:4]): m.append('falta "al final elegís vos" en las primeras 4 líneas')
        if not (re.search(r"(La|Opción) A\b", todo) and re.search(r"(La|Opción) B\b", todo) and "parte" in L[-1].lower()): m.append("faltan las dos opciones o el pedido de voto con la parte siguiente")
    for c in S.get("cues", []):
        if c["line"] >= len(L) or c.get("word", 0) >= len(L[c["line"]].split()): m.append(f"efecto {c['type']} apunta a una palabra que no existe ({c['line']},{c.get('word')})")
    for k in ("gaps", "max_pause", "tempo_linea", "voz"): m += [f"{k}: línea {i} no existe" for i in S.get(k, {}) if int(i) >= len(L)]
    if os.path.exists(B + "/tiempos.json"):
        T = json.load(open(B + "/tiempos.json")); W = [[w[0] for w in l] for l in T["lineas"]]
        if W != [l.split() for l in L]: m.append("tiempos.json no corresponde a este guion: correr `ep.py tiempos`")
        elif not RANGO[0] <= T["total"] <= RANGO[1]: m.append(f"dura {T['total']:.1f} s (va de {RANGO[0]} a {RANGO[1]})")
        elif ELEGI:
            op = T["total"] - next((T["lineas"][i][0][1] for i, l in enumerate(L) if l.startswith(("La A", "Opción A"))), T["total"])
            if op < 10: m.append(f"pantalla de opciones de {op:.1f} s (mínimo 10)")
    print("CONTROL OK" if not m else "CONTROL MAL:\n- " + "\n- ".join(m)); return not m

def correr(nombre, cmd, cwd=A, env=None, ok=(0,)):
    with open(f"{B}/{nombre}.log", "w") as f: r = subprocess.run(cmd, cwd=cwd, stdout=f, stderr=subprocess.STDOUT, env={**os.environ, **(env or {})})
    txt = open(f"{B}/{nombre}.log").read()
    if r.returncode not in ok: sys.exit(f"FALLÓ {nombre} (código {r.returncode}); últimas líneas:\n" + "\n".join(txt.splitlines()[-12:]))
    return txt

def voz():
    if not control(): print("OJO: corregir el guion antes de pagar la voz (lo de tiempos.json se arregla solo después)")
    correr("voz", ["python3", "pipeline/gen_voice_cosy.py", hist], R)
    sys.path.insert(0, R + "/pipeline"); import gemini_review as g   # carga la clave de .env sin mostrarla
    c = g.genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    norm = lambda s: re.sub(r"[^a-z0-9 ]", "", unicodedata.normalize("NFD", s.lower())).split()
    def una(i):
        a = open(f"{R}/{S['voice_dir']}/l{i}.mp3", "rb").read()
        for m in MODELOS:
            try: return i, c.models.generate_content(model=m, contents=[g.types.Part.from_bytes(data=a, mime_type="audio/mp3"), "Transcribí literal este audio en español. Solo el texto."]).text.strip()
            except Exception as e: err = type(e).__name__
        return i, None if err else None
    mal = 0
    with ThreadPoolExecutor(4) as p:
        for i, t in p.map(una, range(len(S["lines"]))):
            if t is None: print(f"l{i}: NO se pudo transcribir"); mal += 1; continue
            k = difflib.SequenceMatcher(None, norm(S["lines"][i]), norm(t)).ratio()
            if k < 0.93: print(f"l{i} {k:.2f}\n  guion: {S['lines'][i]}\n  oído:  {t}"); mal += 1
    print(f"voz lista: {len(S['lines'])} líneas, {mal} para mirar")

def tiempos():
    w = f"{B}/audio_work"
    aux = f"{B}/{os.path.basename(hist)}"   # el motor 2D exige escenas: relleno solo en la copia
    json.dump({**S, "scenes": S.get("scenes") or ["negro"] * len(S["lines"]), "allow_legacy": True, "sub_cy": S.get("sub_cy", 985)}, open(aux, "w"), ensure_ascii=False)
    correr("audio", ["python3", "-I", R + "/pipeline/make_video.py", aux, B + "/x.mp4", w], R, {"SOLO_TIEMPOS": "1"})
    shutil.copy(w + "/audio.wav", B + "/audio.wav"); print(correr("tiempos", ["python3", "preparar_ep.py", N]).strip())
    T = json.load(open(B + "/tiempos.json"))
    if not RANGO[0] <= T["total"] <= RANGO[1]: print("OJO: fuera de %d-%d s" % RANGO)
    for i, li in enumerate(T["lineas"]): print(i, "%.2f" % li[0][1], " ".join(w for w, _, _ in li))

def hoja():
    correr("uno", ["node", "render.cjs", "ep", N, "--uno"] + (["--tomas", tomas] if tomas else []))
    if tomas: correr("mirar", ["python3", "mirar.py", N, tomas]); print(B + "/mirar.png")
    else:
        correr("hoja", ["python3", "montar_ep.py", N, "--hoja"])
        from PIL import Image
        im = Image.open(B + "/hoja.png").convert("RGB"); im.resize((im.width * 5 // 8, im.height * 5 // 8), Image.LANCZOS).save(B + "/hoja.jpg", quality=88); print(B + "/hoja.jpg")
    print(correr("luma", ["python3", "luma.py", N]).strip())

def tecnicas():   # las 10 técnicas obligatorias (usuario, 29/12/2026); después de una hoja o un render
    d = json.load(open(f"{A}/build/{N}/tecnicas.json")); cod = open(f"{A}/episodios/{N}.js").read()
    ap = [float(x) for x in re.findall(r"apert: ([\d.]+)", cod)]
    ok = {"ruido procedural": d["materiales"], "mapa de normales": d["normales"], "rugosidad": d["materiales"], "oclusión ambiental": 1, "sombras suaves": d["sombras"], "dispersión subsuperficial": d["piel"],
          "reflejos planares": d["reflejos"], "luz de contorno": d["contorno"] and cod.count("borde:"), "profundidad de campo": not ap or max(ap) > 0, "mapeo tonal": 1}
    mal = [k for k, v in ok.items() if not v]; print("TECNICAS OK (10 de 10)" if not mal else "FALTA: " + ", ".join(mal), d)

def render():
    if not control(): sys.exit("corregir antes de renderizar")
    print(correr("render", ["node", "render.cjs", "ep", N, "--procesos", "4"] + (["--tomas", tomas] if tomas else [])).strip().splitlines()[-1])
    print(correr("montar", ["python3", "montar_ep.py", N]).strip().splitlines()[-1])

def sin_registrar():   # usuario, 31/12/2026: todo error corregido queda registrado
    f = B + "/correcciones.txt"; reg = [l for l in open(REG) if re.search(rf"\b{N}\b", l)]
    return [c for c in dict.fromkeys(open(f).read().split()) if not any(re.search(rf"\b{re.escape(c)}\b", l) for l in reg)] if os.path.exists(f) else []
def revisar():
    falta = sin_registrar()
    if falta: sys.exit(f"FALTA REGISTRAR lo que se corrigió en: {', '.join(falta)}\nPor cada una: ep.py aprender ROL \"qué falló ({N}, TOMA) | por qué | qué hacer\". Después repetí revisar.")
    import numpy as np
    from PIL import Image
    J = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,avg_frame_rate:format=duration,size", "-of", "json", VID]))
    v = [s for s in J["streams"] if s["codec_type"] == "video"][0]; T = json.load(open(B + "/tiempos.json")); d, mb = float(J["format"]["duration"]), int(J["format"]["size"]) / 1e6
    fs = sorted(glob.glob(B + "/cuadros/*.jpg"))
    def mini(f): im = Image.open(f); im.draft("L", (135, 240)); a = np.asarray(im.convert("L").resize((68, 120)), float); return (a - a.mean()) / (a.std() + 1) * 40   # sin contar destellos parejos de luz
    def oir(): return re.search(r"max_volume: (\S+)", subprocess.run(["ffmpeg", "-i", VID, "-af", "volumedetect", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr)[1]
    def nota(m):
        q = f"{B}/{m}.mp4"; shutil.copy(VID, q); 
        for espera in (0, 8, 20):   # 503/429 pasajeros
            time.sleep(espera); r = subprocess.run(["python3", R + "/pipeline/gemini_review.py", q, "--story", hist], capture_output=True, text=True, env={**os.environ, "GEMINI_MODEL": m})
            if r.stdout.strip().startswith("{"): break
        os.remove(q)
        try: j = json.loads(r.stdout); return f"{m}: {j['score']} | {j.get('summary', '')}" + "".join(f"\n   {x['t']} [{x['severity']}] {x['detail']} -> {x['fix']}" for x in j["issues"])
        except Exception: return f"{m}: SIN NOTA ({(r.stderr.strip().splitlines() or ['?'])[-1][:160]})"
    with ThreadPoolExecutor(6) as p:
        gs = [p.submit(nota, m) for m in MODELOS]; o = p.submit(oir)
        M = list(p.map(mini, fs)); ids = [json.load(open(f[:-3] + "json"))["id"] for f in fs]
        dif = [0] + [float(np.abs(M[i] - M[i - 1]).mean()) for i in range(1, len(M))]; saltos, quieta = [], {}
        for i in range(2, len(M) - 1):
            if ids[i] != ids[i - 1]: continue
            quieta.setdefault(ids[i], []).append(dif[i]); vec = [dif[k] for k in (i - 1, i + 1) if ids[k] == ids[k - 1]]
            if vec and dif[i] > 6 and dif[i] > 4 * max(vec): saltos.append(f"{ids[i]} {i / 24:.1f}s")
        malo = [n for n, x in (("tamaño", (v["width"], v["height"]) == (1080, 1920)), ("fps", v["avg_frame_rate"] == "24/1"), ("duración", abs(d - T["total"]) < .12), ("%d-%d s" % RANGO, RANGO[0] <= d <= RANGO[1]), ("peso", mb < PESO), ("pico", float(o.result()) <= -1.5)) if not x]
        print(f"técnico: {'OK' if not malo else 'MAL: ' + ', '.join(malo)} | {d:.2f} s, {mb:.0f} MB, pico {o.result()} dB")
        print("saltos dentro de una toma:", ", ".join(saltos) or "ninguno", "| tomas casi quietas:", ", ".join(k for k, x in quieta.items() if np.mean(x) < .12) or "ninguna")
        orden = list(dict.fromkeys(ids)); t = [ids.index(k) / 24 + ids.count(k) / 24 * .6 for k in orden]; print("tomas:", " ".join(f"{k}@{x:.1f}" for k, x in zip(orden, t)))
        subprocess.run(["python3", R + "/pipeline/hoja.py", VID, B + "/final.png"] + ["%.2f" % x for x in t], check=True)
        im = Image.open(B + "/final.png"); im.resize((im.width * 4 // 5, im.height * 4 // 5), Image.LANCZOS).save(B + "/final.jpg", quality=88); print(B + "/final.jpg")
        for g in gs: print(g.result())

pasos = {"control": control, "tecnicas": tecnicas, "voz": voz, "tiempos": tiempos, "hoja": hoja, "render": render, "revisar": revisar}
if paso not in pasos: sys.exit(__doc__)
pasos[paso]()

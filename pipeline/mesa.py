"""Escena de mesa con 5 comensales y camara virtual (primeros planos nitidos). Genera props y las tomas del 120.
Uso: python3 pipeline/mesa.py"""
import json, os, sys
R = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(R), ".cache", "pylib"))
import cairosvg
CAT = os.path.join(R, "assets", "catalogo"); K_ = "#10131f"
XS = [.115, .305, .5, .695, .885]; QUIEN = ["L_ABUELA", "L_VECINA", "L_JOVEN", "L_CHICA", "L_NINO"]; ALTO = [.335, .36, .365, .36, .30]; PIE = .745
TOFF = [.2, 1.1, 0, 2.0, 2.8]

def svg(name, w, h, body, vb=None, out=None):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb or f"0 0 {w} {h}"}">{body}</svg>'
    cairosvg.svg2png(bytestring=s.encode(), write_to=os.path.join(CAT, name + ".png"), output_width=out or w)

def comida(x, llena):
    y = 1168; o = f'<ellipse cx="{x}" cy="{y+8}" rx="80" ry="27" fill="#000" opacity=".22"/><ellipse cx="{x}" cy="{y}" rx="78" ry="26" fill="#f4f1ea" stroke="{K_}" stroke-width="5"/><ellipse cx="{x}" cy="{y-2}" rx="54" ry="16" fill="#dcd7cc"/>'
    if llena: o += f'<path d="M{x-46} {y-6} q8 -38 44 -34 q34 4 30 32 q-30 16 -74 2z" fill="#b4652c" stroke="{K_}" stroke-width="5"/><circle cx="{x+34}" cy="{y-10}" r="15" fill="#e9c46a" stroke="{K_}" stroke-width="4"/><circle cx="{x+20}" cy="{y+4}" r="9" fill="#5fae5a"/><circle cx="{x+44}" cy="{y+4}" r="8" fill="#5fae5a"/><path d="M{x-28} {y-26} q12 -8 26 -2" stroke="#e59a5c" stroke-width="5" fill="none"/>'
    else: o += f'<path d="M{x-28} {y+2} l46 -12" stroke="#fffdf4" stroke-width="10" stroke-linecap="round"/><circle cx="{x-30}" cy="{y-3}" r="8" fill="#fffdf4" stroke="{K_}" stroke-width="3"/><circle cx="{x+20}" cy="{y-14}" r="8" fill="#fffdf4" stroke="{K_}" stroke-width="3"/><path d="M{x-10} {y+9} l5 3 M{x+26} {y+4} l5 3" stroke="#a0622f" stroke-width="5"/>'
    return o + f'<path d="M{x+92} {y-14} v34" stroke="#c9ced8" stroke-width="6"/>'

def mesa(name, llenos, prendida):
    b = f'<path d="M-900 1075 H1980 V1240 H-900Z" fill="#efe6d6" stroke="{K_}" stroke-width="6"/><path d="M-900 1096 H1980 V1112 H-900Z" fill="#b32a3f"/><path d="M-900 1240 H1980 V1960 H-900Z" fill="#a3253a" stroke="{K_}" stroke-width="6"/>'
    for i in range(-9, 21): b += f'<path d="M{i*96} 1246 q{14 if i%2 else -14} 300 0 714" stroke="#7c1a2c" stroke-width="14" fill="none"/>'
    b += '<path d="' + "".join(f'M{i*216} 1262 q108 90 216 0 ' for i in range(-4, 10)) + '" stroke="#1f6b4a" stroke-width="24" fill="none" stroke-linecap="round"/>'
    for i in range(-4, 10): b += f'<circle cx="{i*216}" cy="1262" r="17" fill="#ffd45a" stroke="{K_}" stroke-width="4"/><circle cx="{i*216+108}" cy="1312" r="13" fill="#e8465a" stroke="{K_}" stroke-width="4"/>'
    for i, x in enumerate(XS): b += comida(int(x * 1080), i in llenos)
    for x in (220, 640, 850): b += f'<path d="M{x-17} 1068 h34 l-6 36 h-22z M{x} 1104 v26 M{x-14} 1132 h28" fill="#8fb7d6" stroke="{K_}" stroke-width="5"/>'
    b += f'<rect x="424" y="1010" width="38" height="112" rx="10" fill="#25553f" stroke="{K_}" stroke-width="5"/><rect x="433" y="972" width="20" height="44" fill="#25553f" stroke="{K_}" stroke-width="5"/><rect x="424" y="1046" width="38" height="36" fill="#f0e3c0"/>'
    b += f'<ellipse cx="632" cy="1216" rx="0" ry="0"/><path d="M610 1128 h-40 v-60 h34 v60" fill="#fff4dc" stroke="{K_}" stroke-width="5"/><ellipse cx="588" cy="1132" rx="38" ry="11" fill="#c79a4a" stroke="{K_}" stroke-width="5"/><path d="M587 1068 v-12" stroke="{K_}" stroke-width="5"/>'
    svg(name, 2880, 885, b, "-900 1070 2880 885" if 0 else "-900 968 2880 992", 4000)

def props():
    mesa("L_COMIDA_A", {0, 1, 2, 3, 4}, 0); mesa("L_COMIDA_B", {2, 3}, 0)
    T = 'font-family="Inter" font-weight="900" text-anchor="middle"'
    for i in range(5): svg(f"L_N{i+1}", 200, 200, f'<circle cx="100" cy="100" r="86" fill="#ffd62e" stroke="{K_}" stroke-width="14"/><text x="100" y="147" font-size="132" {T} fill="{K_}">{i+1}</text>')
    for i, tx in enumerate(("NO PARPADEA", "NO COME", "NO TIENE SOMBRA")):
        svg(f"L_PISTA{i+1}", 1000, 230, f'<rect x="10" y="10" width="980" height="210" rx="40" fill="{K_}" stroke="#ffd62e" stroke-width="10"/><text x="500" y="84" font-size="58" {T} fill="#ffd62e">PISTA {i+1}</text><text x="500" y="176" font-size="{88 if i<2 else 78}" {T} fill="#fff">{tx}</text>')
    svg("L_TICK", 200, 200, f'<circle cx="100" cy="100" r="86" fill="#39b36b" stroke="{K_}" stroke-width="14"/><path d="M56 104 l32 32 l58 -68" fill="none" stroke="#fff" stroke-width="26"/>')
    svg("L_QM", 200, 200, f'<circle cx="100" cy="100" r="86" fill="#e5283f" stroke="{K_}" stroke-width="14"/><text x="100" y="148" font-size="136" {T} fill="#fff">?</text>')
    svg("L_SI", 400, 220, f'<rect x="10" y="10" width="380" height="200" rx="50" fill="#39b36b" stroke="{K_}" stroke-width="14"/><text x="200" y="158" font-size="138" {T} fill="#fff">SÍ</text>')
    svg("L_NO", 400, 220, f'<rect x="10" y="10" width="380" height="200" rx="50" fill="#e5283f" stroke="{K_}" stroke-width="14"/><text x="200" y="158" font-size="138" {T} fill="#fff">NO</text>')
    svg("L_ARO", 500, 700, '<path d="M250 22 C420 10 480 200 474 370 C468 560 380 684 238 678 C90 672 20 520 28 330 C36 150 120 30 290 40" fill="none" stroke="#e5283f" stroke-width="26" stroke-linecap="round"/>')
    svg("L_LLAMA", 120, 200, '<path d="M60 8 C96 70 112 104 104 142 C98 178 80 192 60 192 C40 192 20 178 16 142 C10 104 34 74 60 8Z" fill="#ff9a2e"/><path d="M60 76 C80 112 86 130 82 152 C78 172 70 182 60 182 C48 182 40 172 38 152 C36 130 46 110 60 76Z" fill="#fff0a8"/>')
    svg("L_OJOS", 130, 50, '<ellipse cx="22" cy="25" rx="17" ry="20" fill="#fff"/><ellipse cx="108" cy="25" rx="17" ry="20" fill="#fff"/><circle cx="22" cy="27" r="7" fill="#10131f"/><circle cx="108" cy="27" r="7" fill="#10131f"/>', out=390)
    est = "".join(f'<circle cx="{x}" cy="846" r="30" fill="{c}" stroke="{K_}" stroke-width="8"/><rect x="{x-9}" y="802" width="18" height="16" fill="#e9c46a" stroke="{K_}" stroke-width="5"/>' for x, c in ((90, "#e5283f"), (170, "#39b36b"), (905, "#e5283f")))
    svg("L_MARCO", 1100, 1000, f'<rect x="50" width="1000" height="780" fill="{K_}"/><rect x="62" y="12" width="976" height="756" fill="#c39a52"/><rect x="110" y="60" width="880" height="660" fill="{K_}"/><rect x="120" y="70" width="860" height="640" fill="#8d9a9e"/><rect x="120" y="560" width="860" height="150" fill="#6d5a52"/><rect x="4" y="874" width="1092" height="60" fill="#7a4a30" stroke="{K_}" stroke-width="8"/>{est}<path d="M20 940 q90 90 176 0 q88 90 176 0 q88 90 176 0 q88 90 176 0 q88 90 176 0 q88 90 176 0" stroke="#1f6b4a" stroke-width="22" fill="none"/><path d="M300 780 v94 M800 780 v94" stroke="{K_}" stroke-width="20"/>')

def cam(K, cx, cy, p): return [round(.5 + (p[0] - cx) * K, 4), round(.47 + (p[1] - cy) * K, 4)]

def toma(esc="comedor", K=1.0, c=(.5, .42), c1=None, mesa="A", z=(1.0, 1.07), gente=None, nums=False, extra=(), sombras=.34, fz=(.5, .5), quienes=range(5), t=None):
    """K = zoom de la camara virtual, c = centro (coordenadas de la mesa), c1 = centro final (paneo)"""
    gente = gente or {}; L = []; c1 = c1 or c; T = t or [0, 0]
    def P(p, off=0):
        d = dict(p0=cam(K, *c, p))
        if c1 != c: d.update(p1=cam(K, *c1, p), t=T, ease="io")
        return d
    vela = esc == "comedor_vela"
    for i in quienes:
        g = dict(gente.get(i, {})); an = g.pop("anim", "idle"); num = g.pop("num", nums); tick = g.pop("tick", None); qm = g.pop("qm", None)
        x, a = XS[i], ALTO[i]
        if i != 2 and esc != "comedor_osc":   # el narrador NUNCA tiene sombra
            sx, sy, sa = (x + (x - .5) * .22, PIE - .13, a * 1.30) if vela else (x + .045, PIE - .012, a * 1.04)
            L.append(dict(rig=QUIEN[i], pie=1, fixs=1, nosh=1, s0=round(sa * K, 4), sil=.86 if vela else sombras, anim="idle", toff=TOFF[i], ord=-3, **P((sx, sy))))
        d = dict(rig=QUIEN[i], pie=1, fixs=1, nosh=1, s0=round(a * K, 4), anim=an, toff=TOFF[i], ord=.1 + i * .01, **P((x, PIE)))
        if i == 2: d["noblink"] = True; d["toff"] = 0
        d.update(g); L.append(d); top = PIE - a - .052
        if num: L.append(dict(src=f"L_N{i+1}", luz=0, hud=1, ord=5, s0=.052 * K, **P((x, top))))
        for s_, w_ in ((tick, "L_TICK"), (qm, "L_QM")):
            if s_ is not None: L.append(dict(src=w_, luz=0, hud=1, ord=6, tw=s_, s0=.09 * K, s1=.056 * K, p0=cam(K, *c, (x, top))))
    my = (968 + 992 / 2) / 1920
    L.append(dict(src="L_COMIDA_" + mesa, ord=2, s0=round(992 / 1920 * K, 4), **(dict(dark=.86) if esc == 'comedor_osc' else {}), **P(((-900 + 1440) / 1080, my))))
    if vela: L.append(dict(src="L_LLAMA", luz=0, ord=3, s0=.034 * K, sway=[5, 1.1], **P((587 / 1080, .535))))
    L += [dict(luz=0, hud=1, ord=8, **e) for e in extra]
    return dict(esc=esc, z=list(z), f=[list(fz), list(fz)], hand=.12, layers=L)

if __name__ == "__main__":
    props(); D = {}; S = json.load(open(os.path.join(R, "stories", "120_quien_sobra.json"))); sc = []; cu = []
    def linea(*tomas):
        i = len(sc); ids = []
        for j, (w, t) in enumerate(tomas): k = f"img_120_a{i}{'abcdef'[j]}"; D[k] = t; ids.append(k)
        sc.append("+".join(ids)); cu.append([w for w, _ in tomas])
    pista = lambda n: dict(src=f"L_PISTA{n}", p0=[.5, .15], s0=.088)
    mira = lambda dx, dy=0: dict(gaze=[dx, dy])
    J = (.5, .47); hook = toma(nums=True, z=(1.09, 1.0))
    linea((0, hook), (7, toma(K=1.75, c=(.22, .48), c1=(.80, .48), t=[0, 1.9], nums=True, z=(1, 1.02))))
    foto = dict(esc="comedor", z=[1.0, 1.12], f=[[.5, .48], [.5, .48]], hand=.12, layers=[dict(src="L_MARCO", p0=[.5, .462], s0=.50, luz=0, ord=0)] + [dict(rig=q, pie=1, fixs=1, nosh=1, p0=[x, .575], s0=h, sil=.93, anim="still", ord=1) for q, x, h in (("L_ABUELA", .24, .25), ("L_VECINA", .41, .275), ("L_CHICA", .59, .275), ("L_NINO", .76, .215))])
    linea((0, foto), (7, toma(nums=True, z=(1.0, 1.1))))
    linea((0, toma(K=2.0, c=(.5, .47), gente={2: dict(anim="scared")})), (3, toma(K=1.45, c=(.68, .48), c1=(.32, .48), t=[0, 1.6], gente={0: mira(9), 1: mira(9), 3: mira(-9), 4: mira(-9)})))
    linea((0, toma(K=2.2, c=(.17, .50), gente={0: dict(mouth="talk", gaze=[9, 2])})), (6, toma(nums=True, extra=[pista(1)])))
    linea((0, toma(K=2.0, c=(.34, .49), gente={1: dict(blinkat=-9, **mira(0))})), (5, toma(K=3.0, c=(.305, .475), z=(1.0, 1.16), extra=[pista(1), dict(src='L_TICK', p0=[.82, .36], s0=.15, s1=.095, tw=8)], gente={1: dict(blink_w=8)})))
    linea((0, toma(mesa="B", nums=True, extra=[pista(2)], z=(1.02, 1.1))), (4, toma(K=2.0, c=(.66, .56), mesa="B", z=(1, 1.1))), (10, toma(K=2.5, c=(.70, .495), mesa="B", gente={3: dict(mouth="talk", gaze=[-8, 0])})))
    linea((0, toma(K=2.0, c=(.5, .48), mesa="B", gente={2: mira(10)})), (4, toma(K=2.1, c=(.69, .50), mesa="B", gente={3: dict(qm=4, gaze=[-10, 3])}, z=(1, 1.14))))
    todos_susto = {i: dict(anim="scared") for i in range(5)}
    linea((0, toma(mesa="B", nums=True, extra=[pista(3)])), (5, toma(esc="comedor_osc", mesa="B", gente={i: dict(dark=.93) for i in range(5)}, extra=[dict(src='L_OJOS', p0=[.5, .513], s0=.0135, a0=0, a1=1, t=[.5, .8])])), (9, toma(esc="comedor_vela", K=2.3, c=(.54, .54), mesa="B", z=(1.12, 1.0))))
    linea((0, toma(esc="comedor_vela", mesa="B", gente={0: dict(tick=1), 1: dict(tick=3), 3: dict(tick=5), 4: dict(tick=7)}, z=(1, 1.05))), (8, toma(esc="comedor_vela", K=1.12, c=(.5, .40), mesa="B", z=(1.0, 1.1))))
    linea((0, toma(esc="comedor_vela", K=1.5, c=(.5, .43), mesa="B", gente={2: dict(qm=0)}, z=(1, 1.1))), (2, toma(esc="comedor_vela", K=2.9, c=(.5, .475), mesa="B", gente={2: dict(ev0=0, ev1=1, ev_w=3)}, z=(1, 1.2))))
    mm = {0: dict(anim="scared", **mira(10)), 1: dict(anim="scared", **mira(10)), 3: dict(anim="scared", **mira(-10)), 4: dict(anim="scared", **mira(-10)), 2: dict(ev0=1, ev1=1, anim="still")}
    linea((0, toma(esc="comedor_vela", mesa="B", gente=mm, z=(1.0, 1.12))), (4, toma(esc="comedor_vela", K=2.2, c=(.17, .50), mesa="B", gente={0: dict(mouth="talk", anim="scared", gaze=[10, 0])})))
    aro = dict(src="L_ARO", p0=[.5, .53], s0=.36, s1=.27, tw=0, sway=[2, .6])
    linea((0, toma(nums=True, extra=[aro], z=(1, 1.1))), (5, toma(K=3.0, c=(.5, .475), gente={2: dict(ev0=0, ev1=1, ev_w=7)}, z=(1, 1.2))))
    linea((0, toma(K=1.9, c=(.68, .54), mesa="B", gente={3: mira(-10, 4)})), (4, toma(K=2.6, c=(.69, .52), mesa="B", gente={3: mira(0)}, z=(1, 1.15))))
    linea((0, toma(K=2.4, c=(.69, .51), mesa="B", gente={3: mira(0)}, extra=[dict(src="L_SI", p0=[.28, .2], s0=.13, s1=.09, tw=7), dict(src="L_NO", p0=[.72, .2], s0=.13, s1=.09, tw=9)], z=(1.02, 1.08))), (10, dict(hook, z=[1.16, 1.09])))
    json.dump(D, open(os.path.join(R, "assets", "120_lay.json"), "w"), ensure_ascii=False)
    S["gaps"] = {"4": .3, "9": 1.15, "11": .9}; S["sub_cy"] = 985
    S["scenes"] = sc; S["cuts"] = cu
    S["cues"] = [dict(line=l, word=w, type=ty, gain=g, dt=dt) for l, w, ty, g, dt in ((0, 0, "sub", .45, 0), (0, 7, "whoosh", .3, 0), (1, 7, "sub", .35, 0), (3, 6, "tap", .4, 0), (4, 5, "tap", .3, 0), (4, 6, "tap", .3, .3), (4, 7, "tap", .3, 0), (4, 8, "clin", .35, 0), (5, 0, "tap", .4, 0), (6, 4, "sub", .3, 0), (7, 0, "tap", .4, 0), (7, 5, "tap", .5, 0), (7, 9, "whoosh", .3, 0), (8, 1, "clin", .2, 0), (8, 3, "clin", .2, 0), (8, 5, "clin", .2, 0), (8, 7, "clin", .2, 0), (9, 3, "sub", .7, 0), (9, 2, "whoosh", .35, 0), (9, 3, "sub", .6, .55), (11, 0, "whoosh", .4, 0), (11, 7, "sub", .6, 0), (13, 7, "tap", .4, 0), (13, 9, "tap", .4, 0))]
    json.dump(S, open(os.path.join(R, "stories", "120_quien_sobra.json"), "w"), ensure_ascii=False, indent=1)

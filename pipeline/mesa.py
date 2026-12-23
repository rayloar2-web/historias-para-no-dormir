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

def hueco():
    """rendija vertical entre dos pliegues del mantel (ojo parado, alto = 2,2 x ancho)"""
    b = f'<path d="M150 0 C192 38 224 82 222 120 C220 162 190 204 150 240 C110 204 80 162 78 120 C76 82 108 38 150 0Z" fill="#7d1626" stroke="{K_}" stroke-width="3" stroke-linejoin="round"/>'
    b += f'<path d="M150 6 C182 44 204 84 203 120 C202 158 182 196 150 234 C118 196 98 158 97 120 C96 84 118 44 150 6Z" fill="#0b0710" stroke="{K_}" stroke-width="3" stroke-linejoin="round"/>'
    b += '<path d="M128 40 C100 74 84 102 90 140 M112 176 Q120 196 138 214 M177 42 C198 66 212 88 213 108 M208 176 Q196 196 180 210" fill="none" stroke="#5a0f1c" stroke-width="4" stroke-linecap="round"/>'
    return b

def cara(sonrisa=False):
    """media cara asomada en lo negro, pelo lacio"""
    b = '<g transform="translate(-9,0)"><path d="M101 118 C99 78 116 56 140 56 C164 56 176 80 176 108 C176 144 162 176 140 182 C120 180 103 154 101 118Z" fill="#241c2b"/>'
    b += '<path d="M99 128 C92 70 116 42 142 42 C170 44 188 70 186 120 L184 166 L176 128 L172 168 L168 106 C162 80 154 68 144 66 C132 82 120 82 112 100 L110 160 L105 128 L101 172Z" fill="#05030a"/>'
    b += '<path d="M124 60 C112 76 108 100 108 126 M160 62 C172 80 176 104 176 130" stroke="#3a2e44" stroke-width="1.6" fill="none"/>'
    if sonrisa: b += '<path d="M112 138 Q138 168 166 136 Q140 154 112 138Z" fill="#05030a" stroke="#8d8494" stroke-width="2" stroke-linejoin="round"/><path d="M122 143 v8 M132 147 v10 M143 147 v10 M154 143 v9" stroke="#8d8494" stroke-width="1.4"/>'
    return b + '</g>'

def ojitos():
    return "".join(f'<circle cx="{x}" cy="98" r="10" fill="#f8f8f0" stroke="{K_}" stroke-width="2"/><circle cx="{x+1}" cy="99" r="3" fill="{K_}"/>' for x in (116, 144))

def dedos():
    """mano izquierda que sale de lo negro y agarra el borde derecho de la tela"""
    b = f'<path d="M200 86 C214 108 214 158 202 180 C190 198 172 210 148 218 L134 190 C160 176 172 154 174 130 C176 106 186 90 200 86Z" fill="#8a9583" stroke="{K_}" stroke-width="4.5" stroke-linejoin="round"/>'
    b += '<path d="M186 110 C188 150 178 184 148 215 L135 190 C160 176 171 156 174 132 C175 122 180 114 186 110Z" fill="#343b35"/>'
    # (base, nudillo, punta, grosor) - largos distintos, abanico leve
    for (x0, y0), (x1, y1), (x2, y2), g in (((190, 96), (237, 79), (278, 94), 19), ((194, 121), (248, 109), (294, 128), 20), ((195, 147), (242, 143), (283, 167), 19), ((190, 171), (226, 175), (254, 197), 16)):
        h = g / 2
        sil = f'M{x0} {y0-h} Q{(x0+x1)/2} {(y0+y1)/2-h+1} {x1-3} {y1-h} Q{x1+4} {y1-h-2} {x1+10} {y1-h+3} L{x2} {y2} L{x1-2} {y1+h*.85} Q{(x0+x1)/2} {(y0+y1)/2+h-3} {x0} {y0+h}'
        b += f'<path d="{sil}Z" fill="#b9c2b0"/>'
        b += f'<path d="M{x0} {y0+1} Q{(x0+x1)/2} {(y0+y1)/2+1} {x1} {y1+1} L{x2} {y2} L{x1-2} {y1+h*.85} Q{(x0+x1)/2} {(y0+y1)/2+h-3} {x0} {y0+h}Z" fill="#8a9583"/>'
        b += f'<path d="{sil}" fill="none" stroke="{K_}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>'
        b += f'<path d="M{x1-3} {y1-h+4} q7 {h*.7} -1 {g*.6}" fill="none" stroke="{K_}" stroke-width="2.6" stroke-linecap="round"/>'
        ux, uy = x2 - x1, y2 - y1; n = (ux * ux + uy * uy) ** .5; ux, uy = ux / n, uy / n
        P = lambda d, l: f"{x2-ux*d-uy*l:.1f} {y2-uy*d+ux*l:.1f}"
        b += f'<path d="M{P(17, -5)} Q{P(7, -7)} {P(-7, 1)} Q{P(6, 5)} {P(17, 2)} Q{P(20, -2)} {P(17, -5)}Z" fill="#2a2430" stroke="{K_}" stroke-width="2" stroke-linejoin="round"/>'
    return b

def mantel(name, *partes, out=1400):
    marco = '<rect width="3" height="3" fill="#a3253a" opacity=".11"/><rect x="327" y="237" width="3" height="3" fill="#a3253a" opacity=".11"/>'
    svg(name, 330, 240, marco + '<g transform="translate(15,0)">' + "".join(partes) + '</g>', out=out)

def cerca():
    """mantel rojo en primer plano con la guirnalda arriba (linea 12)"""
    b = f'<rect width="1200" height="2200" fill="#a3253a"/>'
    for i in range(9): b += f'<path d="M{i*150+10} 0 C{i*150+60} 700 {i*150-40} 1400 {i*150+20} 2200" stroke="#7c1a2c" stroke-width="42" fill="none"/><path d="M{i*150+62} 0 C{i*150+110} 700 {i*150+14} 1400 {i*150+72} 2200" stroke="#b72f45" stroke-width="16" fill="none"/>'
    b += f'<path d="M0 0 H1200 V190 H0Z" fill="#efe6d6" stroke="{K_}" stroke-width="12"/><path d="M0 70 H1200 V112 H0Z" fill="#b32a3f"/>'
    b += '<path d="' + "".join(f'M{i*480-180} 280 q240 200 480 0 ' for i in range(4)) + '" stroke="#1f6b4a" stroke-width="60" fill="none" stroke-linecap="round"/>'
    for i in range(4): b += f'<circle cx="{i*480-180}" cy="280" r="46" fill="#ffd45a" stroke="{K_}" stroke-width="10"/><circle cx="{i*480+60}" cy="392" r="34" fill="#e8465a" stroke="{K_}" stroke-width="10"/>'
    svg("L_MANTEL_CERCA", 1200, 2200, b, out=1800)

def props():
    mantel("L_MANTEL_HUECO", hueco()); mantel("L_MANTEL_DEDOS", dedos()); mantel("L_MANTEL_CARA", cara()); mantel("L_MANTEL_CARAG", cara(True)); mantel("L_MANTEL_LUCES", ojitos())
    cerca()
    mesa("L_COMIDA_C", {2}, 0)
    mesa("L_COMIDA_A", {0, 1, 2, 3, 4}, 0); mesa("L_COMIDA_B", {2, 3}, 0)
    T = 'font-family="Inter" font-weight="900" text-anchor="middle"'
    for i in range(5): svg(f"L_N{i+1}", 200, 200, f'<circle cx="100" cy="100" r="86" fill="#ffd62e" stroke="{K_}" stroke-width="14"/><text x="100" y="147" font-size="132" {T} fill="{K_}">{i+1}</text>')
    for i in range(3): svg(f"L_ORD{i+1}", 200, 200, f'<circle cx="100" cy="100" r="86" fill="#ffd62e" stroke="{K_}" stroke-width="14"/><text x="100" y="136" font-size="104" {T} fill="{K_}">{i+1}ª</text>')
    svg("L_ENQUE", 1000, 230, f'<rect x="10" y="10" width="980" height="210" rx="40" fill="{K_}" stroke="#ffd62e" stroke-width="10"/><text x="500" y="84" font-size="66" {T} fill="#ffd62e">¿EN QUÉ</text><text x="500" y="180" font-size="100" {T} fill="#fff">SEGUNDO?</text>')
    for i, tx in enumerate(("NO PARPADEA", "NO COME", "NO TIENE SOMBRA")):
        svg(f"L_PISTA{i+1}", 1000, 230, f'<rect x="10" y="10" width="980" height="210" rx="40" fill="{K_}" stroke="#ffd62e" stroke-width="10"/><text x="500" y="84" font-size="58" {T} fill="#ffd62e">PISTA {i+1}</text><text x="500" y="176" font-size="{88 if i<2 else 78}" {T} fill="#fff">{tx}</text>')
    svg("L_TICK", 200, 200, f'<circle cx="100" cy="100" r="86" fill="#39b36b" stroke="{K_}" stroke-width="14"/><path d="M56 104 l32 32 l58 -68" fill="none" stroke="#fff" stroke-width="26"/>')
    svg("L_QM", 200, 200, f'<circle cx="100" cy="100" r="86" fill="#e5283f" stroke="{K_}" stroke-width="14"/><text x="100" y="148" font-size="136" {T} fill="#fff">?</text>')
    svg("L_ARO", 500, 700, '<path d="M250 22 C420 10 480 200 474 370 C468 560 380 684 238 678 C90 672 20 520 28 330 C36 150 120 30 290 40" fill="none" stroke="#e5283f" stroke-width="26" stroke-linecap="round"/>')
    svg("L_LLAMA", 120, 200, '<path d="M60 8 C96 70 112 104 104 142 C98 178 80 192 60 192 C40 192 20 178 16 142 C10 104 34 74 60 8Z" fill="#ff9a2e"/><path d="M60 76 C80 112 86 130 82 152 C78 172 70 182 60 182 C48 182 40 172 38 152 C36 130 46 110 60 76Z" fill="#fff0a8"/>')
    svg("L_OJOS", 130, 50, '<ellipse cx="22" cy="25" rx="17" ry="20" fill="#fff"/><ellipse cx="108" cy="25" rx="17" ry="20" fill="#fff"/><circle cx="22" cy="27" r="7" fill="#10131f"/><circle cx="108" cy="27" r="7" fill="#10131f"/>', out=390)
    est = "".join(f'<circle cx="{x}" cy="846" r="30" fill="{c}" stroke="{K_}" stroke-width="8"/><rect x="{x-9}" y="802" width="18" height="16" fill="#e9c46a" stroke="{K_}" stroke-width="5"/>' for x, c in ((90, "#e5283f"), (170, "#39b36b"), (905, "#e5283f")))
    svg("L_MARCO", 1100, 1000, f'<rect x="50" width="1000" height="780" fill="{K_}"/><rect x="62" y="12" width="976" height="756" fill="#c39a52"/><rect x="110" y="60" width="880" height="660" fill="{K_}"/><rect x="120" y="70" width="860" height="640" fill="#8d9a9e"/><rect x="120" y="560" width="860" height="150" fill="#6d5a52"/><rect x="4" y="874" width="1092" height="60" fill="#7a4a30" stroke="{K_}" stroke-width="8"/>{est}<path d="M20 940 q90 90 176 0 q88 90 176 0 q88 90 176 0 q88 90 176 0 q88 90 176 0 q88 90 176 0" stroke="#1f6b4a" stroke-width="22" fill="none"/><path d="M300 780 v94 M800 780 v94" stroke="{K_}" stroke-width="20"/>')

def cam(K, cx, cy, p): return [round(.5 + (p[0] - cx) * K, 4), round(.47 + (p[1] - cy) * K, 4)]

def toma(esc="comedor", K=1.0, c=(.5, .42), c1=None, mesa="A", z=(1.0, 1.07), gente=None, nums=False, extra=(), sombras=.34, fz=(.5, .5), quienes=range(5), t=None, mano=None):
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
    if mano:   # aparicion escondida: (con_cara, x, y) en coordenadas de la mesa; primero se entreabre la tela, despues salen los dedos
        conc, x, y, (t0, du) = mano
        m = dict(s0=round(240 / 1920 * K, 4), **P((x / 1080, y / 1920))); A = [t0, du, .22]; Am = [t0 + .25, du - .25, .2]
        L.append(dict(src="L_MANTEL_HUECO", ord=2.5, asoma=A, **m))
        if conc: L += [dict(src="L_MANTEL_CARA", ord=2.52, luz=0, asoma=A, **m), dict(src="L_MANTEL_LUCES", ord=2.54, luz=0, asoma=A, **m)]
        L.append(dict(src="L_MANTEL_DEDOS", ord=2.6, luz=0, asoma=Am, **m))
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
    linea((0, foto), (7, toma(nums=True, z=(1.0, 1.1), mano=(False, 225, 1400, [.05, 1.06]))))
    linea((0, toma(K=2.0, c=(.5, .47), gente={2: dict(anim="scared")})), (3, toma(K=1.45, c=(.68, .48), c1=(.32, .48), t=[0, 1.6], gente={0: mira(9), 1: mira(9), 3: mira(-9), 4: mira(-9)})))
    linea((0, toma(K=2.2, c=(.17, .50), gente={0: dict(mouth="talk", gaze=[9, 2])})), (6, toma(nums=True, extra=[pista(1)])))
    linea((0, toma(K=2.0, c=(.34, .49), gente={1: dict(blinkat=-9, **mira(0))})), (5, toma(K=3.0, c=(.305, .475), z=(1.0, 1.16), extra=[pista(1), dict(src='L_TICK', p0=[.82, .36], s0=.15, s1=.095, tw=8)], gente={1: dict(blink_w=8)})))
    linea((0, toma(mesa="B", nums=True, extra=[pista(2)], z=(1.02, 1.1), mano=(False, 420, 1400, [.5, 1.15]))), (4, toma(K=2.0, c=(.66, .56), mesa="B", z=(1, 1.1))), (10, toma(K=2.5, c=(.70, .495), mesa="B", gente={3: dict(mouth="talk", gaze=[-8, 0])})))
    linea((0, toma(K=2.0, c=(.5, .48), mesa="B", gente={2: mira(10)})), (4, toma(K=2.1, c=(.69, .50), mesa="B", gente={3: dict(qm=4, gaze=[-10, 3])}, z=(1, 1.14))))
    todos_susto = {i: dict(anim="scared") for i in range(5)}
    linea((0, toma(mesa="B", nums=True, extra=[pista(3)])), (5, toma(esc="comedor_osc", mesa="B", gente={i: dict(dark=.93) for i in range(5)}, extra=[dict(src='L_OJOS', p0=[.5, .513], s0=.0135, a0=0, a1=1, t=[.5, .8])])), (9, toma(esc="comedor_vela", K=2.3, c=(.54, .54), mesa="C", z=(1.12, 1.0))))
    linea((0, toma(esc="comedor_vela", mesa="C", gente={0: dict(tick=1), 1: dict(tick=3), 3: dict(tick=5), 4: dict(tick=7)}, z=(1, 1.05), mano=(True, 225, 1400, [1.0, 1.15]))), (8, toma(esc="comedor_vela", K=1.12, c=(.5, .40), mesa="C", z=(1.0, 1.1))))
    linea((0, toma(esc="comedor_vela", K=1.5, c=(.5, .43), mesa="C", gente={2: dict(qm=0)}, z=(1, 1.1))), (2, toma(esc="comedor_vela", K=2.9, c=(.5, .475), mesa="C", gente={2: dict(ev0=0, ev1=1, ev_w=3)}, z=(1, 1.2))))
    mm = {0: dict(anim="scared", **mira(10)), 1: dict(anim="scared", **mira(10)), 3: dict(anim="scared", **mira(-10)), 4: dict(anim="scared", **mira(-10)), 2: dict(ev0=1, ev1=1, anim="still")}
    linea((0, toma(esc="comedor_vela", mesa="C", gente=mm, z=(1.0, 1.12))), (4, toma(esc="comedor_vela", K=2.2, c=(.17, .50), mesa="C", gente={0: dict(mouth="talk", anim="scared", gaze=[10, 0])})))
    aro = dict(src="L_ARO", p0=[.5, .53], s0=.36, s1=.27, tw=0, sway=[2, .6])
    linea((0, toma(mesa="C", nums=True, extra=[aro], z=(1, 1.1))), (5, toma(mesa="C", K=3.0, c=(.5, .475), gente={2: dict(ev0=0, ev1=1, ev_w=7)}, z=(1, 1.2))))
    bajo = dict(p0=[.5, .56], p1=[.5, .50], t=[0, 1.4], luz=0)
    boca = dict(p0=[.39, .56], s0=.46, luz=0)   # centrado; el subtitulo sube con sub_cy_t
    bajomesa = dict(esc="comedor", z=[1.0, 1.08], f=[[.5, .5], [.5, .5]], hand=.12, layers=[
        dict(src="L_MANTEL_CERCA", s0=1.17, ord=0, **bajo),
        dict(src="L_MANTEL_HUECO", ord=1, asoma=[.05, 30, 1.1], **boca),
        dict(src="L_MANTEL_CARAG", ord=1.5, asoma=[.05, 30, 1.1], **boca),
        dict(src="L_MANTEL_LUCES", ord=1.8, tw=9, **boca),
        dict(src="L_MANTEL_DEDOS", ord=2, asoma=[1.0, 30, .8], **boca)])
    linea((0, toma(mesa="C", K=2.6, c=(.5, .475), gente={2: mira(0, 9)}, z=(1, 1.12))), (4, bajomesa))
    abajo = {i: mira(0, 9) for i in range(5)}
    orden = [dict(src=f"L_ORD{i+1}", p0=[x, .80], s0=.085, s1=.062, tw=i) for i, x in enumerate((.25, .5, .75))]
    linea((0, toma(mesa="C", gente=abajo, extra=orden, z=(1.06, 1.0))), (3, toma(mesa="C", K=1.5, c=(.5, .45), gente=abajo, extra=[dict(src="L_ENQUE", p0=[.5, .2], s0=.1, s1=.088, tw=3)], z=(1, 1.08))), (13, dict(hook, z=[1.16, 1.09])))
    json.dump(D, open(os.path.join(R, "assets", "120_lay.json"), "w"), ensure_ascii=False)
    S["gaps"] = {"4": .3, "9": 1.15, "11": .9, "12": .5}; S["sub_cy"] = 985; S["sub_cy_t"] = [[46.41, 49.2, 300]]
    S["scenes"] = sc; S["cuts"] = cu
    S["cues"] = [dict(line=l, word=w, type=ty, gain=g, dt=dt) for l, w, ty, g, dt in ((0, 0, "sub", .45, 0), (0, 7, "whoosh", .3, 0), (1, 7, "sub", .35, 0), (3, 6, "tap", .4, 0), (4, 5, "tap", .3, 0), (4, 6, "tap", .3, .3), (4, 7, "tap", .3, 0), (4, 8, "clin", .35, 0), (5, 0, "tap", .4, 0), (6, 4, "sub", .3, 0), (7, 0, "tap", .4, 0), (7, 5, "tap", .5, 0), (7, 9, "whoosh", .3, 0), (8, 1, "clin", .2, 0), (8, 3, "clin", .2, 0), (8, 5, "clin", .2, 0), (8, 7, "clin", .2, 0), (9, 3, "sub", .7, 0), (9, 2, "whoosh", .35, 0), (9, 3, "sub", .6, .55), (11, 0, "whoosh", .4, 0), (11, 7, "sub", .6, 0), (12, 9, "sub", .55, 0), (13, 0, "tap", .35, 0), (13, 1, "tap", .35, 0), (13, 2, "tap", .35, 0), (13, 3, "whoosh", .25, 0))]
    json.dump(S, open(os.path.join(R, "stories", "120_quien_sobra.json"), "w"), ensure_ascii=False, indent=1)

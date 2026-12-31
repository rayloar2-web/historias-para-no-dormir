#!/usr/bin/env python3
"""Dibuja el mapa conceptual de reglas: mapa/mapa.json -> mapa/mapa.png. Correr después de cada indicación nueva del usuario."""
import json, os, subprocess, html
A = os.path.dirname(os.path.abspath(__file__)); M = json.load(open(A + "/mapa.json")); e = html.escape
W, FILA, AIRE = 1500, 62, 58; COL = "#e8743b #d9a520 #6fae4f #2fa58e #3f8fd2 #7a78dd #b565c9 #dc5a86 #c98a4b #5fa3b8 #a3a94a".split()
alto = lambda r: len(r["hojas"]) * FILA + AIRE; R = list(enumerate(M["ramas"])); tot = sum(alto(r) for _, r in R); izq, der, s = [], [], 0
hi = hd = 0
for i, r in R:   # reparte parejo, en orden
    if hi <= hd: izq.append((i, r)); hi += alto(r)
    else: der.append((i, r)); hd += alto(r)
H = max(hi, hd) + 160; cy = H / 2 + 50; cx = W / 2; o = []; t = []
for lado, L, h in ((-1, izq, hi), (1, der, hd)):
    y = cy - h / 2 + AIRE / 2
    for i, r in L:
        c = COL[i % len(COL)]; n = len(r["hojas"]); ym = y + n * FILA / 2; x1 = cx + lado * 172; w = 250; xr = cx + lado * (172 + 0)
        bx = cx + lado * 262
        o.append(f'<path d="M{cx},{cy} C{cx + lado * 30},{ym} {cx + lado * 60},{ym} {cx + lado * 110},{ym}" stroke="{c}" stroke-width="7" fill="none" opacity=".9"/>')
        pal = r["nombre"].split(); m = len(pal) // 2 if len(r["nombre"]) > 13 else 0; lin = [" ".join(pal[:m]), " ".join(pal[m:])] if m else [r["nombre"]]
        ph = 40 + 30 * len(lin); a, b = sorted((cx + lado * 100, cx + lado * 312))
        for k, f in enumerate(r["hojas"]):
            yy = y + k * FILA + FILA / 2; q = cx + lado * 312; z = cx + lado * 345
            o.append(f'<path d="M{q},{ym} C{q + lado * 20},{ym} {q + lado * 8},{yy} {z},{yy}" stroke="{c}" stroke-width="2.5" fill="none"/>')
            t.append(f'<text x="{z + lado * 8}" y="{yy + 8}" text-anchor="{"end" if lado < 0 else "start"}" font-size="24" fill="#ece6dc">{e(f if isinstance(f, str) else f[0])}</text>')
        t.append(f'<rect x="{a}" y="{ym - ph / 2}" width="{b - a}" height="{ph}" rx="20" fill="{c}"/>' + "".join(f'<text x="{(a + b) / 2}" y="{ym + 9 + (j - (len(lin) - 1) / 2) * 31}" text-anchor="middle" font-size="27" font-weight="700" fill="#15120f">{e(l)}</text>' for j, l in enumerate(lin)))
        y += alto(r)
t.append(f'<rect x="{cx - 92}" y="{cy - 84}" width="184" height="168" rx="34" fill="#15120f" stroke="#ece6dc" stroke-width="4"/>' + "".join(f'<text x="{cx}" y="{cy + d}" text-anchor="middle" font-size="33" font-weight="800" fill="#ece6dc">{e(l)}</text>' for l, d in zip(M["centro"].split(), (-28, 12, 52))))
t.append(f'<text x="{cx}" y="70" text-anchor="middle" font-size="42" font-weight="800" fill="#ece6dc">Tus indicaciones</text><text x="{cx}" y="108" text-anchor="middle" font-size="22" fill="#a89f92">al {M["actualizado"]}</text>')
open(A + "/_m.html", "w").write(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H:.0f}" font-family="DejaVu Sans,Arial,sans-serif"><rect width="100%" height="100%" fill="#1d1916"/>{"".join(o)}{"".join(t)}</svg>')
js = f"const p=require('playwright');(async()=>{{const b=await p.chromium.launch();const g=await b.newPage({{viewport:{{width:{W},height:{int(H)}}},deviceScaleFactor:2}});await g.goto('file://{A}/_m.html');const f=await g.evaluate(()=>[...document.querySelectorAll('text')].filter(t=>{{const r=t.getBoundingClientRect();return r.left<8||r.right>innerWidth-8}}).map(t=>t.textContent));if(f.length)console.log('SE CORTA:',f);await g.screenshot({{path:'{A}/mapa.png'}});await b.close()}})()"
subprocess.run(["node", "-e", js], check=True); os.remove(A + "/_m.html"); print(A + "/mapa.png")

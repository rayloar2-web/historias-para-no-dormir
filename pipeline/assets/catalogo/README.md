# Catalogo de PNJ y fondos (reutilizar en todos los episodios)
46 recursos (items.json): 12 PNJ de cuerpo entero sobre el maniqui man.svg, 15 fondos F_*, 13 objetos y 6 criaturas. luces.json = luz de cada fondo (usa pipeline/luz.py). v1/ = recursos viejos del 118.
Uso: en assets/<EP>_lay.json, "bg":"F_CALLE", "luz":"farol","dirx":-1 y capas {"src":"L_JOVEN","pie":1,"p0":[x,y_pies],"s0":0.4}. El motor busca primero assets/<EP>/ y luego assets/catalogo/.
Planos (Opus): general s .26-.34, entero s .38-.46 pie .86-.90, medio z 1.35, detalle, cara solo en sustos.

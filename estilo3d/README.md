# estilo3d — estilo oficial del canal: muñecos 3D / cuento oscuro (Three.js en Chromium headless)
Requiere: `npm i` (three), Playwright preinstalado, ffmpeg, numpy, Pillow.

## Hacer un episodio nuevo (N = número)
Antes: `pipeline/stories/N_*.json` + voz en `pipeline/voice/N/`, y el video 2D `videos/N_*.mp4` (de él se copia la pista de audio con efectos).

    python3 preparar_ep.py N                     # tiempos por palabra -> build/N/tiempos.json
    # escribir episodios/N.js (copiar episodios/_plantilla.js; API en REFERENCIA.md)
    node render.cjs ep N --uno                   # un cuadro por toma
    python3 montar_ep.py N --hoja                # hoja -> build/N/hoja.png (mirarla y corregir)
    python3 mirar.py N a3a,a9c                   # algunas tomas más grandes -> build/N/mirar.png
    node render.cjs ep N --procesos 4            # todos los cuadros (~15 min en 4 núcleos)
    node render.cjs ep N --tomas a4a,a12         # rehace solo esas tomas (--cuadros 10,11 para cuadros sueltos)
    python3 montar_ep.py N                       # carteles + subtítulos -> videos/N_*_3d.mp4
    python3 luma.py N                            # brillo medio por toma (luz cálida 60-110, noche azul 30-60)

Una toma: `{ id, en: [línea, palabra], cam: [desde, hasta] ({p,l,f}), foto, pose({t,k,d,T}) }`.
`pose` mueve personajes y devuelve `ov` (carteles: num, gancho, carta, check, globo, duda, grande), `sub` (altura del subtítulo, 0-1),
`subHasta`, `azul` (noche), `expo`, `luzCara`, `borde` (2 luces de contorno), `destello`, `apert`. `T(línea, palabra, fin)` da el tiempo dentro de la toma.
El reparto se restablece en `base()` en cada cuadro (parpadeo automático); `ant(a,b,t)` = gesto con anticipación y asentamiento.
En `--tomas` no cambies cortes: la numeración de cuadros depende de tiempos.json.

## Reutilizable
- Personajes (`lib/reparto.js`): `pulga()` (nena; caras neutra, curiosa, asustada, aliviada, sorpresa), `noel1()` (papá disfrazado: zapatillas azules,
  barba de algodón con elástico `estirar/sacarBarba`, careta `correr(k, fuera)`, `cinturon(v)`), `noel2()` (Noel alto: botas con barro, barba gris, `sonreir(k)`),
  `brazo()` (manga que siempre llega a la mano), `terciopelo()`.
- Personajes de la demo (`lib/personajes.js`): nena, nene, figura encapuchada, santa; piezas: cabezaBase, ojo, mano, mechones, casquete.
- Sets (`lib/set_living.js`): `living(scene)` de Nochebuena (árbol, chimenea, ventana con fuegos, reloj a las 12, perchero MAMÁ/PULGA/PAPÁ, regalos, tren, nieve).
  `lib/set_cuarto.js`, `lib/set_pasillo.js`; living de la demo: `escenas/e3.js`. Ayudas de episodio: `lib/episodio.js`.
- Props (`lib/props.js`): velador, peluche, bloques, tren, libro, marco, ventana, cortina, puerta, regalo, árbol, media, chimenea, pata, pilar.
  `lib/props_ep.js`: huellas de bota, mesita, teléfono con pantalla y su mano.
- `foto` del padre para la pantalla: `node reparto.cjs` y copiar `build/reparto/16.jpg` a `build/N/foto.jpg`.

## Demo original
    python3 audio.py; node render.cjs video 3; python3 montar.py; sh hoja.sh
    node render.cjs foto 1 0.2,0.9

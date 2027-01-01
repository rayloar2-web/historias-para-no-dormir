# Cuentos Que Muerden (repo historias-para-no-dormir)

Canal de YouTube Shorts de terror en español. Un video por día. **Próximo episodio: 130 (historia nueva, la serie del Pombero terminó); 129 ¿QUIÉN LLEGÓ ANTES? (parte 3, final) subido, TVxid383YMk, sale 2027-01-02T00:00Z; 128 MAMÁ PEINA A OTRA (parte 2, ganó B 7 a 1) subido, Maq857cTtnU, sale 2027-01-01T00:00Z; 127 LOS DOS COCOS (parte 1) subido, hOgOtZUBCX0, sale 2026-12-31T00:00Z (ver .claude/skills/video-3d/ELEGI.md; la temática navideña terminó); 126 LA LLORONA subido, uakMHkmycX0, sale 2026-12-30T00:00Z; 125 EL CADEJO subido, 4STqP3VdH1I, sale 2026-12-29T00:00Z; 124 EL SILBÓN subido, IaCsAGykScw, sale 2026-12-28T00:00Z; 123 ELLA DUERME subido, 148dDrKXgM8, sale 2026-12-27T00:00Z; 117 NO LEVANTES renderizado sin subir (Gemini 6); ideas pendientes NO DESATES, NO PIDAS, NO CANTES, NO DESPEGUES, NO BUSQUES; fórmula viral: regla actuando en pantalla, dilema, giro con chiste; motor de capas en pipeline/scenes_extra2.py + assets/118_lay.json)**. **Opus 5.6 a cargo del video completo (idea, guion, dirección, revisión, subida); subagente Sonnet 5.6 (Agent, model sonnet) escribe el código y lee.** (015 subido 2026-12-21; voz local CosyVoice3 gratis, ver VOICESTUDIO.md; híbrido Colab: colab-video/). La voz pronuncia mal 'like': escribir 'dale me gusta'. Flat Glow usado en 008 (usuario aprobó subirlo; sin grano desde el fix del 13-12).

## Las reglas del usuario están en el MAPA
`mapa/mapa.json` es la única fuente (imagen para el usuario: `mapa/mapa.png`). Si otro archivo lo contradice, manda el mapa; si el usuario dice algo nuevo, manda el usuario.
- **Antes de trabajar:** `python3 estilo3d/ep.py errores ROL` muestra tu parte del mapa y los errores ya cometidos (vos: `direccion`).
- **Cada indicación nueva del usuario**, el mismo día: agregarla o corregirla en `mapa/mapa.json` (texto corto + detalle, y los roles que la necesitan), `python3 mapa/dibujar.py`, commit, y mandarle la imagen si cambió algo importante. Pedido del usuario (31/12/2026): "anotá todas las indicaciones que te doy así no ando repitiéndote todo", "ponelo en un mapa conceptual".
- **Cada error corregido:** `ep.py aprender ROL "qué falló (N, toma) | por qué | qué hacer"`. `ep.py revisar` se frena si falta alguno.

## Cómo se hace un episodio
Skill `video-3d` (`.claude/skills/video-3d/SKILL.md`), serie de votos `ELEGI.md`, Instagram `INSTAGRAM.md`. Agentes en `.claude/agents/v3d-*.md`. Aprueba `v3d-jurado`; **no se consulta a Gemini** (solo presta las voces de los personajes, `estilo3d/voces.py`).
**TÉCNICAS DE IMAGEN OBLIGATORIAS (usuario, 29/12/2026), desde el episodio 127:** ruido procedural, mapa de normales, rugosidad, oclusión ambiental, sombras suaves, dispersión subsuperficial, reflejos planares, luz de contorno, profundidad de campo y mapeo tonal. `estilo3d/lib/realce.js` y `post.js` las ponen solas, salvo tres que dependen del episodio: **reflejo planar** en al menos un lugar que se vea (`sueloReflejo(sc,{...})` o el agua de set_rio), **`borde: [rim(...)]`** en cada toma y **`apert`/`foco`** para separar el fondo. Antes del render: `python3 estilo3d/ep.py tecnicas N` = TECNICAS OK.

## Datos fijos
- YouTube por Windsor, cuenta 172166: privado + `publish_at` 00:00Z, categoría 24, no es para niños. Registrar en `videos.md` y actualizar la línea "Próximo episodio" de arriba. No repetir historias (tabla de `videos.md`).
- La clave de Gemini vive solo en `.env` (ignorado por git): nunca imprimirla ni subirla.
- `.cache/` guarda librerías y modelos (ignorado por git). El sistema es Three.js + Python + ffmpeg, no Remotion.
- Catálogo 2D de respaldo: `pipeline/BIBLIOTECA.md`. Reglas viejas del 2D, archivadas: `pipeline/VIEJO_2D.md` (no seguir).

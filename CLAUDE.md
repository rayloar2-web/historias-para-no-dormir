# Historias para no dormir — reglas obligatorias para cada video nuevo

Canal de YouTube Shorts de terror en español. Un video por día. **Próximo episodio: 129 (serie ELEGÍ, parte 3 y final: contar los votos de la 128 el 01/01, ver pipeline/elegi/HISTORIA.md); 128 MAMÁ PEINA A OTRA (parte 2, ganó B 7 a 1) subido, Maq857cTtnU, sale 2027-01-01T00:00Z; 127 LOS DOS COCOS (parte 1) subido, hOgOtZUBCX0, sale 2026-12-31T00:00Z (ver .claude/skills/video-3d/ELEGI.md; la temática navideña terminó); 126 LA LLORONA subido, uakMHkmycX0, sale 2026-12-30T00:00Z; 125 EL CADEJO subido, 4STqP3VdH1I, sale 2026-12-29T00:00Z; 124 EL SILBÓN subido, IaCsAGykScw, sale 2026-12-28T00:00Z; 123 ELLA DUERME subido, 148dDrKXgM8, sale 2026-12-27T00:00Z; 117 NO LEVANTES renderizado sin subir (Gemini 6); ideas pendientes NO DESATES, NO PIDAS, NO CANTES, NO DESPEGUES, NO BUSQUES; fórmula viral: regla actuando en pantalla, dilema, giro con chiste; motor de capas en pipeline/scenes_extra2.py + assets/118_lay.json)**. **Opus 5.6 a cargo del video completo (idea, guion, dirección, revisión, subida); subagente Sonnet 5.6 (Agent, model sonnet) escribe el código y lee.** (015 subido 2026-12-21; voz local CosyVoice3 gratis, ver VOICESTUDIO.md; híbrido Colab: colab-video/). La voz pronuncia mal 'like': escribir 'dale me gusta'. Flat Glow usado en 008 (usuario aprobó subirlo; sin grano desde el fix del 13-12).

## Reglas (no negociables)
**MEMORIA DE ERRORES (usuario, 29/12/2026):** antes de trabajar en un video, `python3 estilo3d/ep.py errores ROL` (vos: `direccion`); después de corregir algo, `ep.py aprender ROL "qué falló | por qué | qué hacer"`. Vale para vos y para todos los agentes. **Todo error corregido se registra, sin excepción (usuario, 31/12/2026), con número y toma: "(128, a5b)"; `ep.py revisar` se niega a seguir si falta alguno.** Registro: `.claude/skills/video-3d/ERRORES.md`.
**VOZ POR PERSONAJE Y OJOS/OÍDOS (usuario, 31/12/2026):** cada personaje habla con su voz (mujer femenina, hombre masculina, monstruo susurro incómodo; narrador, el de siempre): `estilo3d/voces.py`. Ningún agente entrega sin mirar en movimiento y escuchar su parte: skill `ojos-y-oidos` (`estilo3d/sentidos.py`).
**DESDE EL 29/12/2026: serie "ELEGÍ"** (pedido del usuario): historias por partes en las que el público vota A o B en los comentarios y se hace la más votada. Duran **80 a 100 s** (medido en el nicho; las historias sueltas siguen en 50-58 s). Leé `.claude/skills/video-3d/ELEGI.md` antes del paso 1: cambia el calendario y el final de cada guion.
**REGLA DEL USUARIO (27/12/2026), obligatoria para todo episodio que se empiece desde el 28/12/2026 (episodio 126 en adelante); no se aplica a los anteriores:**
1. **Pasa algo cada 2 segundos.** Un suceso es un cambio que se entiende sin sonido: alguien aparece, ataca, cae, se da vuelta, encuentra, pierde o reacciona. Un corte solo, un parpadeo o respirar no cuentan.
2. **La cámara siempre en movimiento**: avance, giro, seguimiento o paneo suave y con motivo, en todas las tomas y también en las pausas. Suave: sin sacudir ni vibrar (el usuario ya rechazó la "licuadora").
**TÉCNICAS DE IMAGEN OBLIGATORIAS (usuario, 29/12/2026), desde el episodio 127:** ruido procedural, mapa de normales, rugosidad, oclusión ambiental, sombras suaves, dispersión subsuperficial, reflejos planares, luz de contorno, profundidad de campo y mapeo tonal. `estilo3d/lib/realce.js` y `post.js` las ponen solas, salvo tres que dependen del episodio: **reflejo planar** en al menos un lugar que se vea (`sueloReflejo(sc,{...})` o el agua de set_rio), **`borde: [rim(...)]`** en cada toma y **`apert`/`foco`** para separar el fondo. Antes del render: `python3 estilo3d/ep.py tecnicas N` = TECNICAS OK.
**EPISODIOS 3D: usar SIEMPRE la skill `video-3d`** (`.claude/skills/video-3d/`; agentes `v3d-gancho`, `v3d-guion`, `v3d-voz`, `v3d-armador`, `v3d-animador`, `v3d-utilero`, `v3d-revisor` en `.claude/agents/`; comandos `estilo3d/ep.py`). Video a 24 cuadros por segundo parejos.
**VIGENTE (usuario, 23-12-2026), manda sobre lo que contradiga abajo:** duración 50-58 s; voz CosyVoice3 local (`gen_voice_cosy.py`); **ESTILO 3D de muñecos (`estilo3d/`, Three.js; ver su README), aprobado por el usuario el 23-12-2026 ("ese estilo me encanta"), uno por día**; el 2D `clean` (`pipeline/BIBLIOTECA.md`) queda solo de respaldo; ideas según el NICHO (`learnings.md`); la animación muestra lo que dice la voz; sin temblor; transformaciones por compresión; monstruo oscuro, sin recuadro rojo.
0. **DURACIÓN MÍNIMA 60 s** (el usuario pidió 60+ s, formato serie: 2-3 mini-historias de temas distintos en un mismo video, ~190-220 palabras, 12-14 líneas). Las historias demasiado cortas no gustan. Si el render da menos de 60 s, alargar las líneas o subir `pad` hasta llegar.
1. **No repetir historias.** Antes de escribir, leer todos los archivos de `pipeline/stories/` y la tabla de `videos.md`. Tema, escenario, personaje y tipo de miedo deben ser distintos de los anteriores. Aplicar lo aprendido en `learnings.md`.
2. **Voz acelerada (+12%).** El valor por defecto ya es `voice_speed = 1.03` (0,92 × 1,12) y `pad = 0.15`. Se puede subir hasta 1,05, nunca bajar. Voz Kokoro `em_alex`. Si Kokoro no está instalado el render se detiene: correr `bash pipeline/setup.sh`. Nunca publicar con la voz robótica (espeak).
3. **Subtítulos en la zona segura inferior.** Valor por defecto `sub_cy = 975` (~450 px del borde inferior en 1080x1920). No subirlos ni taparlos con otros textos.
4. **Loop perfecto.** La última línea debe terminar de modo que se una con el título/gancho inicial (ej.: "…recordá la regla:" → "NO FRENES"). El gancho (`hook`, 2 palabras) se repite como título en los primeros 2,4 s.
5. **Escenas detalladas, nunca figuras geométricas básicas.** Usar solo las escenas de `pipeline/scenes_svg.py` y `pipeline/scenes_v3.py` (`carpov`, `carpov_near`, `mirror`, `seat`, `door`, `road`, `forest`). `make_video.py` rechaza escenas básicas (`house`, `kitchen`, `hall`, `bed`, `shadow`, `moon`). Si la historia necesita un lugar nuevo, **crear una escena nueva en `scenes_svg.py`** con ilustración SVG en capas (parallax, niebla, luz, lluvia/partículas, figuras con detalle) y registrarla en `SVG_SCENES`. La escena debe mostrar lo que dice la línea (si el texto dice "asiento vacío", no mostrar a la chica).
6. **Variedad de escenas:** nunca repetir la misma escena más de 2 veces en un video (ni la mirilla/cama seguidas). Disponibles también: `cam_hall`, `cam_hall_figure`, `window_night`, `living_tv`, `bedroom`, `bed_under`, `door_in*`, `peephole`.
7. **Estilo analog horror (por defecto desde el 003):** poner `"style": "analog"` en el JSON (filtro VHS: REC, timestamp, scanlines, ruido, aberración cromática, tracking). Se aplica en `scenes_analog.py`.
8. **Sonido por capas** en el JSON (`sfx`): lluvia de fondo, motor/ambiente según la escena, un golpe o sonido puntual por giro (frenazo, golpes de puerta) y sub-bass en el giro final. Índices de línea base 0.

## Cómo hacer un episodio
1. `bash pipeline/setup.sh` (una vez por contenedor; instala Kokoro, cairosvg y la fuente).
2. `N=$(python3 pipeline/next_episode.py)`; escribir `pipeline/stories/${N}_titulo.json` (formato abajo).
3. Renderizar: `python3 -I pipeline/make_video.py pipeline/stories/${N}_titulo.json videos/${N}_titulo.mp4 /tmp/work` (1080x1920, 30 fps, ~5 min con 4 núcleos; correr en segundo plano y esperar).
4. Verificar con `ffprobe` (1080x1920, 30 fps, 60–75 s, <50 MB) y mirar fotogramas de inicio, giro y final. Revisar que los subtítulos estén abajo y el asiento/escena coincidan con la narración.
5. Commit y push a `main`. Subir con Windsor `upload_video` (cuenta 172166): privado + `publish_at` a las **21:00 hora Argentina (00:00 UTC)**, horario recomendado para terror (probar otros horarios solo si `learnings.md` lo justifica), `made_for_kids` falso, categoría 24, descripción con aviso de IA ("Contenido hecho con ayuda de inteligencia artificial").
6. Registrar en `videos.md` (id de YouTube, título, gancho, fecha), actualizar la línea "Próximo episodio" de este archivo y hacer push.

## Formato de la historia (JSON)
```json
{
  "title": "...", "hook": ["NO", "FRENES"],
  "lines": ["7 líneas, 60–75 s en total"],
  "scenes": ["una escena por línea, de scenes_svg/scenes_v3"],
  "scare_line": 4,
  "sfx": {"rain": true, "engine": [0, 3], "brake": 1, "knock": 5, "subbass": 6}
}
```
Opcionales: `voice_speed`, `pad`, `lead`, `sub_cy` (los defaults ya cumplen las reglas; no tocarlos a menos que sea para mejorar), `voice` vía `KOKORO_VOICE`.

## Notas técnicas
- El sistema es Python (Pillow + numpy + cairosvg + ffmpeg), **no Remotion**.
- Las librerías y el modelo de voz viven en `.cache/` (ignorado por git).
- El video 002 ya está publicado (`8Obwd66ZU8A`). `stories/002_autoestopista_v2.json` es la variante con el sistema nuevo y no se vuelve a subir.

## Preferencias del usuario (2026-12-10)
- Sonido VHS/ambiente BAJO: debe sentirse en el fondo, nunca tapar la voz ni los subtítulos (bed_gain 0.4, voice_gain 1.7 en analog).
- Mejorar siempre guiones y ganchos (misterio constante, giro por mini-historia) y la animación (más movimiento de cámara/escenas nuevas) cuando sea posible.
- El usuario sube el video a mano cada noche a las 21:00 Argentina; yo lo dejo generado de día y aviso.


## TAREA PRIORITARIA (2026-12-11)
Leer learnings.md sección 'TAREA PRIORITARIA 2026-12-11': mejorar gancho, guion/retención y animación (más fluida y coherente) antes de generar el próximo episodio. Retención actual <45%, likes <3%.

## MODO AUTOMÁTICO (2026-12-11)
Solo 1 video por día, subido automáticamente por Windsor (privado + publish_at 21:00Z). NO hay segundo video manual (ahorro de créditos). 007_perro_audio queda guardado para otro día.

## 008 (2026-12-13)
Gancho: ver 'GANCHO PARA 008' en learnings.md. Estilo Flat Glow de prueba: avisar al usuario con el video y esperar su OK antes de subir.

## REGLAS VISUALES Y DE MOVIMIENTO (2026-12-13, obligatorias)
- Skills instaladas en `.claude/skills/`: gsap-* (easing/timeline), animation-principles + motion-art-direction + javascript-animation (iart-ai/motion-skills), impeccable (tipografía/jerarquía/contraste). Leerlas antes de tocar animación o texto.
- Estética limpia y alto contraste: texto blanco con contorno oscuro, palabra clave resaltada (amarillo en subs, rojo en gancho); un solo foco por plano.
- **Cero movimiento lineal.** Todo se mueve con `pipeline/motion.py` (out_cubic, in_out_cubic, out_back, anticipate, spring, handheld). Entradas con anticipación + overshoot suave; salidas con in_back/ease-in.
- Ningún plano estático: cámara con handheld + respiración continuos, capas con parallax, niebla/partículas. Cada corte = golpe de cámara que se asienta con rebote.
- Ritmo Shorts: cambio visual cada ≤2,5 s, gancho en 2 s, subtítulos con pop de resorte.
- **Revisión Gemini obligatoria** tras cada render: `python3 pipeline/gemini_review.py videos/NNN.mp4 --story pipeline/stories/NNN.json` (usa GEMINI_API_KEY de `.env`, ignorado por git; nunca commitear ni imprimir la clave). Si hay fallos severidad alta (exit 2): corregir y re-renderizar antes de dar por terminado.
- Usuario (2026-12-14): quiere que Gemini dé 9-10/10 antes de subir; iterar (pedir a Gemini qué falta, corregir, re-renderizar). El 009 se subió igual por orden expresa (7/10).

## SKILLS yt-* (2026-12-15, obligatorias en cada episodio nuevo)
- Instaladas en `.claude/skills/` (yt-script, yt-viral, yt-shorts, yt-retention, yt-package, yt-seo...). Voz del canal: `.claude/youtube/voice.md`.
- Antes de escribir: leer voice.md; generar 5 ganchos y puntuarlos con `python3 .claude/skills/yt-script/hookscore.py` (puntúa en inglés: úsalo como referencia); elegir título tipo "Si X, NO Y" (fórmula que más despega en Shorts de terror ES).
- Estructura: gancho 0-3 s, regla numerada (3 reglas), giro antes de la línea 12, pregunta binaria + "dale me gusta y comentame", loop al gancho. 190-205 palabras.
- Tras publicar: `yt-retention` con datos de Windsor para ajustar el siguiente. Título/descripción/tags con `yt-package`/`yt-seo`.
- 011_camara_pasillo.json ya está escrito (175 palabras: alargar a ~195 antes de renderizar).

## ESTILO (2026-12-15): el usuario descartó Flat Glow y VHS/analog. Usar `"style": "clean"` (sin filtro) en los episodios nuevos.

## PIPELINE VISUAL NUEVO (2026-12-16, el que dio 9/10 en el 010)
- Ya no se usan las escenas vectoriales ni filtros. Por episodio: escribir `pipeline/assets/NNN_shots.json` ({style, shots:{a0a:desc,...}}, 1-2 tomas por línea) y correr `GEMINI_SVG_MODEL=gemini-3.5-flash-lite python3 pipeline/gen_svg.py pipeline/assets/NNN_shots.json pipeline/assets/NNN` (Gemini escribe SVG; filtro de calidad descarta vacías; reintenta ante 429).
- En el JSON de la historia: `"style":"clean"`, escenas `img_NNN_a0a+img_NNN_a0b` (el `+` corta a mitad de línea; cargador en `scenes_extra2.py` hace zoom/paneo con easing, polvo y parpadeo).
- Revisión: `gemini_review.py` con GEMINI_MODEL=gemini-3.5-flash (si da 429 usar gemini-3.5-flash-lite). Subir solo con >=9.
- 011_camara_pasillo.json es borrador con escenas viejas: rehacer con este pipeline y ~195 palabras.
- El usuario (2026-12-16) aprobó este estilo ("me encantó"): seguir igual o mejorarlo. No volver a Flat Glow/VHS.

## AUDIO SUAVE (2026-12-18)
El usuario pidió voz más suave/relajada y sin el ruido tipo VHS (lluvia/hiss, eco). En el guion: `"audio":"soft"` (cadena sin eco, lowpass 7.8k), `"voice":"em_santa"` o `"ef_dora"` (Kokoro), `voice_speed` ~0.88, `sfx` sin `rain`, `bed_gain` 0.3. Ver `pipeline/stories/_voz_suave_plantilla.json`. Elegir voz según muestras que el usuario apruebe. El 011 ya publicado usa la voz vieja.
**Voz Piper (2026-12-18):** Kokoro suena robótica; el usuario eligió el estilo de Piper con voz de HOMBRE y más lenta. En el guion: `"engine":"piper"`, `"piper_model":"es_MX-claude-high"`, `"length_scale":1.2-1.3` (más alto = más lento), `"audio":"soft"`. Modelo en `.cache/piper`, lib en `.cache/piperlib` (gitignored; si faltan, bajar de huggingface.co/rhasspy/piper-voices, hosts huggingface.co y us.aws.cdn.hf.co, y `pip install --target .cache/piperlib piper-tts`). A esta velocidad entran ~150-160 palabras en ~65 s (no 200).
**VOZ OFICIAL (2026-12-18, aprobada por el usuario): "Francisco" de vidIQ** (voiceId EK54is7sa3aPFLD9BwCC, hombre latino, tranquilo). Generar con `vidiq_voiceover_generate` (scriptLines, 1 línea por escena; ~14 créditos por video; quote primero con quoteOnly; mantener >=10 créditos, renovación 2027-01-10). Bajar los mp3 de cada línea (host assets.vidiq.com) a `pipeline/voice/NNN/l{i}.mp3`. En el guion: `"engine":"vidiq","voice_dir":"pipeline/voice/NNN","voice_tempo":0.9,"audio":"soft","pad":0.35`, sfx sin rain. Ver `pipeline/stories/012_foto_celular.json`. Guiones ~150 palabras (53 s a velocidad natural; 0.9 -> ~60 s). Si faltan créditos, usar Piper (`engine:"piper"`) y avisar.

**ANIMACIÓN (2026-12-18, pedido del usuario, SIEMPRE):** escenas nunca vacías ni "bloquecitos". 3-4 tomas por línea (cortes rápidos), ilustraciones detalladas con fondo, personaje y objetos que se entiendan tal cual (nada de formas abstractas), y movimiento dentro de la escena (cámara, humo/polvo, personaje que actúa). Más acción visual. En shots.json pedir a Gemini fondos completos con profundidad y acciones concretas. vidIQ generate_video IA cuesta ~360 créditos/60 s: inviable.

## Biblioteca de producción
Personajes, criaturas, animaciones y escenarios reutilizables: ver pipeline/BIBLIOTECA.md (usarlos SIEMPRE en capítulos nuevos; agregar nuevos si falta algo).

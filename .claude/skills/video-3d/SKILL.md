---
name: video-3d
description: Produce de punta a punta un episodio 3D (muñecos, cuento oscuro) del canal de terror "Cuentos Que Muerden" con agentes especializados y el mínimo de tokens. Usar siempre que haya que crear, corregir, revisar o subir un video del canal en estilo 3D, o cuando se dispare la tarea del episodio diario, aunque no se nombre la skill.
---
# Episodio 3D con equipo de agentes

Reparto: **vos (Opus) dirigís y decidís**; los agentes Sonnet leen, programan y miran. Lo caro es arrastrar código e imágenes en contexto: por eso el plan va en un archivo, los comandos pasan por `estilo3d/ep.py` (salida corta) y cada agente arranca limpio.

**DESDE EL 29/12/2026: serie "ELEGÍ"** (pedido del usuario): historias por partes en las que el público vota A o B en los comentarios y se hace la más votada. Leé `ELEGI.md` (en esta carpeta) antes del paso 1: cambia el calendario y el final de cada guion.

**MEMORIA DE ERRORES (usuario, 29/12/2026), también para vos que dirigís:** antes de empezar, `python3 estilo3d/ep.py errores direccion`. Cada agente lee los suyos al arrancar y guarda lo que corrigió al terminar (`aprender`). Cada vez que rechaces algo de un agente, lo marque el jurado o lo diga el usuario, guardalo en el rol que debió evitarlo. Si un error se repite, no alcanza con anotarlo: agregá un control a `ep.py control`. `control N` corre solo antes de la voz y frena el render.
**DURACIÓN:** serie ELEGÍ, 80 a 100 s (`"serie": "elegi"` en el JSON); historias sueltas, 50 a 58 s.

## Reglas de ahorro
- No leas `lib/`, episodios viejos, logs ni `CLAUDE.md`/`learnings.md` enteros: usá grep o tail.
- Pasale al agente la ruta del plan, no el plan pegado.
- **Un agente nuevo por fase.** Retomá al armador con SendMessage solo para una ronda corta de correcciones; retomarlo más veces vuelve a pagar todo su historial.
- Agrupá las correcciones en una sola tanda. Máximo 2 rondas antes del render y 1 después.
- Mirá vos una sola imagen por etapa, y solo si el revisor marca algo GRAVE o antes de publicar (`final.jpg`).
- No esperes activamente: los renders van en segundo plano.

## Pasos (N = número; ver `tail -3 videos.md`)
1. **Encargo (vos)**, según el nicho (`grep -n "NICHO" learnings.md`): tema, fecha, límites y qué se quiere probar, en 3 líneas. El encargo dice también la historia completa con su verdad oculta, los lugares y qué se ve al principio y al final: con eso se arma la ficha que lee el juez del jurado.
   **Guion:** `v3d-guionista` con ese encargo. Escribe cinco guiones distintos y deja `N_opciones.txt` y `ficha.md`. Después lanzás **vos** a `v3d-jurado` ("modo guion, N, rutas"): los críticos dicen en qué línea se irían, debaten, y el juez separa al que retiene del que es pura fachada. Leé vos el ganador entero antes de aceptarlo: si la historia no se entiende o la lógica falla, decidís vos, y lo decís. Guardá las buenas ideas de los perdedores en `pipeline/ideas_banco.md`.
   **Gancho y final:** `v3d-gancho` con el guion ganador, solo si el juez marcó flojo el principio o el final. Deja 4 opciones y las juzga `v3d-jurado` en modo gancho. No cambies después la primera ni la última línea sin volver a leerlas de corrido.
   **JSON (vos):** `pipeline/stories/N_titulo.json` copiando la forma de `121_dos_papa_noel.json` (sin `scenes` ni `cuts`). `gaps` de 1 s o más tras el susto; `cues` para efectos puntuales (clin, sub, whoosh, ring, tap). La última toma repite el encuadre de la primera.
   **Corrección:** `v3d-guion` ("Episodio N") antes de grabar la voz; revisa que cada diálogo sea lo que contestaría una persona real, la continuidad y el final. Aplicá lo GRAVE y MEDIO.
2. **Plan (vos):** `estilo3d/episodios/N.md`, máximo 60 líneas: personajes y set (mirá la lista en `estilo3d/REFERENCIA.md`), luz por tramo y una línea por toma: `a4b | "huellas" | qué se ve, encuadre, qué se mueve, cartel`. Si falta un personaje o lugar, lanzá uno o dos `v3d-utilero` en paralelo con la voz.
3. **Voz y sonido** (desde el 129: pack de sonidos reales `pipeline/sonidos/`, reglas en `v3d-voz.md`)**:** `v3d-voz` ("Episodio N") en segundo plano (~25 min). Dirige cada línea según guion y plan, y deja audio y tiempos listos (`build/N/`). El armador puede empezar por sets y encuadres, pero los cortes necesitan `tiempos.json`.
4. **Armar:** `v3d-armador` ("Episodio N, plan en estilo3d/episodios/N.md").
   **Animar:** `v3d-animador` ("Episodio N") sobre lo que dejó el armador: peso, arrastre, pasos y gestos, medido con `ep.py fluidez N` (no renderiza).
5. **Revisar hoja:** `v3d-revisor` ("N, etapa hoja"). Mandá al armador lo GRAVE y MEDIO en una tanda.
6. **Render:** `python3 estilo3d/ep.py render N` en segundo plano (~15 min). Para corregir después: `render N a4b,a12`, solo esas tomas.
7. **Revisión final, en paralelo:** `python3 estilo3d/ep.py revisar N` y `v3d-revisor`; con eso, `v3d-jurado` ("modo video, N") da el fallo ("N, etapa final"; pedile que compare el primer cuadro con el último). Mirá `final.jpg`. Los "saltos" pueden ser destellos: confirmalos con el revisor.
8. **Cerrar:** commit y push (nunca `.env`), `SendUserFile` con el MP4 y resumen corto: qué falló el jurado, qué quedó flojo, qué no se verificó.
9. **Subir** con Windsor si `v3d-jurado` APRUEBA; si después de 2 vueltas de arreglos no aprueba, preguntarle al usuario. Cuenta 172166, privado, `publish_at` próximo 00:00Z libre, categoría 24, no es para niños, título del JSON de hasta 100 caracteres, "Contenido ficticio. Narración y animaciones generadas con IA.". Una subida por día (cupo desde 08:00Z). Antes, revisá `get_action_history`. Registrá en `videos.md`.

**Agentes baratos (pedido del usuario, 2026-12-26):** Haiku para lo mecánico (voz, armador, buscar o leer datos, comandos); Sonnet solo para programar 3D, guion, gancho y revisar imágenes; nunca Opus como ayudante. Un agente por tarea, sin lanzar otros agentes, con archivos concretos y límite de líneas en el informe. Retomar un agente solo si le queda poco contexto; si ya pasó ~200 mil tokens, abrir uno nuevo con el plan en archivo. Máximo una revisión final por episodio.

Si un tipo de agente `v3d-*` no aparece como disponible, usá `general-purpose` con el `model` que indica su archivo (haiku o sonnet) y empezá el mensaje con: "Leé .claude/agents/v3d-X.md y trabajá según esas instrucciones".

**REGLA DEL USUARIO (27/12/2026), obligatoria para todo episodio que se empiece desde el 28/12/2026 (episodio 126 en adelante); no se aplica a los anteriores:**
1. **Pasa algo cada 2 segundos.** Un suceso es un cambio que se entiende sin sonido: alguien aparece, ataca, cae, se da vuelta, encuentra, pierde o reacciona. Un corte solo, un parpadeo o respirar no cuentan.
2. **La cámara siempre en movimiento**: avance, giro, seguimiento o paneo suave y con motivo, en todas las tomas y también en las pausas. Suave: sin sacudir ni vibrar (el usuario ya rechazó la "licuadora").
El plan (paso 2) lista el suceso de cada tramo de 2 s; antes del render, `python3 estilo3d/ep.py ritmo N` tiene que decir RITMO OK. El control comprueba la lista y la cámara; que el suceso se vea de verdad lo confirma el revisor.
Técnicas de imagen (usuario, 29/12/2026): después de la hoja, `python3 estilo3d/ep.py tecnicas N` tiene que decir TECNICAS OK. Lo que hay que poner a mano: un reflejo planar visible (`sueloReflejo`, ver REFERENCIA.md), `borde` y `apert`/`foco` en las tomas.

**Curiosidad (usuario, 31/12/2026):** antes de la voz, `estilo3d/episodios/N_curiosidad.json` y `python3 estilo3d/ep.py curiosidad N` = CURIOSIDAD OK (y otra vez después de `tiempos`). El gancho es misterio, no daño.

## No negociable
La animación muestra lo que dice la voz. Sin temblor. Transformaciones por compresión o deslizamiento. Monstruo oscuro, sin recuadro rojo. Voz local CosyVoice3. Sin gastar créditos de vidIQ. Siempre honesto con las notas y los defectos.

**Nicho (31/12/2026):** historia en `NICHO_GUION.md`, imagen y sonido en `NICHO_SECUENCIAS.md`. Al dirigir: tema primero (¿qué pierdo y a quién?), un solo peligro que avanza en pasos que se cuentan, cada giro cambia a quién creerle, la prueba ampliada con un solo dato, y Coco se entiende sin sonido. **Dos agentes por tarea (usuario, 31/12/2026):** si un trabajo se puede partir (tomas, voces, tiras), va en dos mitades sin archivos compartidos. Antes de poner título: buscarlo en YouTube, que no exista uno igual reciente.

**Voz por personaje (usuario, 31/12/2026):** cada personaje habla con su voz; los monstruos, en susurros incómodos. Ver `v3d-voz` y `estilo3d/voces.py`.

**Ojos y oídos (usuario, 31/12/2026):** skill `ojos-y-oidos` (`estilo3d/sentidos.py ver|oir`). Todo agente la usa antes de entregar; no aceptes un informe que no diga qué vio y qué escuchó.

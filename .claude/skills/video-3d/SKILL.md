---
name: video-3d
description: Produce de punta a punta un episodio 3D (muñecos, cuento oscuro) del canal de terror "Cuentos Que Muerden" con agentes especializados y el mínimo de tokens. Usar siempre que haya que crear, corregir, revisar o subir un video del canal en estilo 3D, o cuando se dispare la tarea del episodio diario, aunque no se nombre la skill.
---
# Episodio 3D con equipo de agentes

Reparto: **vos (Opus) dirigís y decidís**; los agentes Sonnet leen, programan y miran. Lo caro es arrastrar código e imágenes en contexto: por eso el plan va en un archivo, los comandos pasan por `estilo3d/ep.py` (salida corta) y cada agente arranca limpio.

## Reglas de ahorro
- No leas `lib/`, episodios viejos, logs ni `CLAUDE.md`/`learnings.md` enteros: usá grep o tail.
- Pasale al agente la ruta del plan, no el plan pegado.
- **Un agente nuevo por fase.** Retomá al armador con SendMessage solo para una ronda corta de correcciones; retomarlo más veces vuelve a pagar todo su historial.
- Agrupá las correcciones en una sola tanda. Máximo 2 rondas antes del render y 1 después.
- Mirá vos una sola imagen por etapa, y solo si el revisor marca algo GRAVE o antes de publicar (`final.jpg`).
- No esperes activamente: los renders van en segundo plano.

## Pasos (N = número; ver `tail -3 videos.md`)
1. **Idea (vos)**, según el nicho (`grep -n "NICHO" learnings.md`), distinta de las últimas: idea y giro en 3 líneas.
   **Gancho y final:** `v3d-gancho` con esa idea. Lleva 4 opciones a un tribunal (`estilo3d/tribunal.py`: 10 críticos que debaten y un juez) y devuelve el ganador con su punto débil y el segundo. Seguí la decisión y el arreglo del juez (pedido del usuario), y no cambies después la primera ni la última línea sin volver a leerlas de corrido.
   **Guion (vos)**, desde ese principio y hacia ese final. Escribí `pipeline/stories/N_titulo.json` copiando la forma de `121_dos_papa_noel.json` (sin `scenes` ni `cuts`): gancho 0-3 s que se entiende sin sonido, 12-14 líneas para 50-58 s, pistas justas, giro, pregunta corta para comentar + "dale me gusta", última línea que une con la primera; la última toma repite el encuadre de la primera. `gaps` de 1 s o más tras el susto; `cues` para efectos puntuales (clin, sub, whoosh, ring, tap).
   **Corrección:** `v3d-guion` ("Episodio N") antes de grabar la voz; revisa que cada diálogo sea lo que contestaría una persona real, la continuidad y el final. Aplicá lo GRAVE y MEDIO.
2. **Plan (vos):** `estilo3d/episodios/N.md`, máximo 60 líneas: personajes y set (mirá la lista en `estilo3d/REFERENCIA.md`), luz por tramo y una línea por toma: `a4b | "huellas" | qué se ve, encuadre, qué se mueve, cartel`. Si falta un personaje o lugar, lanzá uno o dos `v3d-utilero` en paralelo con la voz.
3. **Voz y sonido:** `v3d-voz` ("Episodio N") en segundo plano (~25 min). Dirige cada línea según guion y plan, y deja audio y tiempos listos (`build/N/`). El armador puede empezar por sets y encuadres, pero los cortes necesitan `tiempos.json`.
4. **Armar:** `v3d-armador` ("Episodio N, plan en estilo3d/episodios/N.md").
   **Animar:** `v3d-animador` ("Episodio N") sobre lo que dejó el armador: peso, arrastre, pasos y gestos, medido con `ep.py fluidez N` (no renderiza).
5. **Revisar hoja:** `v3d-revisor` ("N, etapa hoja"). Mandá al armador lo GRAVE y MEDIO en una tanda.
6. **Render:** `python3 estilo3d/ep.py render N` en segundo plano (~15 min). Para corregir después: `render N a4b,a12`, solo esas tomas.
7. **Revisión final, en paralelo:** `python3 estilo3d/ep.py revisar N` y `v3d-revisor` ("N, etapa final"; pedile que compare el primer cuadro con el último). Mirá `final.jpg`. Los "saltos" pueden ser destellos: confirmalos con el revisor.
8. **Cerrar:** commit y push (nunca `.env`), `SendUserFile` con el MP4 y resumen corto: qué modelo dio cada nota, qué quedó flojo, qué no se verificó.
9. **Subir** con Windsor si algún modelo da 9 o más; si ninguno llega, preguntarle al usuario. Cuenta 172166, privado, `publish_at` próximo 00:00Z libre, categoría 24, no es para niños, título del JSON de hasta 100 caracteres, "Contenido ficticio. Narración y animaciones generadas con IA.". Una subida por día (cupo desde 08:00Z). Antes, revisá `get_action_history`. Registrá en `videos.md`.

Si un tipo de agente `v3d-*` no aparece como disponible, usá `general-purpose` con `model: sonnet` y empezá el mensaje con: "Leé .claude/agents/v3d-X.md y trabajá según esas instrucciones".

## No negociable
La animación muestra lo que dice la voz. Sin temblor. Transformaciones por compresión o deslizamiento. Monstruo oscuro, sin recuadro rojo. Voz local CosyVoice3. Sin gastar créditos de vidIQ. Siempre honesto con las notas y los defectos.

Al terminar, si apareció un error nuevo que se puede repetir, agregá una línea a "errores ya cometidos" de `REFERENCIA.md`, no acá.

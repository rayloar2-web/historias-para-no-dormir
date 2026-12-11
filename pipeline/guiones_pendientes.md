# Guiones pendientes: episodios 006 y 007 (2026-12-11)

Reemplaza todo lo anterior. 004 y 005 ya están renderizados y sus guiones viven en `pipeline/stories/`.

**Objetivo:** subir la retención (hoy menos del 45 %) y los me gusta (hoy menos del 3 %). Los guiones de 004 y 005 fueron lentos y descriptivos. Estos aplican la estructura del Short viral J7-DSisOd6o (840K vistas, ver `learnings.md`).

**Cómo están armados**
- Cada episodio es una serie de 2 mini-historias de temas distintos. Cada una tiene el tamaño del viral (~80-90 palabras, ~27 s) y sigue sus pasos: regla en 2.ª persona → identidad en 3 palabras → nombre propio → hora exacta → diálogo directo que rompe lo que creías → giro que reinterpreta la regla.
- Pasa algo nuevo cada 3-5 s (ver el inicio de cada línea). Las frases tienen 3-9 palabras y no hay descripciones largas.
- El cierre tiene una pregunta binaria al espectador (para que comente), el pedido "Si te quedaste hasta acá, dale me gusta y comentame" y una frase que empalma con el hook del inicio (loop).
- Temas nuevos: no repiten 001 (voz que te llama), 002 (autoestopista), 003 (VHS en pausa, el hombre de la ventana, carne cruda en el palier), 004 (silla, ascensor), 005 (ropa tendida, reloj, libro de visitas) ni los descartados (tres golpes a las 3:07, la cinta que no se pausa).

**Notas para el render**
- Los JSON están listos y verificados con python3: `pipeline/stories/006_senora_permiso.json` y `pipeline/stories/007_perro_audio.json`. Cargan, cumplen `len(lines)==len(scenes)`, todas las escenas existen en el registro de `make_video.py`, ninguna se usa más de 2 veces y nunca hay dos iguales seguidas.
- Duración medida con Kokoro `em_alex` (`voice_speed` 1.03, `pad` 0.25) y la misma fórmula que `make_video.py` (comprobada con 005: 65,14 s medidos contra 65,13 s del render): **006 = 66,1 s · 007 = 64,8 s**.
- **"like" no se usa en el audio:** Kokoro (espeak en español) lo lee "líke". Por eso el cierre dice "dale me gusta", que se pronuncia bien y es el nombre del botón en YouTube en español. "laik" sonaría bien, pero se vería así en los subtítulos.
- Las horas coinciden con los relojes de las escenas: `crt_living0` marca 2:47 y `bedroom` marca 03:07.
- Las líneas se numeran desde 1. En el JSON, `scare_line` y `sfx` usan índice base 0 (línea N → N-1).
- En las líneas 3, 6, 9, 12 y 15, `make_video.py` adelanta la animación 3 s. Por eso `door_in_feet` (006, línea 12) ya muestra los pies sin temblar, `play_black` (007, líneas 3 y 6) muestra la cara sin el cartel PLAY y `door` (007, línea 15) arranca con la abuela en la puerta.
- Render: `python3 -I pipeline/make_video.py pipeline/stories/006_senora_permiso.json videos/006_senora_permiso.mp4 /tmp/work` (igual con `007_perro_audio`). Fotogramas a revisar: 006 a los 16 s (susto) y 52 s; 007 a los 22 s (susto) y 51 s.

---

## 006 — La señora y el permiso

- **Título (99 car.):** Si a las 2:47 tu hijo te pregunta quién es la señora, NO te des vuelta | Historia de terror #shorts
- **Hook:** `NO MIRES`. Loop: la línea 15 termina en "Y si esta noche te peinan:" y el video vuelve a abrir con NO MIRES.
- **JSON:** `osd_time` "2:47" · `scare_line` 4 (línea 5) · `sfx` {"rain": true, "knock": 9, "subbass": 13}. Los golpes caen en la línea 10, con la puerta de `door_in` temblando. El sub-bass va en la línea 14.
- **Extensión:** 15 líneas, 204 palabras, 66,1 s.
- **Mini-historia 1 (líneas 1-7, living, 2:47). La señora que peina.** Identidad "Soy papá soltero", nombre Benja. Diálogo: "Papi, ¿quién es la señora que te está peinando?" (11 s). Giros: dedos fríos en el pelo (16 s), la ve reflejada en la tele apagada (20 s) y "A mamá también la peinaba" (25 s), que reinterpreta "papá soltero".
- **Mini-historia 2 (líneas 8-14, puerta del departamento, 3:15). El amigo que pide pasar.** Identidad "Vivo solo", nombres Fede y Juan. Diálogo: "Juan, ¿puedo pasar?" (37 s). Giros: la mirilla muestra el pasillo vacío (42 s), sus zapatillas asoman abajo de la puerta (45 s), "Fede está en coma desde ayer" (48 s) y "No hacía falta abrir" (52 s): la regla no era abrir, era decir que sí.

1. (0,3 s) Si de madrugada tu hijo te pregunta quién es la señora, no te des vuelta.
   ↳ `tv_reflection`: la señora parada atrás del sillón, en la tele apagada
2. (4,7 s) Soy papá soltero. Benja tiene cuatro años.
   ↳ `crt_living0`: el living de la casa
3. (7,7 s) Anoche me quedé dormido en el sillón, con la tele prendida.
   ↳ `living_tv`: el sillón iluminado por la estática de la tele
4. (11,2 s) Dos cuarenta y siete. Benja me sacudió: Papi, ¿quién es la señora que te está peinando?
   ↳ `crt_living0`: el reloj de pared marca 2:47
5. (16,3 s) Ahí la sentí. Dedos fríos, separándome el pelo, mechón por mechón. **[SUSTO]**
   ↳ `play_black`: oscuridad de la que sale una cara
6. (20,3 s) La tele se apagó sola. En la pantalla negra, la vi: parada atrás mío.
   ↳ `tv_reflection`: el reflejo en la pantalla negra, ella atrás del sillón
7. (24,5 s) Benja me tapó los ojos: No la mires, papi. A mamá también la peinaba.
   ↳ `play_black`: negro, porque le taparon los ojos
8. (28,6 s) Y si tu mejor amigo te pide pasar, nunca digas que sí.
   ↳ `cam_hall_figure`: alguien se acerca por el pasillo del edificio
9. (32,2 s) Vivo solo. Fede tiene llave de casa desde la secundaria. Nunca toca el timbre.
   ↳ `door_in_quiet`: la puerta del departamento
10. (36,9 s) Anoche, a las tres y cuarto, golpeó despacito. Del otro lado: Juan, ¿puedo pasar?
    ↳ `door_in`: la puerta tiembla con tres golpes (+ `knock`)
11. (41,9 s) Miré por la mirilla. El pasillo, vacío.
    ↳ `peephole`: pasillo vacío visto por la mirilla
12. (44,5 s) Pero abajo de la puerta, asomaban sus zapatillas rojas.
    ↳ `door_in_feet`: la sombra de dos pies en la luz de abajo de la puerta
13. (47,9 s) Me reí: dale, pasá. Y me escribió su mamá: Fede está en coma desde ayer.
    ↳ `cam_hall`: el pasillo sigue vacío en la cámara
14. (52,2 s) La puerta seguía cerrada, con llave. Y pegado a mi oreja, Fede susurró: Gracias. No hacía falta abrir.
    ↳ `door_in_quiet`: la puerta cerrada (+ sub-bass)
15. (58,3 s) ¿Qué harías vos: te das vuelta, o le decís que sí? Si te quedaste hasta acá, dale me gusta y comentame. Y si esta noche te peinan:
    ↳ `bedroom`: tu pieza esta noche → loop a NO MIRES

**Descripción de YouTube**
```
¿Te darías vuelta? Dos reglas para la madrugada: si tu hijo te pregunta quién es la señora, no mires atrás. Y si tu mejor amigo te pide pasar, nunca le digas que sí.
Contame en los comentarios qué harías vos y dale me gusta si llegaste hasta el final.
Una historia de terror nueva cada noche.
Contenido hecho con ayuda de inteligencia artificial.
#shorts #historiasdeterror #terror #miedo #analoghorror #creepypasta #reglasdeterror #paranormal
```

**Etiquetas:** historias de terror, historia de terror, terror, miedo, shorts, analog horror, creepypasta, reglas de terror, relatos de terror, terror en español, paranormal, la señora, no mires, puedo pasar

---

## 007 — El perro y el audio

- **Título (86 car.):** Si a las 3:07 tu perro te lame la mano, NO abras los ojos | Historia de terror #shorts
- **Hook:** `OJOS CERRADOS`. Loop: la línea 15 termina en "Y si esta noche te lamen la mano:" y el video vuelve a abrir con OJOS CERRADOS.
- **JSON:** `osd_time` "3:07" · `scare_line` 6 (línea 7) · `sfx` {"rain": true, "subbass": 13}. El sub-bass va en la línea 14. No lleva `knock`: la puerta de `door` tiembla en silencio.
- **Extensión:** 15 líneas, 211 palabras, 64,8 s.
- **Mini-historia 1 (líneas 1-7, dormitorio, 3:07). La mano que lamen.** Identidad "Vivo solo con Rocco", nombres Rocco y Martín. Diálogo: la vecina grita "¡Martín, entrá a Rocco! Hace una hora que llora en tu patio" (16 s), así que lo que lame no es el perro. Giros: una mano le agarra la muñeca (19 s), abre los ojos y la voz de abajo de la cama dice "Cerralos. Todavía no terminé" (22 s).
- **Mini-historia 2 (líneas 8-14, living, 2:47). El audio de la abuela.** Identidad "Soy su nieto", nombre Rosa, y un detalle real: le sigue pagando el celular. Giros: el audio tiene los ruidos de su casa (45 s), "Nene, ¿por qué no me mirás? Estoy en tu sillón" (48 s) y el audio contesta en vivo: "No ahí, nene. Atrás tuyo" (52 s).

1. (0,3 s) Si de madrugada tu perro te lame la mano, no abras los ojos.
   ↳ `bed_under`: ojos que brillan abajo de la cama y dedos que asoman
2. (4,0 s) Vivo solo con Rocco, mi perrito. Duerme abajo de mi cama.
   ↳ `bedroom`: el dormitorio
3. (7,6 s) Cada noche dejo la mano colgando. Me la lame hasta que me duermo.
   ↳ `play_black`: oscuridad, con los ojos cerrados
4. (11,7 s) Anoche, a las tres y siete, la vecina me gritó por la ventana:
   ↳ `bedroom`: el reloj marca 03:07
5. (15,5 s) ¡Martín, entrá a Rocco! Hace una hora que llora en tu patio.
   ↳ `window_night`: afuera, de noche, una figura en la calle (la vecina)
6. (19,1 s) La lengua se frenó. Y una mano me agarró la muñeca.
   ↳ `play_black`: oscuridad con una cara, todavía con los ojos cerrados
7. (22,3 s) Abrí los ojos. Abajo de la cama, una voz ronca: Cerralos. Todavía no terminé. **[SUSTO]**
   ↳ `bed_under`: ojos y dedos abajo de la cama
8. (27,0 s) Y si tu abuela muerta te manda un audio, no lo escuches entero.
   ↳ `door`: una anciana abre la puerta (la abuela)
9. (30,7 s) Soy su nieto. La abuela Rosa murió en marzo. Le sigo pagando el celular.
   ↳ `window_night`: noche de lluvia y una silueta que mira hacia la ventana
10. (35,2 s) Anoche, a las dos cuarenta y siete, me llegó un audio suyo. Duraba cuatro minutos.
    ↳ `crt_living0`: el reloj de pared marca 2:47
11. (40,1 s) Le di play. Silencio. Una heladera. Un reloj de pared. Una canilla que gotea.
    ↳ `living_tv`: el living oscuro con el ruido de la estática
12. (44,6 s) Eran los ruidos de mi casa. Grabados desde adentro.
    ↳ `crt_living0`: su living, con el reloj que se escucha en el audio
13. (47,7 s) Minuto tres. Su voz: Nene, ¿por qué no me mirás? Estoy en tu sillón.
    ↳ `living_tv`: el sillón vacío
14. (51,5 s) Miré el sillón. Vacío. Y el audio, en mi mano, contestó: No ahí, nene. Atrás tuyo.
    ↳ `tv_reflection`: el sillón vacío y ella parada atrás (+ sub-bass)
15. (56,1 s) ¿Vos qué hacés: abrís los ojos, o escuchás el audio entero? Si te quedaste hasta acá, dale me gusta y comentame. Y si esta noche te lamen la mano:
    ↳ `door`: la abuela en la puerta abierta → loop a OJOS CERRADOS

**Descripción de YouTube**
```
¿Abrirías los ojos? Dos reglas para la madrugada: si tu perro te lame la mano, no abras los ojos. Y si tu abuela muerta te manda un audio, no lo escuches entero.
Contame en los comentarios qué harías vos y dale me gusta si llegaste hasta el final.
Una historia de terror nueva cada noche.
Contenido hecho con ayuda de inteligencia artificial.
#shorts #historiasdeterror #terror #miedo #analoghorror #creepypasta #leyendasurbanas #paranormal
```

**Etiquetas:** historias de terror, historia de terror, terror, miedo, shorts, analog horror, creepypasta, leyendas urbanas, relatos de terror, terror en español, paranormal, ojos cerrados, perro, audio de un muerto

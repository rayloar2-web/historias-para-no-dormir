# Guía de historia del nicho (31/12/2026)
Evidencia: 12 Shorts mirados + 17 descompuestos con audio (`estilo3d/estudios/`), sin retención: son pistas, no pruebas. Se copia la mecánica, nunca frases, títulos ni historias. Mandan las reglas del usuario (`mapa/mapa.json`).
**Repetir el estudio:** tiras con `estilo3d/nicho.py` y audio con `estilo3d/oreja.py`, comparando un video que pegó con un flojo del mismo canal.

## Tema primero
Antes que la forma: **¿qué pierdo y a quién?** Lo que más pegó: un familiar duplicado o suplantado y el chico decide a quién creerle. Se pierde un vínculo o la identidad, no un castigo (plata, escuela). Puede ser moda y la 128 ya usó una mamá falsa: variar el vínculo y la situación, no repetir historia.

## Mecánica
1. **Un solo peligro que avanza en pasos que se cuentan:** media cuadra, cruza, sabe tu nombre / lunes 1, martes 3, miércoles 6. No cambiar de monstruo ni volverlo bueno (débil).
2. **Cada giro cambia a quién creerle o acerca el peligro.** Si solo suma información, rehacer.
3. **Regla de una frase, con causa** ("si lo nombras, viene"): sembrada temprano y usada pronto. Sola no alcanza: los flojos también la cumplen.
4. **El vínculo se dice,** no se deduce, en la primera o segunda frase. Qué tiene que ver la amenaza con el ser querido, en palabras simples.
5. **Causa y efecto:** entre línea y línea cabe "por eso" o "pero", no "y después".
6. **La pista acusa sola** (algo que cualquiera sabe) y un objeto querido y chico carga el dilema.
7. **Ningún tramo de más de 8 s que solo explique.** El protagonista hace algo, no solo mira. Nada de pasar lista ni explicar grabaciones.
8. **Alguien contesta:** el dato se dice en diálogo, no en cartel ni explicado. Frase cortada en seco en la revelación; la amenaza usa el apodo en voz baja (débil).
9. **La rareza antes del segundo 12,** planteada (vista o dicha) desde el 0-3.
10. **El título y el primer texto prometen sin contar el secreto.** El primer llamado usa algo íntimo: nombre, "tu mamá", "a cenar".

## Gancho: misterio, no daño (USUARIO)
La amenaza no toca ni lastima a la nena: 0 daños al protagonista en los ganchos de 10 virales (de 163 mil a 4,2 millones). Engancha que esté CERCA y falte saber algo. Mecanismos (se copia el mecanismo, no la historia):
- **Contradicción con dos fuentes:** te reclama algo cotidiano y alguien a tu lado prueba que no puede ser ("te buscan" / "si estás conmigo").
- **Imposible que se mide en pantalla,** con la pregunta antes de mostrarlo (camina al lado del micro a 60).
- **Regla rara con consecuencia** en la primera frase, sin el porqué; después alguien te tienta a romperla. Se prueba primero en OTRO.
- **La orden sin motivo** de una voz querida ("no prendas la luz").
- **Prohibir la reacción natural** y anunciar que mañana se verá en alguien cercano.
- **De espaldas y acercándose:** la cara se ve recién al 85 %.
Flojos del mismo canal: mostraron a la criatura entera con su regla en 3-5 s, abrieron con un comentario, o contaron un porqué del pasado que no le toca al que mira.

## Cadena de curiosidad (USUARIO: "misterio y curiosidad por saber y quedarse hasta el final")
- Siempre 1 a 3 preguntas abiertas. **Ninguna se cierra sin que ya haya otra abierta** (o se abre en menos de 5 s, y es peor).
- Algo nuevo cada 8 s como máximo: una pregunta que abre, una que cierra o una pista que da vuelta quién es quién.
- **La promesa de los primeros 10 s se paga dentro del video,** pasado el 55 %, con una imagen; la votación pregunta otra cosa. El que nunca pagó fue el flojo de su par.
- **Se entiende la situación, se esconde la respuesta.** Antes de 15 s queda claro quién está en riesgo, qué es imposible y qué tiene que ver con la nena (regla del usuario), dicho en la acción o en un diálogo. Nunca en un párrafo resumen: el 128 contó qué es, qué hace, la miel y el plan entre 3,6 y 15 s y el misterio se terminó ahí.
- Un detalle doméstico sembrado temprano es la llave del final.
- **Control:** `estilo3d/episodios/N_curiosidad.json` y `python3 estilo3d/ep.py curiosidad N` = CURIOSIDAD OK, antes de la voz.

## Mapa para 80 a 100 s
| Segundos | Trabajo |
|---|---|
| 0-3 | La rareza planteada, con un ser querido en juego |
| 3-12 | La rareza ya clara: qué es la amenaza y contra quién va |
| Antes de 15 | Qué quiere, por qué copia, por qué hoy; la regla |
| 15-25 | El peligro da un paso que se cuenta; el personaje prueba la regla |
| 25-45 | Cada 6 a 8 s el mismo peligro avanza o cambia a quién creer |
| 45-60 | Giro: lo seguro no lo es; se usa la pista sembrada |
| 60-75 | El personaje actúa y eso tiene un precio |
| 75-85 | Segundo giro |
| Últimos 10 a 14 | Las dos opciones, con la amenaza moviéndose |


## Final y partes
- "A o B", final abierto, vidas y "sígueme" sirven para comentar, **no traen vistas**: no suman puntos. La serie ELEGÍ sigue (es del usuario; formato en `ELEGI.md`).
- Opciones cortas y sin explicaciones largas. Nada de pedidos, avisos ni promo de la serie en medio del relato.
- Parte 2: primera frase en plena crisis, con lo que está en juego, y una regla nueva.

## Control obligatorio antes del jurado
Seis respuestas de hasta 10 palabras, con el número de línea que las DICE: qué es · qué quiere · por qué copia a ese ser querido · por qué justo hoy · qué regla tiene · qué cambia entre A y B. Las cuatro primeras, antes de 0:15. Si una no está dicha, se reescribe. Un texto entero lo entiende cualquiera: `v3d-jurado` lo comprueba a ciegas, cortado en la última línea anterior a los 15 s.

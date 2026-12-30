# Guiones del nicho desarmados (30/12/2026, pedido del usuario)
Se compararon Shorts que pegaron con otros flojos **del mismo canal o formato**. Transcripción línea por línea: `estilo3d/build/nicho/ID.json` (se rehace con `python3 estilo3d/desarmar.py video ID`). Se copia la mecánica, nunca frases ni historias. Transcribió Gemini; su retención no es pública. El "por qué funciona" es lectura nuestra, no un dato.

| Vistas al 30/12 | Video | Amenaza y vínculo claros en |
|---|---|---|
| 333.531 en 1 día, 203 comentarios | o3wmrBDjd2o La Caminante, parte 1 | 0:03 (mujer descalza a 60 km/h); a quién quiere, 0:33 |
| 109.364 | HnxmkdzCzLE Somos 24, salimos 25 | 0:02 |
| 62.255, 114 comentarios | GNTgzMLk5tM bebé y monitor | 0:04 "Una de las dos no es tu hija" |
| 359.564 | FOvCF9CkqpA Jerry ya no es Jerry | 0:00 |
| 41.092 en 2 días | vO1Thmnr_vE Nunca digas Pombero de noche | 0:00; regla 0:15 "si lo nombras, viene" |
| 2.954 (mismo canal que el de 333.531) | Oiu4YHzlcIc contraseña de mamá | 0:35, tarde; empieza con contexto |

## Lo que hacen los que pegaron
1. **Regla de una frase, con causa.** "Si tú frenas, ella también." "Quiere al último que subió." "Si lo nombras, viene." El monstruo quiere UNA cosa y se dice cuál.
2. **El vínculo se dice, no se deduce.** Qué tiene que ver la amenaza con el ser querido, en palabras simples.
3. **Causa y efecto entre líneas.** Entre una y otra cabe "por eso" o "pero", no "y después". En La Caminante: cuenta cinco → somos cuatro → busca al quinto → ¿quién subió último? → yo.
4. **La pista acusa sola,** porque usa algo que cualquiera sabe: "un bebé de cuatro meses no sabe ponerse de pie". Si hace falta explicarla, no sirve.
5. **Un objeto querido y chico carga el dilema:** el búho Faro, el pijama amarillo, la sopa.
6. **La opción nace de la regla:** darle lo que quiere o escapar.
7. **Parte 2** (dODIv4KaVRQ, 22.569): arranca en plena acción con lo que está en juego ("¡Espera, que la abuela está dentro!") y agrega una regla nueva.
8. **Tramos flojos hasta en los buenos:** pasar lista, explicar una grabación, pedir suscripción en el medio.

## Qué falló en nuestro 127 (lo marcó el usuario)
- "No se entiende qué tiene que ver el segundo perro con El Pombero." Aparece en la línea 9 (0:30), en una sola frase, sin decir **qué quiere, por qué copia a Coco ni por qué esa noche**. Las huellas, la voz y la mano son pistas sueltas.
- Con el guion entero, cinco lectores de Gemini lo entendieron (8 a 10): **ese número engaña**, un texto entero lo entiende cualquiera. Cortado en la línea 4 (0:15), tres de cinco dijeron "no se dice" del vínculo.

## Control obligatorio antes del tribunal
Ficha de seis respuestas de hasta 10 palabras, con el número de línea que las DICE: qué es · qué quiere · por qué copia a ese ser querido · por qué justo hoy · qué regla tiene · qué cambia entre A y B. Las cuatro primeras, antes de 0:15. Si una no está dicha, se reescribe.
Después: `python3 estilo3d/desarmar.py entiende GUION.txt L`, con L = la última línea que cae antes de los 15 s. Al menos 4 de 5 lectores tienen que decir bien AMENAZA y VÍNCULO. El guion entero también se prueba, pero no alcanza.

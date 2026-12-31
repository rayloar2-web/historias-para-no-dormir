# Nicho partido en secuencias (31/12/2026)
Pedido del usuario: "que los agentes escaneen y descompongan cada secuencia, así aprenden a hacer videos que retengan y generen interacción". Gemini miró 15 Shorts enteros con audio; dos agentes compararon. Se copia la mecánica, nunca frases, títulos ni historias.
**Repetir** (una vez por semana o si cambia el nicho): buscar con Alexandria `youtube/search` (type shorts, includeExtras true, this_month), elegir los que superan 10 veces lo normal de SU canal y dos flojos del mismo canal, y correr `python3 estilo3d/desarmar.py secuencias ID...` (gratis, 4 min cada 5). Sin flojos del mismo canal no hay aprendizaje.

| ID | Vistas al 31/12 | Comentarios | Lo normal en ese canal |
|---|---|---|---|
| BNUqqFQnHuA El Nahual | 483.275 | 252 | 9 a 15 mil los flojos |
| o3wmrBDjd2o La Caminante | 333.531 | 203 | 2.954 uno flojo |
| 6yyNGRh7J8E El Cadejo | 231.975 | 178 | 9 a 15 mil los flojos |
| 3henFF6NH5U Mamá, esa no soy yo (parte 2) | 55.853 | 11 | 1.200 a 1.800 antes, con otro tema |
| PcKb9VPJEpg tres manos | 46.165 | 25 | 1.100 a 2.400 |
| 5kupJq6tdX8 papá en la puerta | 39.192 | 9 | igual que 3henFF |
| jDRBZ2-RlDs y 0Dxr6XP4Yvk (vidas) | 26.332 y 24.255 | 237 y 414 | 1.821 a 8.490 |
| w5izKbYe9n8, wUZOi3kTd9k, i-CEQZoCUWQ | 1.464 a 1.821 | 1 a 19 | flojos de comparación |

# Lección de guion, gancho e interacción (31/12/2026)
Fuente: `SECUENCIAS.md` (tiempos aproximados, transcripción de Gemini). Vistas ≠ retención. Niveles: CONTRASTE = pegados sí y flojos del mismo canal no (igual es muestra chica) · MEDIA = varios pegados, sin contraste · DÉBIL = un caso o no explica.

## 1. Pares
**A. PcKb9 (46 mil) vs w5izK (1.629).** Los dos cierran con A/B y "Sígueme": eso no explica nada.
PcKb, 0-4,5: algo que se cuenta con los ojos (tres manos, un solo hermano). w5iz, 0-4,7: regla rara y abstracta (reloj 23:60).
PcKb: Sara toca la mano (4,5-18,5) y el peligro ya está encima. w5iz: la amenaza entra al 16,7 y Camila "no se mueve" (26-31,7).
**B. PcKb9 vs wUZOi (1.464).** wUZOi abre con una frase sin contexto (0-3,7) y después presenta chico, hermana, nota y vecina (7-29).
Recién al 29 llega la amenaza. PcKb en ese tiempo ya dio regla (4,5), prueba (11,5), giro (18,5) y segundo giro (26,5).
Opciones: PcKb 9 s y frases de 5 palabras; wUZOi 16 s explicando consecuencias (58,7-75).
**C. jDRBZ (26 mil) y 0Dxr (24 mil) vs i-CEQ (1.821).** Mismo molde: reglas ocultas, muerte, rebobinado, vidas, "1, 2, 2". La mecánica NO explica.
Difiere el monstruo: Mamá Noel / Papá Noel (conocidos y de temporada, 0-8) contra "el calendario" (un objeto, 0-7).
i-CEQ llega a la primera elección igual de rápido (11-22). Ojo: tenía un solo día. No se puede culpar con seguridad a nada.
8tHW (8.490, medio): muestra las dos reglas antes de jugar (6-13); los que pegaron más las esconden. i-CEQ también las esconde: DÉBIL.
**D. 3henFF (56 mil, parte 2) vs 5kup (39 mil, parte 1).** No hay flojo en el par; es lo que comparten.
Familia + anomalía en 0-2 ("¡Esa no es mamá!" / "papá se ahogó y está tocando la puerta"). Regla o prueba temprana (11-29).
La parte 2 arranca gritando en plena acción. Las dos cortan con la madre o la puerta en peligro mientras se vota (54-63 / 60-74).
**E. 6yy (232 mil, El Cadejo) vs nuestros hOg (1.122) e 148 (1.198).** Otro canal: contraste orientativo.
6yy a los 8 s ya dijo quién protege y que hay otro peligroso; cambio físico: patas (33), cadenas (39), pelea (47), ojos rojos (67).
hOg: la amenaza tiene nombre recién al 30-35, con leyenda que frena; opciones de 15 s (69-84); 29,7 % desliza en 3 s.
148 retiene 84,9 % (54 s, una pista nueva cada ~3 s): retener no alcanzó para tener vistas.

## 2. Mapa para 80-100 s (de o3wm, 6yy, PcKb, 3henFF)
| Segundos | Trabajo | Dura |
|---|---|---|
| 0-3 | Anomalía visible con un ser querido | 3 s |
| 3-8 | Qué es la amenaza y contra quién va | 5 s |
| 8-15 | Una regla: qué quiere / qué no hacer | 7 s |
| 15-25 | Primer contacto físico; el personaje prueba la regla | 2 tomas de 5 s |
| 25-45 | Escalada: cada 6-8 s algo cambia y empeora | 3 tomas |
| 45-60 | Giro: lo que creías seguro no lo es; se usa la pista sembrada | 15 s |
| 60-75 | El personaje actúa y eso tiene un precio | 2 tomas |
| 75-85 | Segundo giro o peligro nuevo | 8 s |
| Últimos 10 s | Dos opciones cortas, con la amenaza todavía moviéndose | 10 s |

## 3. Reglas
### v3d-gancho
1. 0-4 s: algo concreto que no cierra y se ve en un solo cuadro. CONTRASTE (PcKb 0-4,5; no: w5iz 0-4,7, wUZOi 0-3,7).
2. Antes de 8 s la amenaza toca o roza al protagonista o a su familia; nada de presentaciones. CONTRASTE (PcKb 0-11,5; no: wUZOi 7-29, w5iz 16,7).
3. Nombrar el vínculo (mamá, papá, hermano) en la primera o segunda frase. MEDIA (3henFF 0-2, 5kup 0-2, PcKb 0-4,5; los flojos lo dicen más tarde o sin peligro).
4. En formato juego, monstruo que ya se conoce o de temporada. MEDIA (jDRBZ 0-7, 0Dxr 0-8; no: i-CEQ 0-7).
5. "Si ves X, no hagas Y" sirve solo si X es cotidiano (BNUqq 0-8, 6yy 0-8). La forma sola no explica: w5iz la usa y no pegó. DÉBIL.
### v3d-guionista
1. Ningún tramo de más de 8 s que solo explique. CONTRASTE (no: wUZOi 7-29; hOg 30-35 frena igual).
2. El protagonista hace algo (toca, agarra, abre), no solo mira. CONTRASTE (PcKb 4,5 y 11,5; no: w5iz 26-31,7, wUZOi 36,7-40).
3. Una regla, sembrada temprano y usada pronto (7-15 s después). MEDIA (PcKb 4,5→11,5; 78C6 9→102; wUZOi también siembra, pero la usa a los 21 s).
4. Giro hacia la mitad y otro antes de votar. MEDIA (PcKb 18,5 y 26,5; 6yy 67; BNUqq 121; o3wm 52).
5. Parte 2: primera frase en plena crisis y una regla nueva. MEDIA (3henFF 0-2).
6. Personajes que hablan: no es la causa (6yy y BNUqq, solo narrador, pegaron; los flojos tienen diálogo). Usar narrador + 1 frase corta de personaje en los momentos fuertes (o3wm, 3henFF). DÉBIL.
7. 10-18 palabras por secuencia, 2 a 2,6 por segundo. DÉBIL: pegados 1,8-2,7 y flojos 2,2-2,7, se pisan.
### Interacción y final
1. A/B no trae vistas: los flojos piden lo mismo (w5iz, wUZOi). Sirve para comentar, no para pegar. CONTRASTE.
2. Cada opción en 6 palabras o menos, sin explicar riesgos; todo el bloque en 10 s o menos. MEDIA (PcKb 32-41; no: wUZOi 58,7-75).
3. Pedir "A o B" (o una palabra) y decir que lo más votado pasa en la parte siguiente; cortar con peligro abierto. MEDIA (o3wm 83-96, 3henFF 54-63, 5kup 60-74).
4. "Vidas" da muchos más comentarios: 0,9-1,7 % de las vistas (jDRBZ 237, 0Dxr 414, 8tHW 110, i-CEQ 19) contra 0,02-0,1 % en los relatos. MEDIA para comentar; NO da vistas (i-CEQ). Probarla en un video aparte, no en la parte 2.
5. "Sígueme" no cambia nada (PcKb y w5iz lo dicen igual). Nada de pedidos en el medio de un relato. DÉBIL.
**Corrige a NICHO_GUION:** "regla con causa" y "opción que nace de la regla" hacen falta pero no alcanzan (los flojos las cumplen). Se confirman: parte 2 en plena acción y evitar tramos flojos.

## 4. Lo que NO se puede concluir
No hay retención ajena: "por qué se quedan" es deducción. No se ve miniatura, momento de subida ni empuje del algoritmo.
Los videos tienen edades distintas (i-CEQ, 1 día); muestra de 1 a 3 por canal; 78C6 es un canal gigante y no sirve de comparación.
No está probado que más comentarios traigan más vistas, ni que un estilo de voz gane.



---
# Lección de imagen, animación, voz y sonido (nicho, 15 Shorts, 31/12/2026)
Cortes, tiempos y "cámara quieta" los estimó Gemini: aproximados. CONTRASTE = en un par del mismo canal gana/pierde así; son 1 o 2 videos por lado: es una pista, no una prueba.

## 1. Pares
**PcKb9VPJEpg (46.165) vs w5izKbYe9n8 (1.629) y wUZOi3kTd9k (1.464)**
- Ganador: en 0 s ya hay algo imposible a la vista (tres manos, un solo hermano); Sara lo toca (4,5 y 11,5), la mano helada contesta (11,5-18,5), giro 19, criatura 25, le agarran el tobillo (26,5).
- w5iz: en 0 s un reloj y una fiesta; el hermano muerto llega recién a los 17; no toca a nadie y Camila no se mueve (26-32).
- wUZO: presenta lugar, hermana y nota (7-21); el primer intruso raro llega al mostrador a los 29, y queda detrás del vidrio.
- NO explica: cortes (w5iz más rápido, 2,5 s), noche azul, cámara quieta, final A/B, diálogos, pausas, música; w5iz también usa un solo lugar.

**jDRBZ2-RlDs (26.332) y 0Dxr6XP4Yvk (24.255) vs i-CEQZoCUWQ (1.821) y 8tHW7vbNuOs (8.490)**
- Ganadores: monstruo con cuerpo y cara que viene a la puerta o ventanilla (timbre jDRB 13; golpe 0Dxr 14), ofrece algo en la mano y pega la cara al vidrio (0Dxr 33-49).
- i-CE: la amenaza es un calendario; casillas y fotos (11-22, 32-43); la cara mala aparece sobre todo al morir (22, 43, 67).
- NO explica: tele en 0 s, expediente, cuenta 3-2-1, vidas: lo hacen todos. 8tHW tiene monstruo con cuerpo y quedó en el medio.
- Ojo: i-CE tenía un solo día de vistas y Papá/Mamá Noel son personajes ya conocidos.

**3henFF6NH5U (55.853) con 5kupJq6tdX8 (39.192)** — los dos pegaron: no hay contraste.
- Comparten: radio en la mano (3hen 2, 5kup 0), monstruo en la puerta (0 y 2), la mano pasa por debajo (3hen 6-11), huellas que se acercan (5kup 29-40), voces que dialogan.

**6yyNGRh7J8E (231.975) vs hOgOtZUBCX0 (1.122), 148dDrKXgM8 (1.198) y nuestro Cadejo 4STqP3VdH1I (24)** — otro canal, mucho más grande: no es contraste limpio.
- 6yy: un cambio del cuerpo que se ve cuenta cada giro (pezuñas 33-39; cadenas y perro negro 39-47; ojos azules a rojos 67-76). Planos largos (~7 s).
- Nuestro Cadejo ya tenía la amenaza enorme en 0 s y cortes de 3,7 s, y tenía 24 vistas (con 2 días o menos al aire): eso solo no alcanza.

## 2. Reglas
Mandan las del usuario (cámara suave siempre, algo nuevo cada 2 s, 3D muñecos, un solo narrador, boca cerrada). El nicho no prueba las dos primeras: casi todos tienen cámara quieta y planos de 3 a 7 s.

### v3d-armador
1. CONTRASTE. Cuadro 0 con la rareza física ya armada, entendible sin sonido (algo que sobra o falta, junto a la nena). PcKb 0 vs w5iz 0 (reloj).
2. CONTRASTE. Sin presentación: ni lugar, familia o nota antes de la rareza; la regla se dice mientras pasa algo. wUZO 7-29 y w5iz 0-17 vs PcKb 0-4,5.
3. CONTRASTE (con la salvedad de i-CE). La amenaza es un ser con cuerpo y cara que llega a donde está la nena, no solo un objeto embrujado. 0Dxr 14, jDRB 13 vs i-CE 11-43.
4. MEDIA. Un lugar principal con un borde claro (puerta, vidrio, cama) y la nena de un lado. PcKb, 3hen 0, 5kup 0, 0Dxr 14. (w5iz usa un lugar y fue flojo.)
5. MEDIA. Plano medio como base; detalle de la mano o la prueba en cada giro. PcKb 26,5; 3hen 6; 6yy 33; BNUq 121.
6. MEDIA. Noche fría y un foco cálido sobre lo que hay que mirar. Es el piso del nicho (los flojos también lo tienen).

### v3d-animador
1. CONTRASTE. La nena HACE con las manos: agarra, toca, pone, saca. Cuenta más que la cara. PcKb 4,5 y 11,5 vs w5iz 26-32 y wUZO 37-40 (quietos).
2. CONTRASTE. La amenaza termina tocando a la nena (mano, tobillo, brazo), no solo mira o espera. PcKb 26,5 vs wUZO 29-59 (vidrio) y w5iz 26-32 (va por la madre).
3. MEDIA. La amenaza avanza por pasos que se miden: huellas, mano bajo la puerta, punto en el mapa. o3w 45-52; 5kup 29-40; 3hen 6-11; 148d 21-25.
4. MEDIA. Cada giro es un cambio de cuerpo visible: dedos que cuentan, pezuñas, ojos que cambian, mano escondida. o3w 7-22; 6yy 33 y 67; BNUq 121.
5. MEDIA. Entre golpes, amenaza lenta y rígida (PcKb 25, BNUq 15, 6yy 22); el golpe rápido solo al atrapar (0Dxr 21).

### v3d-utilero
1. MEDIA. Un objeto que la nena tiene en la mano y vuelve todo el video, y que prueba o habla. Radio en 3hen y 5kup (~8 veces); reloj en 148d. Contra: i-CE repite el calendario y fue flojo.
2. MEDIA. Prueba física de la amenaza, legible en detalle: huella mojada, mancha, marca. o3w 45-76; BNUq 121; 6yy 76-94.
3. DÉBIL. No confiar la regla a un papel o número en pantalla: nota wUZO 16; reloj w5iz 0.

### v3d-voz
1. MEDIA. Meter réplicas cortas (lo que dice la cosa, lo que contesta la nena) con el MISMO narrador: cambiar ritmo, volumen y pausa. 3hen 0 y 15; 5kup 40-56; PcKb 11-19. Los flojos también dialogan.
2. MEDIA. Pausa corta antes del giro. PcKb 18; 5kup 43; BNUq 71. (w5iz y wUZO también pausan: sola no alcanza.)
3. MEDIA. El efecto avisa antes de que se vea: golpe, timbre, cadenas, pasos mojados. jDRB 13; 6yy 39; o3w 45; BNUq 15.
4. MEDIA. Emoción que sube: tranquilo y bajo al empezar, tensión en el giro. PcKb 0, 12, 30; BNUq; 78C6 pasa a pánico en 44.
5. DÉBIL. Un silencio o caída de música justo en la revelación. BNUq 71; 3hen 6. Música alegre al principio: w5iz (flojo, un caso).

### v3d-revisor (secuencia por secuencia)
1. CONTRASTE. Mudo, cuadro 0 y 0-3 s: ¿se entiende qué está mal y quién está en peligro? (PcKb 0 sí; w5iz 0 no).
2. CONTRASTE. ¿Alguna secuencia antes del segundo 10 es solo presentación? Cortarla (wUZO 7-29).
3. CONTRASTE. ¿La nena usa las manos y la amenaza llega a tocarla al menos una vez? (PcKb 26,5).
4. MEDIA. En cada secuencia: ¿qué se sabe nuevo y qué duda queda? Si no cambia nada visible, rehacer.
5. MEDIA. En cada giro: ¿se ve la prueba en el cuadro (no solo se dice) y el efecto coincide? (6yy 33-47; o3w 45-52).

## 3. Lo que NO se puede concluir
- Que el ritmo de corte, la cámara, la luz, el tamaño de la cara o el final A/B expliquen el éxito: los flojos hacen lo mismo.
- Que estas reglas causen las vistas: hay pocos pares, canales de tamaño distinto, videos con distinta edad y temas distintos.
- Dónde se va la gente en videos ajenos: no hay curvas de retención; el "r" y los "momentos flojos" son opinión de Gemini.

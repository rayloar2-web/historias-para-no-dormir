# Registro único de errores (pedido del usuario, 29/12/2026): lo que ya falló una vez no se vuelve a pagar
Uso (dirección y todos los agentes): **antes de empezar** `python3 estilo3d/ep.py errores ROL` (muestra solo los de tu rol y los de `todos`). **Al terminar**, por cada cosa que hubo que corregir: `python3 estilo3d/ep.py aprender ROL "qué falló | por qué | qué hacer desde el principio"`.
Una línea por error, hasta 300 caracteres, regla general y no la anécdota. Si ya está, el comando avisa: si se repitió, sumale `x2` y pasalo a control automático (`ep.py control N`, `ritmo`, `tecnicas` o `fluidez`) para que salte solo. Roles: todos, direccion, guionista, gancho, guion, voz, armador, animador, utilero, revisor.

- [todos] Leer archivos enteros o imágenes de más | cada lectura se vuelve a pagar en todo el historial | grep o tramo; una sola lámina por ronda; correcciones en una tanda.
- [todos] Suponer que algo quedó bien sin mirarlo | se descubre después del render | mirar tira de cuadros de lo tocado y decir qué no se verificó.
- [direccion] Plan que deja un objeto o perro en brazos en una toma, sentado en la siguiente y otra vez en brazos (127) | no se siguió la continuidad entre tomas | anotar en el plan dónde está cada personaje al empezar y terminar cada tramo.
- [direccion] Armar el episodio antes de fijar la duración (127 se armó en 54 s y hubo que alargarlo) | se midió el nicho después | duración, formato y referencias cerrados antes del guion.
- [direccion] Pedirle a un armador tomas con cosas que el catálogo no tiene | improvisa manchas | primero el utilero, con lámina aprobada; después el armador.
- [guionista] Exponer la leyenda en una línea explicativa a mitad del video | corta la tensión | contarla en una frase mientras el monstruo hace algo.
- [guionista] Volver atrás o dar contexto tranquilo en los segundos 3 a 8 (122: 42 % deslizó) | se pierde la amenaza | cada línea empeora la anterior.
- [guionista] Casi todas las tomas dentro de la casa (rechazado por el usuario) | rutina | la mitad o más afuera o en lugares distintos.
- [guion] Diálogo que contesta algo que el personaje no oyó (122: "¿qué perro?") | se escribió desde el autor | contestar solo con lo que esa persona acaba de escuchar.
- [guion] "A: entra…" leído en voz alta parece la preposición "a" | la voz no lee dos puntos | escribir "La A:" y "La B:".
- [guion] Escribir "like" o "comentame" | la voz los pronuncia mal | "dale me gusta", "comentá abajo", "comentá la letra".
- [gancho] Texto del gancho que repite la primera frase | se desperdicia el primer segundo | el texto pregunta, la voz muestra lo imposible.
- [gancho] Conector del empalme con dos "que" | suena trabado | 1 a 4 palabras. En ELEGÍ no hay empalme: termina en la votación.
- [voz] Indicaciones de actuación en líneas largas | deforman palabras y cambian el volumen | modo normal con seed 7; actuar con pausas y velocidad.
- [voz] Regenerar todas las líneas por un cambio | 1 a 2 min por línea | `--lineas` solo las nuevas y reutilizar los mp3 de las que no cambiaron.
- [armador] Tiempos en segundos fijos | al cambiar la voz se corre todo | atar cada suceso a [línea, palabra].
- [armador] Dos carteles o subtítulo encima de lo importante | misma zona | un cartel superior por toma y mover `sub` cuando el dato está abajo.
- [armador] Mano o brazo flotando | falta la manga | `brazo()` con el hombro fuera de cuadro.
- [armador] Parpadeo sobre una palabra clave o un corte | azar | `parpadeo()`.
- [armador] Piel distinta entre cara y mano | materiales sueltos | mismo hex en cara, manos y brazos.
- [armador] Segunda mitad con luz pareja | una sola luz copiada | luz distinta por toma, `borde` y fondo más oscuro.
- [armador] Dos personajes parecidos que no se distinguen en el celular (127, los dos perros) | diferencia chica o de espaldas | cara a tres cuartos y diferencia grande de color.
- [armador] Pista importante chica, oscura o debajo del subtítulo (127, reflejo) | se encuadró para la cara | la pista ocupa 1/5 del alto, con ojos o borde claros, 1 s o más.
- [armador] Mano que agarra y no se entiende (127) | plano lejano y algo delante | plano del antebrazo, entra desde lo oscuro, dedos que cierran de a uno, nada más encima.
- [animador] Personajes que vibran ("licuadora", rechazado por el usuario) | ruido rápido o semillas por cuadro | curvas lentas (`vivo`, `pista`), nunca azar por cuadro.
- [animador] Boca de Pulga siempre abierta | cara de susto sostenida | boca abierta menos de 0,7 s o hablando; miedo con boca cerrada.
- [animador] Todo arranca y llega en el mismo cuadro | poses copiadas | ojos, cabeza, torso, manos (`sigue`).
- [animador] Pies que patinan al frenar o al tirar | se mueve la cadera sin pasos | `caminar` / `retroceder` y pie de apoyo fijo.
- [utilero] Huellas como manchas negras con borde (127) | hundido con relieve en vez de pintadas | textura de pie con 5 dedos, tono apenas más oscuro que el piso, filo claro, separadas y alternadas.
- [utilero] Relieve demasiado fuerte en la piel | mapa de normales igual que en la tela | piel 0,14.
- [utilero] Monstruo negro sin forma | sin luz de borde | silueta legible en negro, ojos y contorno.
- [revisor] Dar por buena una hoja de cuadros sueltos | no muestra tirones ni reflejos que cambian | pedir tiras de cuadros seguidos en gancho, susto y final.
- [revisor] Marcar como salto un destello buscado | no se leyó el plan | cruzar con el plan antes de marcar.

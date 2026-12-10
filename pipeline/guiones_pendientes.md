# Guiones pendientes: episodios 004 y 005 (2026-12-10)

Reemplaza todo lo anterior: los guiones viejos de este archivo quedan descartados y no se reutilizan.

**Notas para el render**
- Base: `CLAUDE.md` + `learnings.md` (vidIQ): regla/prohibición en la primera línea, objeto doméstico concreto, hora exacta, consecuencia sin explicar, giro por mini-historia y giro final que reinterpreta.
- Temas nuevos. No repiten 001 (voz que te llama de noche), 002 (autoestopista), 003 (VHS en pausa, el que saluda por la ventana, carne cruda en el palier) ni los descartados (golpes a las 3:07, cinta que no se pausa).
- Duración calibrada con el 003 (208 palabras = 67 s con `pad` 0.25 y `voice_speed` 1.03): **004 ≈ 67-69 s, 005 ≈ 65-66 s**. Usar `"pad": 0.25`; si el render da menos de 60 s, subir a 0.3.
- Las líneas se numeran desde 1. En el JSON, `scare_line` y `sfx` usan **índice base 0** (línea N → N-1).
- Escenas por línea: la 1.ª es la recomendada (existente) y la 2.ª, una alternativa existente. "nueva" es una escena opcional para crear en `scenes_svg.py` (ver al final). El array JSON usa solo escenas existentes: máximo 2 usos por escena y nunca dos iguales seguidas.
- `bedroom` muestra el reloj en **03:07** y `crt_living0` el reloj de pared en **2:47**; por eso esas horas aparecen en el texto.

---

## 004 — La silla / El ascensor (serie de 2 + giro final)

- **Título (91 car.):** Si a las 3:07 tu silla está mirando tu cama, NO prendas la luz | Historia de terror #shorts
- **Hook:** `LUZ APAGADA`. Loop: la línea 14 termina en "dejá la…" y el video vuelve a abrir con LUZ APAGADA.
- **scare_line:** línea 5 → JSON `4`. Sub-bass en la línea 13 → JSON `12`.
- **Extensión:** 14 líneas, 219 palabras, ≈ 68 s.
- **Mini-historia 1 (líneas 1-6, dormitorio):** la silla con rueditas que solo se mueve a oscuras. Giro: con la luz prendida está en su lugar; a oscuras rueda hasta la almohada y cruje como cuando alguien se sienta.
- **Mini-historia 2 (líneas 7-13, ascensor):** a las 3:07 se abre solo en mi piso; al poner un pie suena la alarma de sobrecarga. Giro: no está vacío, está lleno, y cada noche alguien se baja en mi piso.
- **Giro final (línea 14):** los que bajaron del ascensor se turnan en la silla para mirarme.

1. Si a las tres y siete tu silla está mirando tu cama, no prendas la luz.
   ↳ `bedroom` · `play_black` · nueva: `bedroom_chair`
2. Un martes me desperté y la mía estaba girada hacia la cama. Como si alguien se hubiera sentado a mirarme dormir.
   ↳ `play_black` · `tv_reflection` · nueva: `bedroom_chair`
3. Prendí la luz. Estaba en su lugar, contra el escritorio. Me reí solo y apagué.
   ↳ `bedroom` · `living_tv` · nueva: `bedroom_lit`
4. En lo oscuro, escuché las rueditas de la silla. Despacito, acercándose a la cama.
   ↳ `play_black` · `bed_under`
5. Se frenaron al lado de mi almohada. Y la silla crujió, como cruje cuando alguien se sienta. **[SUSTO]**
   ↳ `bed_under` · `tv_reflection` · nueva: `bedroom_chair`
6. Con la luz apagada, se conforma con mirarte de lejos. Si la prendés, sabe que lo viste.
   ↳ `tv_reflection` · `window_night`
7. Y si a esa hora el ascensor se abre solo en tu piso, no te subas.
   ↳ `cam_hall` · `peephole` · nueva: `elevator_open`
8. Una noche salí al pasillo a sacar la basura, y estaba ahí: abierto, vacío, con la luz parpadeando.
   ↳ `peephole` · `cam_hall` · nueva: `elevator_open`
9. Puse un pie adentro, y sonó la alarma de sobrecarga.
   ↳ `cam_hall` · `door_in_quiet` · nueva: `elevator_open`
10. No estaba vacío. Estaba lleno. Y olía a encierro, a mucha gente junta.
    ↳ `cam_hall_figure` · `tv_reflection`
11. Desde esa noche, a las tres y siete, para en mi piso. Y la alarma suena cada vez menos, como si se fueran bajando.
    ↳ `door_in_feet` · `door_in_quiet`
12. El técnico vino tres veces. Dice que el sensor anda perfecto.
    ↳ `peephole` · `door_in_quiet`
13. Anoche no sonó. Ya se bajaron todos.
    ↳ `cam_hall_figure` · `door_in_quiet`
14. Ahora sé por qué mi silla cruje toda la noche: se turnan para mirarme. Esta noche, por favor, dejá la
    ↳ `bed_under` · `tv_reflection` · nueva: `bedroom_chair`

```json
"title": "La silla y el ascensor", "hook": ["LUZ", "APAGADA"], "style": "analog", "pad": 0.25,
"scenes": ["bedroom","play_black","bedroom","play_black","bed_under","tv_reflection","cam_hall","peephole","cam_hall","cam_hall_figure","door_in_feet","peephole","cam_hall_figure","bed_under"],
"scare_line": 4,
"sfx": {"rain": true, "subbass": 12}
```

`door_in_feet` hace temblar la puerta (golpes) sin sonido: queda inquietante, así que no hace falta `knock`. El `osd_time` por defecto (03:07:ss) coincide con la historia.

---

## 005 — La casa de la costa (3 reglas + giro final)

- **Título (96 car.):** 3 reglas de una casa en la costa: NUNCA dejes ropa tendida de noche | Historia de terror #shorts
- **Hook:** `SE QUEDÓ`. Loop: la línea 13 termina en "con la tinta todavía fresca:" y vuelve a abrir con SE QUEDÓ. Es el destino del narrador, que sigue en la casa contando lo mismo.
- **scare_line:** línea 5 → JSON `4`. Sub-bass en la línea 12 → JSON `11`.
- **Extensión:** 13 líneas, 208 palabras, ≈ 66 s.
- **Regla 1 (líneas 1-6, la soga del patio):** la camisa olvidada se infla sin viento. Giro: está tibia y abotonada hasta el cuello, y al soltarla se queda parada sola. Alguien la tenía puesta.
- **Regla 2 (líneas 7-9, el reloj del living en 2:47):** le doy cuerda. Giro: algo en la casa se despierta, y el tic tac sigue adentro de las paredes aunque frene las agujas. La casa está viva.
- **Regla 3 + giro final (líneas 10-13, libro de visitas):** al lado del nombre de cada inquilino de treinta veranos dice "se quedó"; el mío ya está escrito. Esto reinterpreta todo: la frase de la dueña "no la escribí yo", quién tenía puesta la camisa y qué late en las paredes.

1. Nunca dejes ropa tendida de noche. Es la primera regla de la casa que alquilé en la costa.
   ↳ `window_night` · `door` · nueva: `clothesline`
2. Estaba en una lista, pegada en la heladera con un imán de caracol. La dueña me dijo: respetala, no la escribí yo.
   ↳ `door` · `crt_living0`
3. La primera noche me olvidé una camisa en la soga. A las tres y siete, la vi por la ventana.
   ↳ `bedroom` · `window_night`
4. La lluvia caía derechita, sin viento. Y la camisa se inflaba y se desinflaba, como si alguien adentro respirara.
   ↳ `window_night` · `play_black` · nueva: `clothesline`
5. Salí a descolgarla. Estaba tibia. Y abotonada hasta el cuello. **[SUSTO]**
   ↳ `play_black` · `door_in_quiet` · nueva: `clothesline`
6. La solté. Y antes de caer al barro, se quedó parada un segundo. Sola.
   ↳ `tv_reflection` · `cam_hall_figure` · nueva: `clothesline`
7. Regla dos: el reloj del living está parado en las dos cuarenta y siete. No le des cuerda.
   ↳ `crt_living0` · `living_tv`
8. Le di cuerda igual. Con el primer tic, en algún lugar de la casa, algo suspiró, como quien se despierta.
   ↳ `living_tv` · `door_in_quiet`
9. Frené las agujas con el dedo. Pero el tic tac siguió. Adentro de las paredes.
   ↳ `crt_living0` · `door_in_quiet`
10. Regla tres: no abras el libro de visitas.
    ↳ `door_in_quiet` · `bedroom` · nueva: `guestbook`
11. La última mañana, a las seis y diez, con el auto cargado, lo abrí para firmar.
    ↳ `seat` · `door`
12. Treinta veranos de inquilinos. Y al lado de cada nombre, dos palabras: se quedó.
    ↳ `door` · `play_black` · nueva: `guestbook`
13. Busqué mi nombre. Ya estaba escrito. Y al lado, con la tinta todavía fresca:
    ↳ `play_black` · `bedroom` · nueva: `guestbook`

```json
"title": "La casa de la costa", "hook": ["SE", "QUEDÓ"], "style": "analog", "pad": 0.25,
"scenes": ["window_night","door","bedroom","window_night","play_black","tv_reflection","crt_living0","living_tv","crt_living0","door_in_quiet","seat","door","play_black"],
"scare_line": 4,
"sfx": {"rain": true, "rain_gain": 0.13, "knock": 1, "subbass": 11}
```

`door` golpea y después abre la dueña (anciana). El `knock` de la línea 2 sincroniza con esos golpes. En la línea 12, la puerta se abre justo cuando se dice "se quedó".

---

## Escenas nuevas opcionales (mejoran el calce; si no hay tiempo, usar el array de arriba)
- `bedroom_chair`: variante de `_bedroom` (reloj 03:07) con una silla de escritorio con rueditas girada hacia la cama y, con `lt` > 2, pegada a la almohada. Variante `bedroom_lit`: mismo cuarto con la luz prendida y la silla contra el escritorio.
- `elevator_open`: ascensor abierto en el pasillo, cabina vacía con tubo que parpadea, espejo y cartel rojo "SOBRECARGA" que titila.
- `clothesline`: patio de noche, lluvia vertical sin viento, soga con una camisa inflada como un torso y abotonada; con `lt` > 2 queda parada sola en el barro.
- `guestbook`: libro de visitas abierto con columnas de nombres y "se quedó" al lado de cada uno; la última línea con tinta fresca que brilla.
- Sonidos nuevos opcionales: zumbido de alarma de sobrecarga (004, JSON 8) y tic tac de reloj (005, JSON 7-8), siempre bajos según la preferencia del usuario.

---
name: ojos-y-oidos
description: Le da ojos y oídos a los agentes del canal para ver en movimiento y escuchar lo que arman antes de entregarlo. Usar siempre que un agente arme, anime, corrija, ponga voz o revise una toma o un episodio 3D, y antes de decir que algo quedó bien.
---
# Ojos y oídos
Pedido del usuario (31/12/2026): "creá una skill que les dé oídos y ojos a los agentes para ver lo que arman". **Nadie entrega sin haber visto y oído su parte.** Un cuadro quieto no muestra temblor, saltos, golpes sin peso ni una boca corrida.

Desde la raíz del repo:
1. **OJOS** · `python3 estilo3d/sentidos.py ver N a5a,a5b` → una tira de 8 cuadros seguidos por toma (`estilo3d/build/N/ver/a5a.jpg`, abrila con Read), un clip con sonido (`a5a.mp4`) y cuánto se mueve. Con el render ya hecho agregá `--hecho`: es casi inmediato.
2. **OÍDOS** · `python3 estilo3d/sentidos.py oir N 7,10` → por línea y por personaje: qué se entiende sin pistas, volumen contra el resto, tono y a quién suena. Sin líneas, escucha todo el episodio.
3. **JUICIO CIEGO** · `python3 estilo3d/sentidos.py juzgar N a5a,a5b` (después de `ver`) → Gemini, sin saber el cuento, dice qué pasa, quién habla, si la boca coincide y qué está roto.

4. **OÍDO SIN CUPO** · `python3 pipeline/reconoce.py a.mp3` → qué suena (viento, puerta, perro...), local y gratis. Para sonidos anda mejor que Gemini; no transcribe palabras.
5. **¿SUENA HUMANO?** · `python3 pipeline/humana.py toma_a.mp3 toma_b.mp3` → compara tomas a ciegas.

## Cómo leerlo
- Compará lo que contó el juicio ciego con tu plan. Si no contó la acción principal, no se entiende: corregí la toma, no la explicación.
- Gemini se equivoca: lo "roto" se confirma en la tira antes de tocar nada. Lo que no confirmes, decilo como no confirmado.
- "tramos quietos" de más de la mitad = la cámara o el personaje están congelados. "salto mayor" muy por encima del medio = golpe a propósito o defecto: mirá ese segundo.
- Oído: menos de 85 % entendido, o más de 5 dB de diferencia, se rehace. Mujer, hombre, nena o monstruo tienen que sonar a eso; un monstruo incomoda pero se entiende.
- El tono en Hz falla con susurros (0 = sin tono).

## Quién usa qué
| Agente | Antes de entregar |
|---|---|
| v3d-armador | `ver` de todas sus tomas, de a 4 |
| v3d-animador | `ver` antes y después de cada corrección; `juzgar` de golpes, sustos y transformaciones |
| v3d-voz | `oir` de todo el episodio |
| v3d-utilero | tira propia de la pieza en movimiento |
| v3d-revisor | `ver --hecho`, `oir` y `juzgar` del gancho, el susto y el final |
| v3d-gancho | `juzgar` de la primera toma: ¿cuenta la amenaza sin saber nada? |

Ahorro: solo tus tomas, máximo 2 rondas, y una tira por vez. En el informe poné qué miraste, qué escuchaste y qué no.

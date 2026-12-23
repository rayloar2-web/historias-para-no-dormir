# Biblioteca de producción (reusar en cada capítulo; agregar si falta algo)

**Personajes PNJ** (`assets/catalogo/L_*.svg`, rig `pipeline/rig.py`): JOVEN, ABUELA, CARNICERO, VECINA, POLICIA, NINO, REPARTIDOR, CURA, DOCTOR, NOVIA, CHICA, SERENO. Capa: `{"rig":"L_JOVEN","pie":1,"p0":[x,pie],"s0":.40,"anim":"walk","mouth":"talk"}`.
**Criaturas** (`pipeline/criaturas.py`, ids del maniquí): C_SOMBRA, C_ARBOL, C_NENA, C_MUNECO (+ estáticos L_MONSTRUO, L_SOMBRA, L_RAMA, L_NENA, L_MUNECO, L_ASOMADO). Nueva: agregar `mk("C_X", ...)` en criaturas.py y correrlo.
**Animaciones** (`anim`): idle (respira, mira), walk, wave, point, scared, hold, reach (brazos al frente), creep (lento, cabeza ladeada). Extras: `mouth` = "talk"/"open", parpadeo automático, `speed`, `toff`, `flip`.
**Escenarios** (`pipeline/escenarios.py`, `"esc":"nombre"` en el shot): calle, casa, pasillo(=hospital), iglesia, dormitorio, cocina, sotano, plaza, bosque, azotea, tienda. Cada uno trae capas con paralaje (cielo/casas/suelo/objetos/primer plano), luces parpadeantes, niebla y la luz (`luz`,`dirx`) para relight + sombras. Nuevo: función en escenarios.py + `BUILD.update`.
**Objetos sueltos** (`"src":"L_ARBOLNAV"` etc.): PUERTA, PUERTA_AB, VENTANA, TELEFONO, LINTERNA, ESPEJO, SILLA, MESA, REGALO, ARBOLNAV, VELA, CHORIZOS, GANCHO.
**Profundidad automática**: en escenas `esc`, cada capa con `pie` escala sola según su y (s = altura·(pie−.45)); bruma azul a lo lejos, sombras de contacto y de objetos, viñeta de piso. `fixs:1` la desactiva, `k` ajusta.
**Vida de escenarios** (automática por `FX` en escenarios.py): nieve, estrellas que titilan, nubes pasando por la luna, luces del árbol que parpadean, luciérnagas, ojos de búho, hojas, polvo en la luz, tubos que fallan, luces con caídas. Personajes con inclinación de peso al caminar/asustarse.
**Transformación** (`clin: seg` en capa rig): el personaje se comprime a su centro y de ahí sale la bola; `hang:false` = cae y rueda. Movimientos SIEMPRE lentos (<2 cambios de sentido por segundo): nada de temblor.
**Re-render parcial**: `RANGE="6-12,22-25"` antes de make_video.py (mismo WORK). Hoja de cuadros: `pipeline/hoja.py`.
**Voz y sincronía** (`pipeline/voz.py`): las palabras se alinean a las pausas reales; `max_pause:{"0":.16}` recorta silencios por línea; `clin_w:N` transforma justo en la palabra N; `SOLO_TIEMPOS=1` imprime los tiempos sin renderizar. Revisar que la voz no diga nada extra al final de cada línea.
**Planos** (Opus): general s .26-.34 pie .72-.80; entero s .38-.46 pie .86-.94; medio z 1.12-1.25; cara solo susto. Ejemplo completo: `assets/119_lay.json` + `stories/119_demo_catalogo.json`.
Vista previa de todo: `assets/catalogo/_hoja_escenarios.png`, `_hoja_personajes.png`.

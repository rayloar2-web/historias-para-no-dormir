# Pack de sonidos (31/12/2026, pedido del usuario)
85 grabaciones reales en 47 familias, todas CC0 (dominio público, sirven con monetización y sin citar). Autor y enlace de cada una en `catalogo.json`.
- Ver lo que hay: `python3 pipeline/sonidos.py` o `python3 pipeline/sonidos.py puerta`.
- Usarlas en una historia: cabecera de `pipeline/sonidos.py` (`ambientes`, `cues` de tipo `real`, `respiros`).
- `oido` = cuánto las reconoce el oído local (`pipeline/reconoce.py`, 0 a 1; "ok" = reconocida en la primera tanda). Con menos de 0.25, escuchala dentro de la escena antes de confiar.
- Sumar una nueva: solo CC0, mono, recortada, nombre `familia_N.mp3`, pasarla por `reconoce.py` y agregarla al catálogo con autor y enlace. No usar ESC-50 (no comercial) ni sonidos sin licencia clara.
- Sin grabación buena todavía: tictac, piso que cruje, pasos en barro, persiana, trago, rama rota, estática, roce de ropa. Para eso siguen los sintetizados (`madera`, `tap`, `clin`, `agua`).

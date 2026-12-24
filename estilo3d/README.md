# estilo3d — demo "muñecos / cuento oscuro" (Three.js en Chromium headless)
Requiere: npm (three), Playwright preinstalado, ffmpeg, numpy, Pillow. Voces en pipeline/voice/demo3d.

    python3 audio.py          # voz atempo + tiempos por palabra + ambiente/efectos -> build/
    node render.cjs video 3   # cuadros 720x1280 a 24 fps en 3 navegadores en paralelo
    python3 montar.py         # subtítulos + audio -> demo3d.mp4 (1080x1920, 30 fps)
    sh hoja.sh                # hoja de 6 cuadros por escena -> build/hoja.png
    node render.cjs foto 1 0.2,0.9   # cuadros sueltos de la escena 1 (tiempo 0..1)

- demo.json: líneas y velocidad de voz
- lib/: base (geometría), materiales, personajes, props, luces, post, motor
- escenas/eN.js: decorado + animación; devuelve {scene, camera, update(t,d)}

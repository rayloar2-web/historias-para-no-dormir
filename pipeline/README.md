# Pipeline de Shorts (Historias para no dormir)
python3 -I make_video.py stories/NNN_titulo.json videos/NNN_titulo.mp4 [carpeta_trabajo]
Requisitos: ffmpeg, espeak-ng (apt-get install -y espeak-ng), python3 con pillow y numpy.
Historia = JSON {title, hook[2], lines[], scenes[], scare_line}. Escenas: house, kitchen, hall, bed, shadow, moon, road, mirror, forest.
Reglas: una historia distinta por día; 30-50 s; gancho en el primer segundo; avisar "hecho con IA" en la descripción.

## Voz (Kokoro, gratis)
Si se define `KOKORO_DIR` (carpeta con `k.onnx` y `v.bin` de kokoro-onnx, release `model-files-v1.0` en GitHub) y `KOKORO_LIB` (paquetes `kokoro-onnx soundfile` instalados con `pip install --target`), el pipeline usa Kokoro (voz por defecto `em_alex`, cambiable con `KOKORO_VOICE`). Sin esas variables usa espeak-ng.

## Motor por defecto (desde el episodio 003)
`make_video.py` usa `scenes_svg.py` (ilustraciones SVG en capas) y `scenes_v3.py` (camino y bosque con parallax). Defaults: 1080x1920 a 30 fps, voz Kokoro `em_alex` a +12% (`voice_speed` 1.03), subtítulos en la zona segura inferior (`sub_cy` 975), efectos de sonido por capas (`sfx`). Preparar el entorno con `bash pipeline/setup.sh`. Las reglas completas están en `CLAUDE.md` (raíz del repo). El número del próximo episodio sale de `python3 pipeline/next_episode.py`.

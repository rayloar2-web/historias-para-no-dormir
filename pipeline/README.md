# Pipeline de Shorts (Historias para no dormir)
python3 -I make_video.py stories/NNN_titulo.json videos/NNN_titulo.mp4 [carpeta_trabajo]
Requisitos: ffmpeg, espeak-ng (apt-get install -y espeak-ng), python3 con pillow y numpy.
Historia = JSON {title, hook[2], lines[], scenes[], scare_line}. Escenas: house, kitchen, hall, bed, shadow, moon, road, mirror, forest.
Reglas: una historia distinta por día; 30-50 s; gancho en el primer segundo; avisar "hecho con IA" en la descripción.

# VoiceStudio (debpalash/VoiceStudio) — notas 2026-12-20
- App AGPL-3.0 (Electron/Windows x64, CPU ok). Pesos de modelos tienen licencia propia; el modelo por defecto OmniVoice es CC-BY-NC (NO comercial).
- Candidatos Apache-2.0 con español: Fun-CosyVoice3-0.5B (GGUF CPU vía Lourdle/cosyvoice.cpp, HF Lourdle/Fun-CosyVoice3-0.5B-GGUF), Qwen3-TTS 1.7B Base (solo CUDA), VoxCPM2, MOSS-TTS.
- El inventario de VoiceStudio NO asegura "commercial clearance" de ninguno: confirmar licencia upstream.
- CosyVoice3 exige audio de referencia + transcripción: usar SOLO voz propia del usuario (no Francisco/ElevenLabs).
- Este contenedor: Linux, 4 CPU, 15 GB RAM, sin GPU; el pipeline corre acá, no en el PC Windows del usuario.
- INTEGRADO 2026-12-20: voz CosyVoice3 aprobada. python3 pipeline/gen_voice_cosy.py pipeline/stories/NNN.json -> pipeline/voice/NNN/l{i}.mp3 (CPU ~6x tiempo real; engine vidiq+voice_dir). Ref: pipeline/voice/ref. Motor en /home/user/voicestudio (reinstalar: cosyvoice.cpp@67d45feb + GGUF Q8 + frontend-onnx de HF Lourdle/Fun-CosyVoice3-0.5B-2512-GGUF).

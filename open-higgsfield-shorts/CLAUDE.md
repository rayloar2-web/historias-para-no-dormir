# open-higgsfield-shorts (aislado)
CONTEXTO POR DEFECTO de esta carpeta: SOLO videos verticales 9:16 de terror psicológico para "Historias para no dormir", estética analógica/cinematográfica (luz tenue, paleta desaturada, grano sutil). No modificar el pipeline principal (pipeline/, videos/, stories/) ni Shopify/instagram-skills.
REGLA: no descargar modelos pesados ni iniciar renders/generaciones facturadas hasta que el usuario confirme el entorno.
Skills (copiadas de repo/studios/skills a .claude/skills; solo cargan si la sesión se abre en ESTA carpeta): text-to-image, text-to-video, image-to-video, reference-to-video, edit-image, video-edit, video-editor, video-upscale, image-upscale, lip-sync, motion-control. NO existe /video-director en este repo.
Las skills llaman a tools generate_video etc. vía videorouter.sh (requiere API key/MCP). Local: LTX-2.3/2.5 necesitan 24 GB VRAM + 32-48 GB RAM; Wan 2.2 5B 12 GB VRAM. Sin Colab oficial. Licencia LTX: no libre para empresas >US$10M.

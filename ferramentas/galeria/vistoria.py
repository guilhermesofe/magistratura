# Vistoria dos buracos do teto do Pavilhão II: fotos da cornija de 2 em 2 m, nas duas laterais e nas duas pontas
# (Workbench, textura sem luz). Fundo vermelho puro para os buracos saltarem aos olhos.
# uso: blender -b --factory-startup <v4.blend> -P vistoria.py -- <pasta_saida>
import bpy, sys, math
from mathutils import Vector
sai = sys.argv[sys.argv.index("--") + 1]
cena = bpy.context.scene
cena.render.engine = "BLENDER_WORKBENCH"; cena.display.shading.light = "FLAT"; cena.display.shading.color_type = "TEXTURE"
cena.display.shading.background_type = "VIEWPORT"; cena.display.shading.background_color = (1, 0, 0)
cena.render.resolution_x, cena.render.resolution_y = 1400, 700
# buracos: só o que está atrás do teto fica vermelho (faixas, relevo e paredes de fundo somem nesta vistoria)
for o in bpy.data.objects:
    if o.name.startswith(("pav2_mar_faixa_", "portal_faixa_relevo_", "teto_vol", "teto_tampa", "portal_teto_apollon_fundo")): o.hide_render = True
cam = bpy.data.cameras.new("v"); co = bpy.data.objects.new("v", cam); cena.collection.objects.link(co); cena.camera = co; cam.lens = 24
PX0, PX1 = -2.311 - (7.33 - 0.98) * 0.4433, -2.311
PY0, PY1 = 6.25 - 41.52 * 0.4433, 6.25
cx = (PX0 + PX1) / 2
k = 0
for lado, xw, xc in (("leste", PX1, PX0 + 0.25), ("oeste", PX0, PX1 - 0.25)):
    y = PY0 + 1.0
    while y < PY1 - 0.5:
        co.location = Vector((xc, y, 2.4)); alvo = Vector((xw, y, 3.15))
        co.rotation_euler = (alvo - co.location).to_track_quat("-Z", "Y").to_euler()
        cena.render.filepath = f"{sai}/vist_{lado}_{k:02d}_y{y:+.1f}.png"; bpy.ops.render.render(write_still=True); k += 1
        y += 2.0
for ponta, yw, yc in (("sul", PY0, PY0 + 2.2), ("norte", PY1, PY1 - 2.2)):
    co.location = Vector((cx, yc, 2.2)); alvo = Vector((cx, yw, 3.3))
    co.rotation_euler = (alvo - co.location).to_track_quat("-Z", "Y").to_euler(); cam.lens = 18
    cena.render.filepath = f"{sai}/vist_ponta_{ponta}.png"; bpy.ops.render.render(write_still=True)

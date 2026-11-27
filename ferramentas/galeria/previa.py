# Prévia rápida (Eevee) do Pavilhão II no galeria-v4.blend, sem assar: confere geometria antes do Cycles.
# uso: blender -b --factory-startup <v4.blend> -P previa.py -- <saida.png> x y z alvo_x alvo_y alvo_z [lente_mm]
import bpy, sys
from mathutils import Vector
a = sys.argv[sys.argv.index("--") + 1:]
sai = a[0]; p = Vector(map(float, a[1:4])); alvo = Vector(map(float, a[4:7])); lente = float(a[7]) if len(a) > 7 else 16
cena = bpy.context.scene
cam = bpy.data.cameras.new("previa"); co = bpy.data.objects.new("previa", cam); cena.collection.objects.link(co)
cam.lens = lente; co.location = p; co.rotation_euler = (alvo - p).to_track_quat("-Z", "Y").to_euler(); cena.camera = co
import os
if os.environ.get("PREVIA_CYCLES"):
    cena.render.engine = "CYCLES"; cena.cycles.samples = int(os.environ["PREVIA_CYCLES"]); cena.cycles.device = "CPU"; cena.cycles.use_denoising = True
else:
    cena.render.engine = "BLENDER_WORKBENCH"; cena.display.shading.color_type = "TEXTURE"
cena.render.resolution_x, cena.render.resolution_y = 1600, 1000
cena.render.filepath = sai
w = cena.world or bpy.data.worlds.new("w"); cena.world = w
bpy.ops.render.render(write_still=True)

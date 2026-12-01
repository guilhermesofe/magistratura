# Rodar no PC, ANTES do bake (Blender 5.3):
#   blender -b acervo/galerias/constitucional/trabalho/galeria-v4.blend -P ferramentas/galeria/refletores/aplicar_no_blend.py
# Põe no .blend a Liberdade de Delacroix (de volta, na parede oeste da sala alargada) e os 19 refletores brancos de 5 cm
# escondidos em cima da cornija, cada um com uma luz spot FRACA virada para a abóbada (o usuário pediu luz que não atrapalhe).
# Salva como galeria-v5.blend ao lado do original (não sobrescreve o v4).
import bpy, os
from mathutils import Vector
R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..")).replace("\\", "/")
ENERGIA_W = float(os.environ.get("REFLETOR_W", "1.5"))   # por refletor; subir aos poucos se o teto ficar apagado
antes = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=R + "/public/modelos/obras/pavilhao-2/acrescimos-pav2.glb")
novos = [o for o in bpy.data.objects if o not in antes and o.type == "MESH"]
for o in novos:
    if o.name.startswith("refletor_cornija"): o.name = "portal_" + o.name      # portal_*: não é assado, guarda o próprio material
dg = bpy.context.evaluated_depsgraph_get(); n = 0
for o in novos:
    if not o.name.startswith("portal_refletor_cornija"): continue
    me = o.evaluated_get(dg).to_mesh(); mw = o.matrix_world; c = Vector(); d = Vector(); a = 0
    for p in me.polygons:
        if o.material_slots and "glass" in o.material_slots[p.material_index].material.name:
            c += (mw @ p.center) * p.area; d += (mw.to_3x3() @ p.normal) * p.area; a += p.area
    if a == 0: continue
    c /= a; d.normalize()
    luz = bpy.data.lights.new("luz_" + o.name, "SPOT"); luz.energy = ENERGIA_W; luz.spot_size = 1.3; luz.spot_blend = 0.6
    luz.color = (1.0, 0.88, 0.72); luz.shadow_soft_size = 0.02
    ol = bpy.data.objects.new("luz_" + o.name, luz); bpy.context.scene.collection.objects.link(ol)
    ol.location = c + d * 0.01; ol.rotation_euler = (-d).to_track_quat("Z", "Y").to_euler(); n += 1
print("Liberdade:", [o.name for o in novos if o.name.startswith("sculpture.200")], "| refletores com luz:", n)
saida = bpy.data.filepath.replace("galeria-v4.blend", "galeria-v5.blend")
if saida == bpy.data.filepath: saida = bpy.data.filepath[:-6] + "-v5.blend"
bpy.ops.wm.save_as_mainfile(filepath=saida); print("salvo", saida)

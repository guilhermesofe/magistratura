"""Esfera "dispositiva" (usuário, 27/12): "Handshake - Ramadhan Series" (Without texture 3d, CC-BY 4.0), sem esqueleto e mais leve; de frente para quem olha.
uso: python3 scripts/aperto-de-maos.py ferramentas/galeria/conceitos/aperto-de-maos.glb public/galerias/salas/aperto-de-maos.glb"""
import sys, bpy, numpy as np
from mathutils import Matrix
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1]); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
nomes = {"Material.011": "maoA", "Material.012": "punhoA", "Material.004": "maoB", "Material": "punhoB"}; feitos = []
for o in [x for x in bpy.data.objects if x.type == "MESH" and x.data.materials and x.data.materials[0] and x.data.materials[0].name in nomes]:
    m = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); m.transform(o.matrix_world); feitos.append((nomes[o.data.materials[0].name], m))
P = np.concatenate([np.array([v.co for v in m.vertices]) for _, m in feitos]); a, b = P.min(0), P.max(0); print(a, b); meio = (a + b) / 2; k = 2 / (b - a).max()
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
for n, m in feitos:
    m.transform(Matrix.Rotation(-np.pi / 2, 4, "Z") @ Matrix.Scale(k, 4) @ Matrix.Translation(-__import__("mathutils").Vector(meio))); m.materials.clear(); o = bpy.data.objects.new(n, m); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.object.mode_set(mode="OBJECT")
    q = o.modifiers.new("d", "DECIMATE"); q.ratio = min(1, (9000 if n.startswith("mao") else 1800) / sum(len(p.vertices) - 2 for p in m.polygons)); bpy.ops.object.modifier_apply(modifier="d"); bpy.ops.object.shade_smooth(); V = np.array([v.co for v in o.data.vertices]); print(n, len(o.data.polygons), V.min(0).round(2), V.max(0).round(2))
bpy.ops.export_scene.gltf(filepath=sys.argv[2], export_format="GLB", export_materials="NONE", export_texcoords=False, export_yup=True)

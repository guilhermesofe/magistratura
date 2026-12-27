"""Esfera "geral" (usuário, 27/12): do "Lighthouse" (James Truhlar, CC-BY 4.0) ficam a torre e a rocha, separadas em mármore, ouro, vidro e janelas.
uso: python3 scripts/farol.py ferramentas/galeria/conceitos/farol.glb public/galerias/salas/farol.glb"""
import sys, bpy, numpy as np
from mathutils import Matrix
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1]); bpy.context.scene.frame_set(1); bpy.context.view_layer.update()
pega = {"Stone_1": "rocha", "Tower_6": "torre"}; partes = {}
for o in [x for x in bpy.data.objects if x.type == "MESH"]:
    p = o.parent
    while p and p.name not in pega: p = p.parent
    if not p: continue
    m = o.matrix_world; mat = o.data.materials[0].name; V = np.array([m @ v.co for v in o.data.vertices]); print(p.name, mat, V.min(0).round(2), V.max(0).round(2))
    if pega[p.name] == "torre" and mat == "FlatGray.Dark": pass
    for f in o.data.polygons:
        c = V[list(f.vertices)].mean(0); partes.setdefault((pega[p.name], mat), []).append((V[list(f.vertices)], c))
torre = np.concatenate([np.concatenate([q[0] for q in l]) for k, l in partes.items() if k[0] == "torre"]); topo, base = torre[:, 2].max(), torre[:, 2].min(); H = topo - base
rocha = np.concatenate([np.concatenate([q[0] for q in l]) for k, l in partes.items() if k[0] == "rocha"]); chao = rocha[:, 2].min(); eixo = torre[torre[:, 2] > topo - 0.05 * H][:, :2].mean(0); print("torre", base, topo, "rocha", chao, rocha[:, 2].max(), "eixo", eixo)
saida = {}
for (qual, mat), l in partes.items():
    for tri, c in l:
        a = (c[2] - base) / H; r = np.hypot(*(c[:2] - eixo))
        n = "rocha" if qual == "rocha" else "janelas" if mat.startswith("White") and a < 0.6 else "vidro" if mat.startswith("White") else "ouro" if a > 0.66 or mat != "FlatGray.Light" else "torre"
        saida.setdefault(n, []).append(tri)
bpy.ops.wm.read_factory_settings(use_empty=True); k = 1 / (topo - chao)
for n, l in saida.items():
    vs, fs = [], []
    for t in l: fs.append(list(range(len(vs), len(vs) + len(t)))); vs += [((x - eixo[0]) * k, (y - eixo[1]) * k, (z - chao) * k) for x, y, z in t]
    d = bpy.data.meshes.new(n); d.from_pydata(vs, [], fs); o = bpy.data.objects.new(n, d); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.remove_doubles(threshold=0.0002); bpy.ops.object.mode_set(mode="OBJECT")
    if len(d.polygons) > 5000: q = o.modifiers.new("d", "DECIMATE"); q.ratio = 5000 / len(d.polygons); bpy.ops.object.modifier_apply(modifier="d")
    bpy.ops.object.shade_smooth_by_angle(angle=0.6); uv = d.uv_layers.new().data # a pedra dá a volta na torre, sem esticar
    for f in d.polygons:
        angs = [np.arctan2(d.vertices[d.loops[i].vertex_index].co.y, d.vertices[d.loops[i].vertex_index].co.x) for i in f.loop_indices]; ref = angs[0]
        for i, a in zip(f.loop_indices, angs):
            c = d.vertices[d.loops[i].vertex_index].co; a += 2 * np.pi * round((ref - a) / (2 * np.pi)); uv[i].uv = (a / (2 * np.pi) * (1 if n == "torre" else 3), c.z * 1.4) if n == "torre" else (c.x * 1.6, c.y * 1.6 + c.z)
    o.select_set(False); P = np.array([v.co for v in d.vertices]); print(n, len(d.polygons), P.min(0).round(3), P.max(0).round(3))
bpy.ops.export_scene.gltf(filepath=sys.argv[2], export_format="GLB", export_materials="NONE", export_yup=True)

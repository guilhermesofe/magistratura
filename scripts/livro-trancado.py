"""Esfera "cogente" (usuário, 27/12): do "Chained (medieval) library book" (Andy Woodhead, CC-BY 4.0) fica só o livro, com a textura dele; saem a tábua e a corrente presa nela.
uso: python3 scripts/livro-trancado.py ferramentas/galeria/conceitos/livro-acorrentado.glb public/galerias/salas/livro-trancado.glb"""
import sys, bpy, numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1])
ob = [o for o in bpy.data.objects if o.type == "MESH"]; livro = [o for o in ob if o.data.materials[0].name == "Book_dec"]; metal = [o for o in ob if o.data.materials[0].name == "Metal_dec"]
def junta(l, nome):
    bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in l]; bpy.context.view_layer.objects.active = l[0]; bpy.ops.object.join(); o = l[0]
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM"); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.name = nome
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.customdata_custom_splitnormals_clear() if o.data.has_custom_normals else None; bpy.ops.mesh.remove_doubles(threshold=1e-6); bpy.ops.object.mode_set(mode="OBJECT"); return o
L = junta(livro, "livro"); M = junta(metal, "metal"); V = np.array([v.co for v in L.data.vertices]); a, b = V.min(0), V.max(0); print("livro", a, b)
bpy.ops.object.select_all(action="DESELECT"); M.select_set(True); bpy.context.view_layer.objects.active = M; bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.separate(type="LOOSE"); bpy.ops.object.mode_set(mode="OBJECT")
fica = []
for o in list(bpy.context.selected_objects):
    P = (np.array([v.co for v in o.data.vertices]) - a) / (b - a); c = (P.min(0) + P.max(0)) / 2; tam = P.max(0) - P.min(0); dentro = (P.min(0) > -0.12).all() and (P.max(0) < 1.12).all()
    if len(P) > 30: print(o.name, len(P), "ok" if dentro else "sai", P.min(0).round(2), P.max(0).round(2))
    if dentro: fica.append(o)
    else: bpy.data.objects.remove(o)
M = junta(fica, "metal") if fica else None
k = 2 / (b - a).max(); meio = (a + b) / 2
for o, alvo in ((L, 20000), (M, 7000)):
    if not o: continue
    for v in o.data.vertices: v.co = (v.co - __import__("mathutils").Vector(meio)) * k
    n = sum(len(p.vertices) - 2 for p in o.data.polygons); q = o.modifiers.new("d", "DECIMATE"); q.ratio = min(1, alvo / n); bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="d"); bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=0.7); print(o.name, len(o.data.polygons), np.array([v.co for v in o.data.vertices]).min(0), np.array([v.co for v in o.data.vertices]).max(0))
for o in list(bpy.data.objects):
    if o not in (L, M): bpy.data.objects.remove(o)
for im in bpy.data.images:
    if im.size[0] > 1024: im.scale(1024, 1024)
# o dourado pintado no couro puxava para o verde: vai para o tom do nosso ouro
im = next(n.image for n in bpy.data.materials["Book_dec"].node_tree.nodes if n.type == "TEX_IMAGE" and n.image.colorspace_settings.name == "sRGB"); p = np.array(im.pixels[:], "f4").reshape(-1, 4); mx, mn = p[:, :3].max(1), p[:, :3].min(1); sat = (mx - mn) / mx.clip(1e-4); verde = p[:, 1] / p[:, 0].clip(1e-4)
q = np.clip((sat - 0.42) / 0.12, 0, 1) * np.clip((verde - 0.74) / 0.08, 0, 1) * np.clip((mx - 0.25) / 0.15, 0, 1); novo = mx[:, None] * np.array([1.08, 0.80, 0.44]); p[:, :3] = p[:, :3] * (1 - q[:, None]) + novo.clip(0, 1) * q[:, None]; print("dourado", (q > 0.5).mean()); im.pixels[:] = p.ravel().tolist(); im.update(); im.pack()
bpy.ops.export_scene.gltf(filepath=sys.argv[2], export_format="GLB", export_image_format="WEBP", export_image_quality=84, export_yup=True)

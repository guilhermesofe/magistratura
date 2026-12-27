# ROCHAS ESCANEADAS (Poly Haven, CC0, enviadas pelo usuário): tira a malha leve do .blend e assa o relevo (normal map) e a cova na própria cor, porque o jardim usa luz pintada.
#   python3 scripts/rocha.py MODELO.blend COR RELEVO SAIDA.glb [OBJETO]   → depois scripts/bichos.py SAIDA.glb rocha-X PASTA +y parado pousa=:1:2:1 e scripts/bichos.mjs
import bpy, sys, os, numpy as np
from PIL import Image
arq, cor, rel, sai, *ob = sys.argv[1:]; bpy.ops.wm.open_mainfile(filepath=arq, use_scripts=False)
o = bpy.data.objects[ob[0]] if ob else min((x for x in bpy.data.objects if x.type == 'MESH' and len(x.data.polygons) > 3000), key=lambda x: len(x.data.polygons))
def le(f):
    if f.endswith('.exr'): i = bpy.data.images.load(f); a = np.array(i.pixels[:], 'f4').reshape(i.size[1], i.size[0], -1)[::-1, :, :3]; return a
    return np.asarray(Image.open(f).convert('RGB'), 'f4') / 255
C, N = le(cor), le(rel)
if N.shape != C.shape: N = np.asarray(Image.fromarray((N.clip(0, 1) * 255).astype('u1')).resize(C.shape[1::-1]), 'f4') / 255
z = (N[..., 2] * 2 - 1).clip(0, 1); lado = (N[..., 1] * 2 - 1); luz = (0.35 + 0.65 * z ** 1.5) * (1 + 0.28 * lado); C = (C * (luz / np.median(luz))[..., None]).clip(0, 1)
png = os.path.splitext(sai)[0] + '.png'; Image.fromarray((C * 255).astype('u1')).save(png)
m = bpy.data.materials.new('rocha'); m.use_nodes = True; t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(png); t.links.new(i.outputs[0], b.inputs['Base Color'])
o.data.materials.clear(); o.data.materials.append(m)
for x in list(bpy.data.objects):
    if x != o: bpy.data.objects.remove(x)
for c in list(o.users_collection): c.objects.unlink(o)
bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update()
o.location = (0, 0, 0); o.hide_viewport = o.hide_render = False; o.hide_set(False); o.select_set(True)
bpy.ops.export_scene.gltf(filepath=sai, use_selection=True, export_animations=False); print('ok', o.name, len(o.data.polygons), [round(d, 2) for d in o.dimensions])

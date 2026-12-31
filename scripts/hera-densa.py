# Muro de hera (ou buxo) denso: planta a hera 3D do usuário num ladrilho que emenda e fotografa de frente. Alfa = altura da folha (as cascas de fora de Buxo só mostram as folhas de cima).
#   python3 scripts/hera-densa.py HERA.glb SAIDA.webp LADO_PX AMOSTRAS [so=NOME larg=METROS(planta) n=PLANTAS_POR_LADO lado=METROS cor=r,g,b fundo=r,g,b]
import bpy, sys, math, random, numpy as np, mathutils, os
from PIL import Image
arq, sai, px, am = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); random.seed(4); op = dict(a.split('=') for a in sys.argv[5:]); W = float(op.get('lado', 1.6)); COR = [float(x) for x in op.get('cor', '1,1,1').split(',')]; CHAO = [float(x) for x in op.get('fundo', '.012,.02,.006').split(',')]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=arq); s = bpy.context.scene
o = [x for x in bpy.data.objects if x.type == 'MESH' and x.name != 'Icosphere' and op.get('so', '') in x.name]; bpy.context.view_layer.update()
col = bpy.data.collections.new('hera')
for x in o:
    M = x.matrix_world.copy(); x.parent = None; x.matrix_world = M
    for c in list(x.users_collection): c.objects.unlink(x)
    col.objects.link(x)
P = np.array([x.matrix_world @ mathutils.Vector(c) for x in o for c in x.bound_box]); esc = float(op['larg']) / np.ptp(P[:, 0]) if 'larg' in op else 1; meio = mathutils.Vector((*(P.min(0)[:2] + P.max(0)[:2]) / 2, P[:, 2].min())) if 'larg' in op else mathutils.Vector((0, 0, 0)); col.instance_offset = meio; alt = np.ptp(P[:, 2]) * esc
n = int(op.get('n', 7)); L = np.ptp(P[:, 0]) * esc; m = L * 1.1
bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, -.02 if 'larg' in op else .05)); f = bpy.context.object; mt = bpy.data.materials.new('f'); mt.use_nodes = True; mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*CHAO, 1); f.data.materials.append(mt)
T = float(op.get('tomba', .35))
for i in range(n):
    for j in range(n):
        x, y = ((i + .5 + random.uniform(-.35, .35)) / n * W, (j + .5 + random.uniform(-.35, .35)) / n * W); g, a, b = random.uniform(0, 6.3), random.gauss(0, T), random.gauss(0, T); z = random.uniform(-.13, .06) * alt / .7; e = random.uniform(.85, 1.15)
        for dx in (-W, 0, W):
            for dy in (-W, 0, W):
                if -m < x + dx < W + m and -m < y + dy < W + m:
                    q = bpy.data.objects.new('i', None); q.instance_type = 'COLLECTION'; q.instance_collection = col; q.location = (x + dx, y + dy, z); q.rotation_euler = (a, b, g); q.scale = (e,) * 3; s.collection.objects.link(q)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = W; cam.location = (W / 2, W / 2, 5); s.collection.objects.link(cam); s.camera = cam
l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); l.data.energy = 2.2; l.data.angle = .5; l.rotation_euler = (.6, .35, 0); s.collection.objects.link(l)
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.1
s.render.engine = 'CYCLES'; s.cycles.samples = am; s.cycles.use_denoising = True; s.cycles.transparent_max_bounces = 16; s.cycles.max_bounces = 3; s.render.resolution_x = s.render.resolution_y = px; s.view_settings.view_transform = 'Standard'; s.render.use_persistent_data = True
s.view_layers[0].use_pass_z = True; s.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'; s.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; t = sai + '.exr'; s.render.use_file_extension = False; s.render.filepath = t; bpy.ops.render.render(write_still=True)
import OpenEXR # pip install OpenEXR
k = {c: v for q in OpenEXR.File(t, separate_channels=True).parts for c, v in {**q.channels}.items()}; print(list(k)); os.remove(t); ch = lambda f: next(v.pixels for c, v in k.items() if c.endswith(f)).astype('f4')
C = np.stack([ch('Combined.R'), ch('Combined.G'), ch('Combined.B')], -1); Z = ch('Z'); alto = 5 - np.minimum(Z, 6); C = C / np.percentile(C.mean(-1), 97) * .55 * np.array(COR)
C = np.where(C <= .0031308, C * 12.92, 1.055 * np.clip(C, 1e-5, 1) ** (1 / 2.4) - .055); lo, hi = np.percentile(alto, [8, 75]); al = np.clip((alto - lo) / (hi - lo), 0, 1)
print('altura', lo, hi, 'cor', (C.mean((0, 1)) * 255).round()); Image.fromarray((np.dstack([np.clip(C, 0, 1), al]) * 255).astype('u1'), 'RGBA').save(sai, quality=88, exact=True)

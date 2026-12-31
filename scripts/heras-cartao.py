"""Heras do usuário (ferramentas/galeria/modelos-guardados, CC-BY) em versão leve: foto de frente, em alta, num cartão recortado.
python3 -I scripts/heras-cartao.py ENTRADA.glb NOME PASTA VISTA(-y|x)  depois: node scripts/bichos.mjs PASTA/NOME 10"""
import bpy, sys, json, numpy as np, mathutils
from PIL import Image
from scipy.ndimage import distance_transform_edt
arq, nome, pasta, vista = sys.argv[1:5]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=arq); s = bpy.context.scene
pts = np.array([o.matrix_world @ mathutils.Vector(c) for o in s.objects if o.type == 'MESH' for c in o.bound_box]); lo, hi = pts.min(0), pts.max(0); c = (lo + hi) / 2; d = hi - lo
v = mathutils.Vector((1, 0, 0) if vista == 'x' else (0, -1, 0)); larg = d[1] if vista == 'x' else d[0]; alto = d[2]; k = 2048 / max(larg, alto); W, H = max(8, int(larg * k)), max(8, int(alto * k))
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(larg, alto); L = max(d); cam.data.clip_start = L * .001; cam.data.clip_end = L * 30; cam.location = mathutils.Vector(c) + v * L * 6; cam.rotation_euler = v.to_track_quat('Z', 'Y').to_euler()
sol = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); sol.data.energy = 2.6; sol.data.angle = .5; sol.parent = cam; sol.rotation_euler = (-.7, .35, 0); s.collection.objects.link(sol)
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .8
s.render.engine = 'CYCLES'; s.cycles.samples = 12; s.cycles.max_bounces = 4; s.cycles.transparent_max_bounces = 24; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'; s.render.resolution_x, s.render.resolution_y = W, H; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = f'{pasta}/{nome}.png'; bpy.ops.render.render(write_still=True)
a = np.asarray(Image.open(f'{pasta}/{nome}.png').convert('RGBA')).copy(); ix = distance_transform_edt(a[..., 3] < 128, return_distances=False, return_indices=True); a[..., :3] = a[ix[0], ix[1], :3]; Image.fromarray(a, 'RGBA').save(f'{pasta}/{nome}.webp', quality=88, exact=True)
r = W / H / 2
np.array([(-r, 0, 0), (r, 0, 0), (r, 1, 0), (-r, 1, 0)], 'f4').tofile(f'{pasta}/{nome}.pos'); np.array([(0, 1), (1, 1), (1, 0), (0, 0)], 'f4').tofile(f'{pasta}/{nome}.uv'); np.array([(0, 1, 2), (0, 2, 3)], 'u4').tofile(f'{pasta}/{nome}.tri'); json.dump({'n': 4, 'trechos': {'pousa': [0, 1]}}, open(f'{pasta}/{nome}.json', 'w')); print(nome, W, H, 'cobre', (a[..., 3] > 128).mean().round(2))

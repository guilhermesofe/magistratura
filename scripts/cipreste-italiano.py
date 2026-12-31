"""Cipreste-italiano do usuário (430 mil faces, sem foto) em versão leve: o corpo é um fuso com a foto do próprio cipreste em 8 lados, e por cima vão raminhos soltos (foto de um pedaço da copa).
python3 scripts/cipreste-italiano.py CIPRESTE.glb PASTA   depois: node scripts/bichos.mjs PASTA/cipreste-italiano 5000"""
import bpy, sys, os, json, math, random, numpy as np, mathutils
from PIL import Image
arq, pasta = sys.argv[1:3]; random.seed(8); NL, T = 8, 2048
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=arq); s = bpy.context.scene; o = {x.name: x for x in bpy.data.objects if x.type == 'MESH' and x.name != 'Icosphere'}
F = next(v for k, v in o.items() if 'olhagem' in k); n = len(F.data.vertices); P = np.empty(n * 3, 'f4'); F.data.vertices.foreach_get('co', P); M = np.array(F.matrix_world); P = P.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]; z0 = min((v.matrix_world @ mathutils.Vector(c)).z for v in o.values() for c in v.bound_box); H = P[:, 2].max() - z0
cx, cy = np.median(P[:, 0]), np.median(P[:, 1]); R = np.hypot(P[:, 0] - cx, P[:, 1] - cy); perfil = lambda z, q=80: np.percentile(R[abs(P[:, 2] - z) < .12], q) if (abs(P[:, 2] - z) < .12).sum() > 30 else .03
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.type = 'ORTHO'; s.collection.objects.link(cam); s.camera = cam
l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); l.data.energy = 2.4; l.data.angle = .6; l.parent = cam; l.rotation_euler = (-.75, .25, 0); s.collection.objects.link(l)
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .9
s.render.engine = 'CYCLES'; s.cycles.samples = 12; s.cycles.use_denoising = True; s.cycles.max_bounces = 3; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'; s.render.use_persistent_data = True; s.render.image_settings.color_mode = 'RGBA'
def tira(a, z, larg, alto, px, py, f): # foto de frente para o lado a
    d = mathutils.Vector((math.cos(a), math.sin(a), 0)); cam.location = mathutils.Vector((cx, cy, z)) + d * 5; cam.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); cam.data.ortho_scale = max(larg, alto); s.render.resolution_x, s.render.resolution_y = px, py; s.render.filepath = f; bpy.ops.render.render(write_still=True); return Image.open(f).convert('RGBA')
meia = math.tan(math.pi / NL); rm = max(perfil(z) for z in np.arange(z0 + .4, z0 + H, .2)); LT = 2 * rm * meia; px = 168; at = Image.new('RGBA', (T, T))
for k in range(NL):
    f = tira(k * 2 * math.pi / NL, z0 + H / 2, LT, H, px, T, f'{pasta}/t.png'); a = np.asarray(f).copy(); c = a[..., :3].astype(float); m = a[..., 3] > 200; med = c[m].mean(0) * .45; c = np.where(m[..., None], c, med); at.paste(Image.fromarray(np.dstack([c, np.full(m.shape, 255)]).astype('u1'), 'RGBA'), (k * px, 0))
# raminhos: só a folhagem de fora, num pedaço da copa, com a borda recortada pela própria folha
tri = np.empty(len(F.data.polygons) * 3, 'i4'); F.data.polygons.foreach_get('vertices', tri); tri = tri.reshape(-1, 3)
import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
_, w_ = np.unique(P.round(4), axis=0, return_inverse=True); w_ = w_.ravel(); J = w_[tri]; q, il = cc(sp.coo_matrix((np.ones(len(J) * 2), (np.r_[J[:, 0], J[:, 1]], np.r_[J[:, 1], J[:, 2]])), shape=(w_.max() + 1,) * 2)); il = il[w_]; ct = np.stack([np.bincount(il, P[:, e]) / np.bincount(il) for e in range(3)], 1)
for x in o.values(): x.hide_render = True
CEL, TR = 680, .62
for k in range(3):
    a, z = k * 2.1 + .4, z0 + 1.6 + k * .55; d = np.array([math.cos(a), math.sin(a)]); t = np.array([-d[1], d[0]]); rr = perfil(z); pr = (ct[:, :2] - [cx, cy]) @ d; pt = (ct[:, :2] - [cx, cy]) @ t; dz = ct[:, 2] - z
    dentro = (pr > rr * .45) & ((pt / .19) ** 2 + (dz / .25) ** 2 < 1 + .25 * np.sin(np.arctan2(dz, pt) * 7 + k)); ts = tri[dentro[il[tri[:, 0]]]]; me = bpy.data.meshes.new('r'); us = np.unique(ts); mp = {v: i for i, v in enumerate(us)}; me.from_pydata([tuple(v) for v in P[us]], [], [[mp[v] for v in f] for f in ts]); ob = bpy.data.objects.new('r', me); s.collection.objects.link(ob)
    src = F.data.color_attributes[0]; cor = np.empty(len(src.data) * 4, 'f4'); src.data.foreach_get('color', cor); cor = cor.reshape(-1, 4); cv = cor[us] if src.domain == 'POINT' else np.tile(cor.mean(0), (len(us), 1)); ca = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', cv.astype('f4').ravel()); mt = bpy.data.materials.new('r'); mt.use_nodes = True; nd = mt.node_tree.nodes.new('ShaderNodeVertexColor'); nd.layer_name = 'Color'; mt.node_tree.links.new(nd.outputs[0], mt.node_tree.nodes['Principled BSDF'].inputs[0]); mt.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .8; me.materials.append(mt)
    f = np.asarray(tira(a, z, TR, TR, CEL, CEL, f'{pasta}/t.png')).copy(); print('ramo', k, dentro.sum(), 'cobre', (f[..., 3] > 128).mean()); ob.hide_render = True
    from scipy.ndimage import distance_transform_edt; ix = distance_transform_edt(f[..., 3] < 160, return_distances=False, return_indices=True); f[..., :3] = f[ix[0], ix[1], :3]; at.paste(Image.fromarray(f, 'RGBA'), (T - CEL, k * (CEL + 4)))
os.remove(f'{pasta}/t.png'); at.save(f'{pasta}/cipreste-italiano.webp', quality=88, exact=True)
V, U, I = [], [], []
def poe(ps, us): b = len(V); V.extend(ps); U.extend(us); return b
zs = np.r_[z0 + .0, z0 + .12, z0 + .25, np.linspace(z0 + .42, z0 + H * .995, 15)]; raio = [(.05 if z < z0 + .3 else max(.012, perfil(z, 60) * .9)) for z in zs]
for k in range(NL):
    a0, a1 = [(k + e) * 2 * math.pi / NL for e in (-.5, .5)]
    for j in range(len(zs) - 1):
        q = []
        for z, r_, a, sg in ((zs[j], raio[j], a0, -1), (zs[j], raio[j], a1, 1), (zs[j + 1], raio[j + 1], a1, 1), (zs[j + 1], raio[j + 1], a0, -1)):
            rc = r_ / math.cos(math.pi / NL); q.append(((rc * math.cos(a), z - z0, -rc * math.sin(a)), ((k * px + px / 2 + sg * (r_ * meia) / LT * (px - 2)) / T, 1 - (z - z0) / H)))
        b = poe([p[0] for p in q], [p[1] for p in q]); I += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
N = 620; ac = np.cumsum([perfil(z, 60) + .05 for z in np.linspace(z0 + .3, z0 + H - .12, 400)]); ac /= ac[-1]
for i in range(N):
    z = np.interp((i + .5) / N, ac, np.linspace(z0 + .3, z0 + H - .12, 400)); r_ = max(.02, perfil(z, 60)) * .9; a = i * 2.39996 + random.uniform(-.2, .2); t = (.44 if r_ > .3 else .2 + .8 * r_) * random.uniform(.8, 1.2); d = np.array([math.cos(a), 0, -math.sin(a)]); up = np.array([0, 1, 0]); lado = np.cross(up, d); gi = random.gauss(0, .25); inc = random.uniform(.25, .8)
    y = up * math.cos(inc) + d * math.sin(inc); x = lado * math.cos(gi) + y * math.sin(gi) + d * random.uniform(-.5, .5); x /= np.linalg.norm(x); y = y * math.cos(gi) - lado * math.sin(gi); c = d * (r_ - .02) + up * (z - z0); c3 = i % 3; u0, v0 = (T - CEL + 2) / T, (c3 * (CEL + 4) + 2) / T; e = (CEL - 4) / T
    b = poe([tuple(c + x * p * t + y * qy * t) for p, qy in ((-1, -.8), (1, -.8), (1, 1.2), (-1, 1.2))], [(u0, v0 + e), (u0 + e, v0 + e), (u0 + e, v0), (u0, v0)]); I += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
V = np.array(V, 'f4') / H; V.tofile(f'{pasta}/cipreste-italiano.pos'); np.array(U, 'f4').tofile(f'{pasta}/cipreste-italiano.uv'); np.array(I, 'u4').tofile(f'{pasta}/cipreste-italiano.tri'); json.dump({'n': len(V), 'trechos': {'pousa': [0, 1]}}, open(f'{pasta}/cipreste-italiano.json', 'w')); print('ok', len(V), len(I), 'raio', rm)

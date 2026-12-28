# BUQUÊ: separa as espécies de flowers.glb (rahumbarger27, CC-BY) e a urna de garden_urn.glb (Lyskilde, CC-BY), leves, para plantar nos vasos das salas.
#   python3 scripts/buque.py PASTA [NOME...]   → PASTA/NOME.{pos,uv,tri,json,webp}; depois: node scripts/bichos.mjs PASTA/NOME 9999
# Flor: 1 de altura, o pé da haste em (0,0,0). Urna: 1 de altura, a borda arredondada de verdade.
import bpy, bmesh, sys, re, json, math, subprocess, os, numpy as np
from mathutils import Vector
pasta, *so = sys.argv[1:]; raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def abre(a):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{raiz}/{a}'); bpy.context.view_layer.update(); return [o for o in bpy.data.objects if o.type == 'MESH' and o.name != 'Icosphere']
def fim(nome, l, foto):
    bpy.ops.object.select_all(action='DESELECT')
    for o in l: o.hide_set(False); o.select_set(True)
    for o in list(bpy.data.objects):
        if o.type == 'MESH' and o not in l: bpy.data.objects.remove(o)
    bpy.ops.wm.save_as_mainfile(filepath=f'{pasta}/{nome}.blend'); print(subprocess.run([sys.executable, f'{raiz}/scripts/bichos.py', f'{pasta}/{nome}.blend', nome, pasta, '+x', 'pousa=:1:2:1', 'parado', f'foto={foto}'], capture_output=True, text=True).stdout.strip().splitlines()[-1])
def menos(o, r):
    if r >= 1: return
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=max(o.dimensions) / max(o.matrix_world.to_scale()) * 1e-4); b.to_mesh(o.data); b.free()
    bpy.context.view_layer.objects.active = o; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = r; bpy.ops.object.modifier_apply(modifier='d')
def pts(o): return np.array([o.matrix_world @ v.co for v in o.data.vertices])
def mat(o): return o.material_slots[0].material.name.split('.')[0]
MENOS = dict(lambert15=0.16, lambert13=0.3, lambert16=0.35, lambert27=0.35, lambert26=0.22, lambert25=0.2, lambert18=0.14, lambert24=0.14, lambert32=0.4, lambert8=0.16, lambert19=0.35, lambert11=0.26)
for nome, h, flor, quantos, foto in [('nigela', 'nstem', {'lambert15', 'lambert13', 'lambert16'}, 0, 512), ('astrancia', 'astem', {'lambert27', 'lambert26', 'lambert25'}, 1, 512), ('espora', 'larkspur_', {'lambert18', 'lambert24', 'lambert32', 'lambert28', 'lambert29', 'lambert30', 'lambert31'}, 0, 768), ('espiga', 'bbg3_bb30', set(), 0, 512), ('eucalipto', 'eucalyptus1', {'lambert8'}, 0, 512)]:
    if so and nome not in so: continue
    objs = abre('flowers.glb'); hs = [o for o in objs if o.name.startswith(h)]; todas = [o for o in objs if re.match('nstem|astem|larkspur_|eucalyptus[12]', o.name)]
    P = {o: pts(o) for o in todas}; topo = {o: p[p[:, 2].argmax()] for o, p in P.items()}
    haste = hs[quantos]; l = [haste]
    for o in objs:
        if mat(o) in flor:
            c = pts(o).mean(0); perto = min([q for q in todas if q.name.startswith(h[:8] if h != 'eucalyptus1' else 'eucalyptus')], key=lambda q: np.linalg.norm((topo[q] if h in ('nstem', 'astem') else P[q][np.linalg.norm(P[q] - c, axis=1).argmin()]) - c))
            if perto is haste: l.append(o)
    if nome == 'astrancia': l = [o for k, o in enumerate(l) if mat(o) != 'lambert25' or k % 2]
    juntos = {}; [juntos.setdefault(mat(o), []).append(o) for o in l]; l = []
    for m, q in juntos.items(): # tudo do mesmo material vira uma peça só, e só então afina
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in q]; bpy.context.view_layer.objects.active = q[0]; q[0].data = q[0].data.copy(); bpy.ops.object.join() if len(q) > 1 else None; menos(q[0], MENOS.get(m, 1)); l.append(q[0])
    fim(nome, l, foto)
    p = np.fromfile(f'{pasta}/{nome}.pos', 'f4').reshape(-1, 3); pe = p[p[:, 1] < 0.03].mean(0); p -= [pe[0], 0, pe[2]]; a = p[p[:, 1] > 0.8].mean(0); p[:, [0, 2]] -= np.clip(p[:, 1:2] / a[1], 0, 1) * a[[0, 2]] * 0.75; p.tofile(f'{pasta}/{nome}.pos'); print('  largura', np.ptp(p, axis=0).round(2)) # a haste nasce no zero e a flor fica quase em cima dela
if so and 'urna-campo' not in so: sys.exit()
objs = abre('garden_urn.glb'); u = next(o for o in objs if o.name.startswith('GardenUrn')); b = bmesh.new(); b.from_mesh(u.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-3 * max(v.co.length for v in b.verts)); cr = b.edges.layers.float.new('crease_edge')
for e in b.edges: e[cr] = 1.0 if len(e.link_faces) != 2 or e.calc_face_angle(0) > math.radians(38) else 0.0
b.to_mesh(u.data); b.free(); bpy.context.view_layer.objects.active = u; m = u.modifiers.new('s', 'SUBSURF'); m.levels = 1; bpy.ops.object.modifier_apply(modifier='s'); fim('urna-campo', [u], 1024)

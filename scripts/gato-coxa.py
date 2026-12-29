# GATO LARANJA: engrossa a COXA e a PATA de trás na malha (usuário, 28/12: a coxa era fina; a do preto é larga e se funde com a garupa).
#   python3 scripts/gato-coxa.py ENTRADA.blend SAIDA.blend [coxa=1.5] [pata=1.25] [suave=0.5] [rep=3] [enche=0]
# Cada ponto da pele afasta-se do eixo do osso, na pose de repouso, proporcional ao peso no osso (coxa = osso Hip; pata = Ball). Vale também para as formas-chave. Depois: bichos.py de novo.
import bpy, sys
from mathutils import Vector as V
arq, saida, *r = sys.argv[1:]; kv = dict(x.split('=') for x in r); coxa = float(kv.get('coxa', 1.5)); pata = float(kv.get('pata', 1.25)); SUAVE = float(kv.get('suave', 0.5)); SREP = int(kv.get('rep', 3))
bpy.ops.wm.open_mainfile(filepath=arq)
a = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); m = bpy.data.objects['Ginger.002']; Mi = m.matrix_world.inverted(); AW = a.matrix_world
# 1. suaviza os pesos da pele: o encaixe áspero coxa/barriga/axila esticava a malha em fitas (190 arestas esticadas contra 14 no gato preto)
bpy.context.view_layer.objects.active = m; [o.select_set(o == m) for o in bpy.data.objects]
if SUAVE > 0:
    bpy.ops.object.mode_set(mode='WEIGHT_PAINT'); bpy.ops.object.vertex_group_smooth(group_select_mode='ALL', factor=SUAVE, repeat=SREP, expand=0.0); bpy.ops.object.mode_set(mode='OBJECT')
n = len(m.data.vertices); desl = [V((0, 0, 0)) for _ in range(n)]
def eixo(osso, fim): b = a.data.bones[osso]; f = a.data.bones[fim] if fim else b; return Mi @ (AW @ b.head_local), Mi @ (AW @ (f.tail_local if fim else b.tail_local))
for l in 'lr':
    for osso, fim, fator, afunila in ((f'Wolf_{l}_HindLeg_HipSHJnt', None, coxa, True), (f'Wolf_{l}_HindLeg_BallSHJnt', f'Wolf_{l}_HindLeg_ToeSHJnt', pata, False)):
        gi = m.vertex_groups[osso].index; p0, p1 = eixo(osso, fim); d = p1 - p0; L2 = d.length_squared
        for v in m.data.vertices:
            w = next((g.weight for g in v.groups if g.group == gi), 0)
            if w <= 0: continue
            t = (v.co - p0).dot(d) / L2; q = p0 + d * t; rad = v.co - q   # só o afastamento do eixo (sem a parte ao longo do osso)
            k = min(1, t / 0.25, (1 - t) / 0.25) if afunila else min(1, max(0, (t - 0.25) / 0.35))   # coxa: afina nas pontas; pata: o calcanhar (início do osso) não cresce
            desl[v.index] += rad * (fator - 1) * w * max(0, k)
for i, v in enumerate(m.data.vertices): v.co += desl[i]
if m.data.shape_keys:
    for kb in m.data.shape_keys.key_blocks:
        for i, p in enumerate(kb.data): p.co += desl[i]
# 3. PREENCHE: uma peça de volume (elipsoide) presa ao osso da coxa, onde a pele fazia fita/buraco entre a coxa e a garupa (usuário, 28/12)
import bmesh, math
ENCHE = float(kv.get('enche', 0))   # desligado por padrão: o volume pequeno quase não aparece e o grande vira bola (28/12)
if ENCHE > 0:
    uv0 = m.data.uv_layers[0].data; uv_de = {}
    for lp in m.data.loops: uv_de.setdefault(lp.vertex_index, tuple(uv0[lp.index].uv))
    mat = next((i for i, x in enumerate(m.data.materials) if x and 'diffuse' in x.name), len(m.data.materials) - 1); P0 = [v.co.copy() for v in m.data.vertices]
    novos = []
    for l in 'lr':
        osso = f'Wolf_{l}_HindLeg_HipSHJnt'; p0, p1 = eixo(osso, None); gi = m.vertex_groups[osso].index; d = p1 - p0; L = d.length; u = d.normalized()
        rs = sorted((v.co - (p0 + u * (v.co - p0).dot(u))).length for v in m.data.vertices if any(g.group == gi and g.weight > 0.6 for g in v.groups) and 0.2 < (v.co - p0).dot(u) / L < 0.8)
        R = (rs[len(rs) // 2] if rs else L * 0.4) * ENCHE
        c = p0 + d * 0.38 + (V((0, 0, 1)) * 0 )
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
        q = u.to_track_quat('Z', 'Y')   # o eixo Z da esfera vira o eixo do osso
        for v in bm.verts: v.co = c + q @ V((v.co.x * R * 1.05, v.co.y * R * 1.05, v.co.z * L * 0.62))
        me = bpy.data.meshes.new('enche' + l); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('enche' + l, me); bpy.context.collection.objects.link(ob); ob.matrix_world = m.matrix_world.copy()
        me.uv_layers.new(name='UVMap'); ul = me.uv_layers[0].data
        for lp in me.loops:
            vi = min(range(len(P0)), key=lambda i: (P0[i] - me.vertices[lp.vertex_index].co).length_squared); ul[lp.index].uv = uv_de.get(vi, (0.5, 0.5))
        for poly in me.polygons: poly.material_index = mat
        [me.materials.append(mt) for mt in m.data.materials]
        vg = ob.vertex_groups.new(name=osso); vg.add([v.index for v in me.vertices], 1.0, 'REPLACE'); novos.append(ob)
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in novos]; m.select_set(True); bpy.context.view_layer.objects.active = m; bpy.ops.object.join()
print('ENGROSSADO', sum(1 for d in desl if d.length > 1e-6), 'pontos')
bpy.ops.wm.save_as_mainfile(filepath=saida)

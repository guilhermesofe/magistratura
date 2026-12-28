# GATO LARANJA: engrossa a COXA e a PATA de trás na malha (usuário, 28/12: a coxa era fina; a do preto é larga e se funde com a garupa).
#   python3 scripts/gato-coxa.py ENTRADA.blend SAIDA.blend [coxa=1.5] [pata=1.25] [suave=0.5] [rep=3]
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
print('ENGROSSADO', sum(1 for d in desl if d.length > 1e-6), 'pontos')
bpy.ops.wm.save_as_mainfile(filepath=saida)

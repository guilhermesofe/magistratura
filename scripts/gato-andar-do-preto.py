# ANDAR DO GATO PRETO NO LARANJA (28/12): as patas do laranja viravam palito com gancho ao levantar. Copia as quatro do preto.
#   python3 scripts/gato-andar-do-preto.py PRETO-p.blend LARANJA-p.blend SAIDA.blend     (grava a ação `passo2`)
# Do preto lê, quadro a quadro, onde ficam as juntas de cada perna em relação ao quadril/ombro (dividido pelo comprimento da perna).
# No laranja refaz as pernas do `passo` com esse desenho; o corpo e o resto ficam como eram. A altura é acertada para o pé mais baixo pisar onde pisava no clipe velho (nunca abaixo do chão).
import bpy, sys
from mathutils import Matrix, Vector as V
pre, lar, saida = sys.argv[1:4]
# cadeia: quatro ossos que dobram + o osso da pata logo depois (o pé aponta para ele)
CAD = {'T': ('HindLeg', ('Hip', 'Knee1', 'Knee2', 'Ankle', 'Ball')), 'F': ('FrontLeg', ('Hip', 'Knee', 'Ankle', 'Ball', 'Toe'))}
def cadeia(B, l, t, preto):
    g, ns = CAD[t]; ns = list(ns)
    if preto and t == 'T': ns[4] = 'Toe'
    return [next(b for b in B if b.name.endswith(l + '_' + g + '_' + n) or (l + '_' + g + '_' + n + 'SHJnt') in b.name) for n in ns]
RECUO = float(sys.argv[4]) if len(sys.argv) > 4 else 0.7   # quanto da passada para trás se mantém (a malha da coxa do laranja estica demais quando a perna vai toda para trás)
CH = [(l, t) for t in 'TF' for l in 'lr']
# 1. preto
bpy.ops.wm.open_mainfile(filepath=pre); cena = bpy.context.scene; a = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); M = a.matrix_world.copy(); B = a.pose.bones
src = bpy.data.actions['passo']; a.animation_data.action = src; a.animation_data.action_slot = src.slots[0]; N = int(src.frame_range[1] - src.frame_range[0]) + 1
ALT = {k: [] for k in CH}; C = {k: cadeia(B, k[0], k[1], True) for k in CH}; Lb = {k: sum(((M @ C[k][i + 1].head) - (M @ C[k][i].head)).length for i in range(3)) for k in CH}; D = {k: [] for k in CH}
for f in range(N):
    cena.frame_set(int(src.frame_range[0]) + f); bpy.context.view_layer.update()
    for k in CH: P = [M @ b.head for b in C[k]]; D[k].append([list((p - P[0]) / Lb[k]) for p in P[1:]]); ALT[k].append([p.z for p in P])   # joelho, calcanhar, pé, dedo; e alturas absolutas
hx = {k: (M @ C[k][0].head).x for k in CH}
CHAO_B = min(z for k in CH if k[1] == 'T' for fr in ALT[k] for z in fr[3:]); HB = {k: sum(fr[0] for fr in ALT[k]) / len(ALT[k]) - CHAO_B for k in CH}   # chão do preto = ponto mais baixo (pé/dedo) das patas de trás
# 2. laranja
bpy.ops.wm.open_mainfile(filepath=lar); cena = bpy.context.scene; a = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); M = a.matrix_world.copy(); Mi = M.inverted(); B = a.pose.bones
src = bpy.data.actions['passo']; a.animation_data.action = src; a.animation_data.action_slot = src.slots[0]
onde = lambda b: M @ b.head
def poe(b, T): b.matrix = Mi @ T @ M @ b.matrix; bpy.context.view_layer.update()
def mira(b, filho, alvo): p = onde(b); poe(b, Matrix.Translation(p) @ (onde(filho) - p).rotation_difference(alvo - p).to_matrix().to_4x4() @ Matrix.Translation(-p))
cena.frame_set(0); bpy.context.view_layer.update()
H = {k: cadeia(B, k[0], k[1], False) for k in CH}; Lo = {k: sum((onde(H[k][i + 1]) - onde(H[k][i])).length for i in range(3)) for k in CH}
lado = {k: (k[0] if (onde(H[k][0]).x > 0) == (hx[k] > 0) else ('r' if k[0] == 'l' else 'l'), k[1]) for k in CH}   # perna do preto que corresponde a esta
O = {k: [] for k in CH}
for f in range(25): cena.frame_set(f); bpy.context.view_layer.update(); [O[k].append(onde(H[k][3]).copy()) for k in CH]
def amostra(k, t):
    d = D[lado[k]]; n = len(d); x = (t % 1.0) * n; i = int(x) % n; j = (i + 1) % n; w = x - int(x)
    return [[u * (1 - w) + v * w for u, v in zip(p, q)] for p, q in zip(d[i], d[j])]
# a fase do preto que casa com a do laranja: o pé mais para trás (frente = -y) no mesmo quadro
off = {}
for k in CH:
    fo = max(range(25), key=lambda i: O[k][i].y) / 25; fb = max(range(len(D[lado[k]])), key=lambda i: D[lado[k]][i][2][1]) / len(D[lado[k]]); off[k] = fb - fo
# altura: o preto tem a perna mais longa em relação ao quadril; em vez de levantar o pé todo (o que erguia também o pé que vai para trás),
# comprime a parte vertical das juntas para o pé mais baixo do clipe novo pisar onde pisava o do velho: o pé de trás continua descendo em diagonal, como no preto
AL = {}   # altura, quadro a quadro, de cada junta acima do chão, vinda do preto: o pé de trás desce até o chão em diagonal e sobe só quando levanta (sem fita de malha nem pé suspenso)
for k in CH:
    zs = []
    for f in range(25): cena.frame_set(f); bpy.context.view_layer.update(); zs.append(onde(H[k][0]).z)
    CHAO_O = min(p.z for p in O[k]); HO = sum(zs) / len(zs) - CHAO_O; kb = lado[k]; n = len(ALT[kb])
    def alt(fr, i, kb=kb, n=n, HO=HO, CHAO_O=CHAO_O, HB=HB):
        x = (fr % 1.0) * n; i0 = int(x) % n; i1 = (i0 + 1) % n; w = x - int(x); z = ALT[kb][i0][i + 1] * (1 - w) + ALT[kb][i1][i + 1] * w; return CHAO_O + (z - CHAO_B) / HB[kb] * HO
    AL[k] = alt
ac = bpy.data.actions.new('passo2'); ac.use_fake_user = True
for f in range(25):
    a.animation_data.action = src; a.animation_data.action_slot = src.slots[0]; cena.frame_set(f); bpy.context.view_layer.update()
    for k in CH:
        h = onde(H[k][0]); P = amostra(k, f / 25 + off[k]); s = Lo[k]; 
        lat = [onde(H[k][i + 1]).x - h.x for i in range(4)]   # o LADO (x) fica como era no laranja: o do preto, de corpo mais largo, jogava as patas para o mesmo lado
        j1, j2, j3, dedo = [V((h.x + lat[i], h.y + (P[i][1] * RECUO if P[i][1] > 0 else P[i][1]) * s, AL[k](f / 25 + off[k], i))) for i in range(4)]
        mira(H[k][0], H[k][1], j1); mira(H[k][1], H[k][2], j2); mira(H[k][2], H[k][3], j3)
        mira(H[k][3], H[k][4], j3 + (dedo - j3).normalized() * (onde(H[k][4]) - onde(H[k][3])).length)
    a.animation_data.action = ac
    for b in B: b.rotation_mode = 'QUATERNION'; [b.keyframe_insert(c_, frame=f) for c_ in ('rotation_quaternion', 'location', 'scale')]
print('FEITO', {k: round(v, 2) for k, v in off.items()}, lado)
a.animation_data.action = bpy.data.actions['parado']; a.animation_data.action_slot = bpy.data.actions['parado'].slots[0]
bpy.ops.wm.save_as_mainfile(filepath=saida)

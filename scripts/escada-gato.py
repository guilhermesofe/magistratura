# CLIPES DE ESCADA DO GATO (28/12): `sobe` e `desce`, feitos a partir do `passo` (mesmos quadros do passo, mesmo ritmo das patas).
#   python3 scripts/escada-gato.py ENTRADA-p.blend SAIDA.blend [fotos-prefixo]     (o .blend que poses.py gravou)
# Em cada quadro do passo: guarda onde cada PATA pisa, muda o CORPO e refaz as pernas (duas juntas por perna) para as patas ficarem onde estavam. Assim os joelhos dobram de verdade.
#   sobe : garupa afunda e as patas de trás dobram (empurram), peito sobe, pescoço estica para cima.
#   desce: peito afunda, garupa segura no alto, patas da frente esticam para baixo, cabeça baixa.
import bpy, sys, math
from mathutils import Matrix, Vector as V
arq, saida, *fotos = sys.argv[1:]; bpy.ops.wm.open_mainfile(filepath=arq); cena = bpy.context.scene
a = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); M = a.matrix_world.copy(); Mi = M.inverted(); B = a.pose.bones
acha = lambda *p: next((b for b in B if all(k in b.name for k in p)), None); onde = lambda b: M @ b.head
src = bpy.data.actions['passo']; N = int(round(src.frame_range[1])) + 1; a.animation_data.action = src; a.animation_data.action_slot = src.slots[0]
RAIZ = acha('ROOTSH'); esp = []; b = acha('Neck_Top')
while b != RAIZ: esp.insert(0, b); b = b.parent
costas, pescoco = [b for b in esp if 'Neck' not in b.name], [b for b in esp if 'Neck' in b.name]
J = {}
for l in 'lr': J[l + 'F'] = [acha(l + '_FrontLeg', k) for k in ('Hip', 'Knee', 'Ankle', 'Ball')]; J[l + 'T'] = [acha(l + '_HindLeg', k) for k in ('Hip', 'Knee1', 'Knee2', 'Ankle')]
def poe(b, T): b.matrix = Mi @ T @ M @ b.matrix; bpy.context.view_layer.update()
def gira(b, ang, eixo, em=None): p = em or onde(b); poe(b, Matrix.Translation(p) @ Matrix.Rotation(ang, 4, V(eixo)) @ Matrix.Translation(-p))
def mira(b, filho, alvo): p = onde(b); poe(b, Matrix.Translation(p) @ (onde(filho) - p).rotation_difference(alvo - p).to_matrix().to_4x4() @ Matrix.Translation(-p))
src_f = lambda f: (cena.frame_set(f), bpy.context.view_layer.update())
src_f(0); O0 = {k: [onde(b) for b in j] for k, j in J.items()}
def perna(k, pe, cano, polo): # a mesma conta do poses.py: duas juntas, pé onde estava
    j = J[k]; o = O0[k]; l1, l2, l3 = (o[1] - o[0]).length, (o[2] - o[1]).length, (o[3] - o[2]).length; p0 = onde(j[0]); b3 = V(pe); b2 = b3 + V(cano).normalized() * l3; d = b2 - p0; D = max(abs(l1 - l2) * 1.03, min(d.length, (l1 + l2) * 0.997)); e = d.normalized()
    if abs(D - d.length) > 1e-6: b2 = p0 + e * D; b3 = b2 - V(cano).normalized() * l3
    c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D); s = math.sqrt(max(0, 1 - c * c)); w = V(polo); w = (w - e * w.dot(e)).normalized(); mira(j[0], j[1], p0 + (e * c + w * s) * l1); mira(j[1], j[2], b2); mira(j[2], j[3], b3)
X = (1, 0, 0)
# (quanto afunda a garupa, quanto afunda o peito, ângulo da coluna em graus [+ = focinho para baixo], ângulo do pescoço)
MODOS = {'sobe': dict(garupa=-0.20, peito=0.02, coluna=-10, pescoco=-14), 'desce': dict(garupa=0.0, peito=-0.20, coluna=18, pescoco=22)}
U = O0['lT'][0].z
for nome, m in MODOS.items():
    ac = bpy.data.actions.new(nome); ac.use_fake_user = True
    for f in range(N):
        a.animation_data.action = src; a.animation_data.action_slot = src.slots[0]; src_f(f)
        alvo = {}
        for k, j in J.items(): h, k1, k2, p = [onde(b) for b in j]; meio = h + (k2 - h) * 0.5; alvo[k] = (p, k2 - p, (k1 - meio))
        gira(RAIZ, 0, X); poe(RAIZ, Matrix.Translation(V((0, 0, m['garupa'] * U))))   # garupa
        for b in costas: gira(b, math.radians(m['coluna']) / len(costas), X)
        for b in pescoco: gira(b, math.radians(m['pescoco']) / len(pescoco), X)
        for k in J: perna(k, *alvo[k])
        a.animation_data.action = ac
        for b in B: b.rotation_mode = 'QUATERNION'; [b.keyframe_insert(c_, frame=f) for c_ in ('rotation_quaternion', 'location', 'scale')]
        a.animation_data.action = src; a.animation_data.action_slot = src.slots[0]
    print('FEITO', nome)
a.animation_data.action = bpy.data.actions['parado']; a.animation_data.action_slot = bpy.data.actions['parado'].slots[0]; cena.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=saida)

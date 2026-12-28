# POSES FEITAS À MÃO no filhote novo (esfinge e cochilo de lado), girando os ossos a partir da pose deitada do próprio arquivo. Os clipes do arquivo NÃO mudam: entram duas ações novas (A_novo_esfinge, A_novo_delado).
#   python3 scripts/filhote-poses-a-mao.py ENTRADA.blend SAIDA.blend [imagem.png]
import bpy, sys, numpy as np
from mathutils import Matrix, Vector as V
arq, saida, *img = sys.argv[1:]
bpy.ops.wm.open_mainfile(filepath=arq); cena = bpy.context.scene
a = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); m = bpy.data.objects['Object_7']; a.animation_data_create(); M = a.matrix_world.copy(); Mi = M.inverted(); B = a.pose.bones
for b in B: b.rotation_mode = 'QUATERNION'
def clipe(n, f):
    for b in B: b.location = (0, 0, 0); b.rotation_quaternion = (1, 0, 0, 0); b.scale = (1, 1, 1) # ossos que o clipe não anima não podem guardar o que eu mexi antes
    ac = bpy.data.actions[n]; a.animation_data.action = ac
    if len(ac.slots): a.animation_data.action_slot = ac.slots[0]
    cena.frame_set(f); bpy.context.view_layer.update()
def pele():
    dg = bpy.context.evaluated_depsgraph_get(); e = m.evaluated_get(dg); me = e.to_mesh(); P = np.array([tuple(m.matrix_world @ v.co) for v in me.vertices]); e.to_mesh_clear(); return P
def foto(): return {b.name: (b.location.copy(), b.rotation_quaternion.copy(), b.scale.copy()) for b in B}
def poe(b, T): b.matrix = Mi @ T @ M @ b.matrix; bpy.context.view_layer.update()
def gira(nome, ang, eixo, em=None): b = B[nome]; p = em or (M @ b.head); poe(b, Matrix.Translation(p) @ Matrix.Rotation(ang, 4, V(eixo)) @ Matrix.Translation(-p))
def mira(nome, filho, alvo): b = B[nome]; p = M @ b.head; poe(b, Matrix.Translation(p) @ ((M @ B[filho].head) - p).rotation_difference(V(alvo) - p).to_matrix().to_4x4() @ Matrix.Translation(-p))
def onde(n): return M @ B[n].head
CH = -0.023 # chão do filhote em pé (o mesmo de todos os trechos)
def assenta(): P = pele(); poe(B['RL_BoneRoot_00'], Matrix.Translation(V((0, 0, CH - P[:, 2].min()))))
N = lambda l, k: 'Bip01_' + l + '_' + k
def pernas_da_frente(frente, abre, cotovelo_z=0.02):
    for l, k in (('R', '023'), ('L', '029')):
        s = onde(N(l, 'UpperArm_' + k)); y = onde('Bip01_Spine1_020').y + (-abre if l == 'R' else abre)
        cot = V((s.x + 0.035, y, cotovelo_z + 0.012)); mira(N(l, 'UpperArm_' + k), N(l, 'Forearm_%03d' % (int(k) + 1)), cot)
        mao = V((cot.x + frente, y, cotovelo_z + 0.012)); mira(N(l, 'Forearm_%03d' % (int(k) + 1)), N(l, 'Hand_%03d' % (int(k) + 2)), mao)
        mira(N(l, 'Hand_%03d' % (int(k) + 2)), N(l, 'Finger0_%03d' % (int(k) + 3)), V((mao.x + 0.05, y, cotovelo_z + 0.01)))
res = {}
# ---- esfinge: peito erguido sobre as patas esticadas à frente, cabeça alta e reta
clipe('A_PuppyALL_IdleLayDown', 200)
gira('Bip01_Spine1_020', -0.22, (0, 1, 0)); gira('Bip01_Neck_021', -0.12, (0, 1, 0)); gira('Bip01_Neck1_034', -0.05, (0, 1, 0)); gira('Bip01_Head_035', -0.12, (0, 1, 0))
pernas_da_frente(0.11, 0.065); assenta(); res['esfinge'] = foto(); P_esf = pele()
# ---- cochilo: de lado, o corpo rola e a cabeça descansa no chão
clipe('A_PuppyALL_IdleLayDown', 200)
eixo = V((onde('Bip01_Pelvis_03').x, onde('Bip01_Spine1_020').y, 0.06))
gira('RL_BoneRoot_00', 1.45, (1, 0, 0), eixo)
# de lado, as patas descansam na horizontal, no flanco: as da frente esticadas à frente, as de trás dobradas
for l, k in (('R', '023'), ('L', '029')):
    s = onde(N(l, 'UpperArm_' + k)); c = V((s.x + 0.06, s.y, s.z)); mira(N(l, 'UpperArm_' + k), N(l, 'Forearm_%03d' % (int(k) + 1)), c)
    h = V((c.x + 0.07, c.y, c.z)); mira(N(l, 'Forearm_%03d' % (int(k) + 1)), N(l, 'Hand_%03d' % (int(k) + 2)), h); mira(N(l, 'Hand_%03d' % (int(k) + 2)), N(l, 'Finger0_%03d' % (int(k) + 3)), V((h.x + 0.045, h.y, h.z)))
osso = lambda l, p: next(b.name for b in B if b.name.startswith(f'Bip01_{l}_{p}_') and 'scaleCompensation' not in b.name)
for l in 'RL':
    s = onde(osso(l, 'Thigh')); c = V((s.x + 0.075, s.y, s.z)); mira(osso(l, 'Thigh'), osso(l, 'Calf'), c)
    h = V((c.x - 0.035, c.y, c.z)); mira(osso(l, 'Calf'), osso(l, 'HorseLink'), h); mira(osso(l, 'HorseLink'), osso(l, 'Foot'), V((h.x + 0.06, h.y, h.z)))
assenta(); res['delado'] = foto(); P_del = pele()
def grava(nome, chaves):
    ac = bpy.data.actions.get('A_novo_' + nome)
    if ac: bpy.data.actions.remove(ac)
    ac = bpy.data.actions.new('A_novo_' + nome); ac.use_fake_user = True; a.animation_data.action = ac
    if len(ac.slots): a.animation_data.action_slot = ac.slots[0]
    else: ac.slots.new('OBJECT', 'novo'); a.animation_data.action_slot = ac.slots[0]
    for i, S in enumerate(chaves):
        for b in B:
            l, r, s = S[b.name]; b.location = l; b.rotation_quaternion = r; b.scale = s
            b.keyframe_insert('location', frame=i + 1); b.keyframe_insert('rotation_quaternion', frame=i + 1); b.keyframe_insert('scale', frame=i + 1)
def quadro(n, f): clipe(n, f); return foto()
W = ('A_PuppyALL_Walk', 40); D = 'A_PuppyALL_IdleLayDown'
grava('esfinge', [quadro(*W), quadro(D, 60), quadro(D, 90), res['esfinge']])
grava('delado', [quadro(*W), quadro(D, 90), quadro(D, 200), res['delado']])
if img:
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (1800, 800), 'white'); d = ImageDraw.Draw(im); s = 330
    for i, (nm, P) in enumerate((('esfinge', P_esf), ('delado', P_del))):
        print('CAIXA', nm, P.min(0).round(2), P.max(0).round(2))
        for j, (u, v, t) in enumerate(((0, 2, 'lado (x,z)'), (1, 2, 'frente (y,z)'), (0, 1, 'cima (x,y)'))):
            ox = 40 + j * 600; oy = 60 + i * 400; d.rectangle((ox, oy, ox + 560, oy + 360), outline=(180, 180, 180)); cx = ox + 280; cy = oy + 300 if v == 2 else oy + 180
            for p in P[::2]: d.point((cx + p[u] * s, cy - p[v] * s), fill=(0, 0, 0))
            d.line((cx - 280, cy + 0.023 * s, cx + 280, cy + 0.023 * s), fill=(0, 160, 0)) if v == 2 else None
            d.text((ox + 4, oy + 4), f'{nm} {t}', fill=(255, 0, 0))
    im.save(img[0])
for b in B: b.location = (0, 0, 0); b.rotation_quaternion = (1, 0, 0, 0); b.scale = (1, 1, 1) # o arquivo sai com os ossos em repouso: só as ações mexem neles
clipe(*W)
bpy.ops.wm.save_as_mainfile(filepath=saida)

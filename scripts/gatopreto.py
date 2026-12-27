# GATO PRETO ("Cat walk.glb", só veio andando): deixa os ossos com os nomes que poses.py entende e monta o "parado" (cada perna no quadro em que está reta embaixo do corpo).
#   python3 scripts/gatopreto.py "Cat walk.glb" SAIDA.blend     depois: poses.py SAIDA.blend, e bichos.py com pousa=parado:0:1:1 anda=passo:0:19:1 e as poses
import bpy, sys
from mathutils import Matrix
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1]); s = bpy.context.scene; a = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); M = a.matrix_world.copy()
N = {'cat_bip-Pelvis': 'Wolf_ROOTSHJnt', 'cat_bip-Spine': 'Spine_00', 'cat_bip-Spine1': 'Spine_01', 'cat_bip-Spine2': 'Spine_02', 'cat_bip-Spine3': 'Spine_Top', 'cat_bip-Neck': 'Neck_01', 'cat_bip-Neck1': 'Neck_02', 'cat_bip-Head': 'Neck_Top', 'cat_bip-Tail': 'Tail_01', 'cat_bip-Tail1': 'Tail_02', 'cat_bip-Tail2': 'Tail_03', 'cat_bip-Tail3': 'Tail_04', 'cat_bip-Ponytail1': 'Ear_l', 'cat_bip-Ponytail2': 'Ear_r', 'fst-Xtra01': 'Head_x'}
for L, l in (('L', 'l'), ('R', 'r')):
    for x, y in (('Clavicle', 'Clavicle'), ('UpperArm', 'FrontLeg_Hip'), ('Forearm', 'FrontLeg_Knee'), ('Hand', 'FrontLeg_Ankle'), ('Finger1', 'FrontLeg_Ball'), ('Finger11', 'FrontLeg_Toe'), ('Finger0', 'FrontLeg_Dedo'), ('Finger01', 'FrontLeg_Dedo2'), ('Thigh', 'HindLeg_Hip'), ('Calf', 'HindLeg_Knee1'), ('Foot', 'HindLeg_Knee2'), ('Toe0', 'HindLeg_Ankle'), ('Toe01', 'HindLeg_Toe')): N[f'cat_bip-{L}-{x}'] = f'{l}_{y}'
for b in a.data.bones:
    if b.name.startswith('tongue'): N[b.name] = 'Head_' + b.name
    elif b.name.startswith('Bone0'): N[b.name] = 'Head_' + b.name
Q = 19; quadros = []
for f in range(Q): s.frame_set(f); bpy.context.view_layer.update(); quadros.append({N.get(b.name, b.name): b.matrix.copy() for b in a.pose.bones})
a.animation_data_clear()
for o in bpy.data.objects:
    if o.type == 'MESH' and o.animation_data: o.animation_data_clear()
for x, y in N.items():
    if x in a.data.bones: a.data.bones[x].name = y
bpy.context.view_layer.objects.active = a; bpy.ops.object.mode_set(mode='EDIT'); e = a.data.edit_bones
for l in 'lr': # o ombro prende nas costas (mexer o pescoço não puxa a pata) e os dedos andam juntos
    for f, p in ((f'{l}_Clavicle', 'Spine_Top'), (f'{l}_FrontLeg_Dedo', f'{l}_FrontLeg_Ball')): e[f].use_connect = False; e[f].parent = e[p]
bpy.ops.object.mode_set(mode='OBJECT'); B = a.pose.bones; ordem = []; fila = [b for b in B if not b.parent]
while fila: b = fila.pop(0); ordem.append(b); fila += b.children
def poe(m):
    for b in ordem: b.rotation_mode = 'QUATERNION'; b.matrix = m[b.name]; bpy.context.view_layer.update()
def grava(nome, ms):
    ac = bpy.data.actions.new(nome); ac.use_fake_user = True; a.animation_data_create().action = ac
    for f, m in ms:
        poe(m) if m else None
        for b in B: [b.keyframe_insert(c, frame=f) for c in ('location', 'rotation_quaternion', 'scale')]
basis = []
for m in quadros: poe(m); basis.append({b.name: b.matrix_basis.decompose() for b in B})
def z(f, n): return (M @ quadros[f][n]).translation
def meio(l, x): # apoiada e embaixo do quadril
    pe, q = (f'{l}_FrontLeg_Ball', f'{l}_FrontLeg_Hip') if x == 'F' else (f'{l}_HindLeg_Ankle', f'{l}_HindLeg_Hip'); zs = [z(f, pe).z for f in range(Q)]; U = z(0, q).z
    return min(range(Q), key=lambda f: abs(z(f, pe).y - z(f, q).y - (0.25 * U if x == 'T' else 0.1 * U)) + 4 * (zs[f] - min(zs)))
F = {(l, x): meio(l, x) for l in 'lr' for x in 'FT'}; print('quadros', F)
for b in B:
    k = next((f for (l, x), f in F.items() if b.name.startswith(l + ('_FrontLeg' if x == 'F' else '_HindLeg')) or (x == 'F' and b.name == l + '_Clavicle')), None); ds = [basis[k][b.name]] if k is not None else [q[b.name] for q in basis]
    p, q, e_ = ds[0]; q = q.copy(); p = p.copy()
    for i, d in enumerate(ds[1:], 2): p = p.lerp(d[0], 1 / i); q = q.slerp(d[1] if q.dot(d[1]) >= 0 else -d[1], 1 / i)
    b.location, b.rotation_quaternion, b.scale = p, q, e_
bpy.context.view_layer.update(); parado = {b.name: b.matrix.copy() for b in B}
grava('passo', list(enumerate(quadros))); grava('parado', [(0, parado), (1, parado), (2, parado)]); s.frame_set(0); bpy.ops.wm.save_as_mainfile(filepath=sys.argv[2])

# PREPARA um cachorro de esqueleto "FrontUpperLeg.L / IKFrontLeg.L / FF.L" para scripts/passo.py: pendura as patas (que eram alvos soltos) nas pernas e usa os nomes que ele conhece.
#   python3 scripts/ossos.py ARQUIVO.glb SAIDA.blend
import bpy, sys
arq, sai = sys.argv[1:3]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=arq); cena = bpy.context.scene
a = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); velha = a.animation_data.action; fim = int(velha.frame_range[1]); PASSO = 3
quadros = []
for f in range(1, fim + 1, PASSO): cena.frame_set(f); quadros.append((f, {b.name: b.matrix.copy() for b in a.pose.bones}))
NOMES = {'Body': 'ROOT', 'Torso': 'Spine_02', 'Torso3': 'Spine_Top', 'Neck1': 'Neck_01', 'Neck3': 'Neck_Top', 'Tail2': 'Tail_01_02', 'Tail3': 'Tail_01_03', 'Tail4': 'Tail_01_04'}
PAIS = {}
for L, l in (('L', 'l'), ('R', 'r')):
    NOMES |= {f'FrontShoulder.{L}': f'{l}_Clavicle', f'FrontUpperLeg.{L}': f'{l}_FrontLeg_Hip', f'FrontLowerLeg.{L}': f'{l}_FrontLeg_Knee', f'IKFrontLeg.{L}': f'{l}_FrontLeg_Ankle', f'FF.{L}': f'{l}_FrontLeg_Ball',
              f'BackUpperLeg.{L}': f'{l}_HindLeg_Hip', f'BackLowerLeg.{L}': f'{l}_HindLeg_Knee1', f'IKBackLeg.{L}': f'{l}_HindLeg_Knee2', f'FFB.{L}': f'{l}_HindLeg_Ankle'}
    PAIS |= {f'IKFrontLeg.{L}': f'FrontLowerLeg.{L}', f'IKBackLeg.{L}': f'BackLowerLeg.{L}'}
bpy.context.view_layer.objects.active = a; bpy.ops.object.mode_set(mode='EDIT')
for f, p in PAIS.items(): e = a.data.edit_bones[f]; e.use_connect = False; e.parent = a.data.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT')
for t in list(a.animation_data.nla_tracks): a.animation_data.nla_tracks.remove(t)
velha.name = 'velha'; a.animation_data.action = bpy.data.actions.new('parado')
def ordem(b): return len(b.parent_recursive)
for f, M in quadros:
    for b in sorted(a.pose.bones, key=ordem):
        b.rotation_mode = 'QUATERNION'; r, m = b.bone.matrix_local, M[b.name]
        if b.parent: b.matrix_basis = (b.parent.bone.matrix_local.inverted() @ r).inverted() @ M[b.parent.name].inverted() @ m
        else: b.matrix_basis = r.inverted() @ m
        for c in ('rotation_quaternion', 'location', 'scale'): b.keyframe_insert(c, frame=f)
for v, n in NOMES.items(): a.data.bones[v].name = n # os grupos de peso acompanham
for o in [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)]: # as unhas vão com a pata (algumas vinham presas a outro osso)
    alto = max((o.matrix_world @ v.co).z for v in o.data.vertices)
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        if p.z > alto * 0.045: continue
        dono = o.vertex_groups[('l_' if p.x > 0 else 'r_') + ('HindLeg_Ankle' if p.y > 0 else 'FrontLeg_Ball')]
        for q in [q.group for q in v.groups]: o.vertex_groups[q].remove([v.index])
        dono.add([v.index], 1, 'REPLACE')
bpy.data.actions.remove(velha); bpy.ops.wm.save_as_mainfile(filepath=sai); print('ok', sai, fim)

# ACRESCENTA poses a um .blend (os clipes do arquivo NÃO mudam): cada pose nova é uma ação de poucos quadros, montada com quadros escolhidos de clipes que já existem.
#   python3 scripts/poses-novas.py ENTRADA.blend SAIDA.blend nome=clipe:q,clipe:q,... [nome=...]    (clipes com o prefixo A_)
import bpy, sys
arq, saida, *pe = sys.argv[1:]
bpy.ops.wm.open_mainfile(filepath=arq); cena = bpy.context.scene
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); arm.animation_data_create()
def poe(n, f):
    ac = bpy.data.actions[n]; arm.animation_data.action = ac
    if len(ac.slots): arm.animation_data.action_slot = ac.slots[0]
    cena.frame_set(f); bpy.context.view_layer.update()
    return {b.name: (b.location.copy(), b.rotation_quaternion.copy(), b.scale.copy()) for b in arm.pose.bones}
for p in pe:
    nome, ch = p.split('=', 1); K = [poe(c.split(':')[0], int(c.split(':')[1])) for c in ch.split(',')]
    ac = bpy.data.actions.new('A_novo_' + nome); ac.use_fake_user = True; arm.animation_data.action = ac
    if len(ac.slots): arm.animation_data.action_slot = ac.slots[0]
    else: ac.slots.new('OBJECT', 'novo'); arm.animation_data.action_slot = ac.slots[0]
    for b in arm.pose.bones: b.rotation_mode = 'QUATERNION'
    for i, S in enumerate(K):
        for b in arm.pose.bones:
            l, r, s = S[b.name]; b.location = l; b.rotation_quaternion = r; b.scale = s
            b.keyframe_insert('location', frame=i + 1); b.keyframe_insert('rotation_quaternion', frame=i + 1); b.keyframe_insert('scale', frame=i + 1)
    print('POSE', nome, len(K))
bpy.ops.wm.save_as_mainfile(filepath=saida)

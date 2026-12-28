# Filhote novo (puppy_-_stylized_3d_model.glb): prepara o .blend e ACRESCENTA os clipes novo_senta e novo_leao (os clipes do arquivo não mudam).
#   python3 scripts/filhote-novo.py puppy.glb pupN.blend
#   python3 scripts/bichos.py pupN.blend filhote PASTA +x foto=1024 so=Object_7 pousa=A_PuppyALL_Walk:40:41:1 anda=A_PuppyALL_Walk:0:55:2 corre=A_PuppyALL_Walk:0:55:2 galopa=A_PuppyALL_Run:0:24:1 senta=A_novo_senta:1:10:1 leao=A_novo_leao:1:10:1
#   node scripts/bichos.mjs PASTA/filhote 9000
import bpy,sys,numpy as np
src,dst=sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
for a in bpy.data.actions: a.name='A_'+a.name
cena=bpy.context.scene; arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; arm.animation_data_create()
def poe(n,f):
    ac=bpy.data.actions[n]; arm.animation_data.action=ac
    if len(ac.slots): arm.animation_data.action_slot=ac.slots[0]
    cena.frame_set(f); bpy.context.view_layer.update()
    return {b.name:(b.location.copy(),b.rotation_quaternion.copy(),b.scale.copy()) for b in arm.pose.bones}
def une(nome,de,ate,n):
    # ACRESCENTA um clipe: dos ossos de 'de' (clipe,quadro) aos de 'ate'; os clipes do arquivo não mudam
    A=poe(*de); B=poe(*ate); ac=bpy.data.actions.new(nome); ac.use_fake_user=True; arm.animation_data.action=ac
    if len(ac.slots): arm.animation_data.action_slot=ac.slots[0]
    else: ac.slots.new('OBJECT','novo'); arm.animation_data.action_slot=ac.slots[0]
    for b in arm.pose.bones: b.rotation_mode='QUATERNION'
    for q,(src_) in ((1,A),(n,B)):
        for b in arm.pose.bones:
            l,r,s=src_[b.name]; b.location=l; b.rotation_quaternion=r; b.scale=s
            b.keyframe_insert('location',frame=q); b.keyframe_insert('rotation_quaternion',frame=q); b.keyframe_insert('scale',frame=q)
une('A_novo_senta',('A_PuppyALL_Walk',0),('A_PuppyALL_IdleEnergetic',0),9)
une('A_novo_leao',('A_PuppyALL_Walk',0),('A_PuppyALL_IdleLayDown',200),9)
bpy.ops.wm.save_as_mainfile(filepath=dst)
# onde ficam o pescoço e o rabo de pé (para o nuca e o rabo do app)
m=bpy.data.objects['Object_7']; poe('A_PuppyALL_Walk',0); dg=bpy.context.evaluated_depsgraph_get(); e=m.evaluated_get(dg); me=e.to_mesh(); P=np.array([tuple(m.matrix_world@v.co) for v in me.vertices]); e.to_mesh_clear()
mx=(P[:,0].min()+P[:,0].max())/2; ch=P[:,2].min(); comp=np.ptp(P[:,0]); M=arm.matrix_world
for n in ('Bip01_Neck1_034','Bip01_Head_035','Bip01_HeadNub_041','BN_Tail_01_04','BN_Mouth_01_038'):
    v=M@arm.pose.bones[n].head; print('NORM',n,round((v.x-mx)/comp,3),round((v.z-ch)/comp,3))
print('NORM comp',round(comp,3))

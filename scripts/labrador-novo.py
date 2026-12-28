# Prepara o labrador novo (labrador-dog-no-description-serioulsy.zip, 'labrador dog from cotw game') para o bichos.py: renomeia os clipes com o prefixo A_ (o bichos.py acha o clipe por pedaço do nome: 'walk_fwd_01' pegava 'lay_to_walk_fwd_01'), sem mexer nos clipes.
#   python3 scripts/labrador-novo.py labrador_dog_from_cotw_game_.glb labC.blend
#   python3 scripts/bichos.py labC.blend labrador2 PASTA -y foto=2048 so=Object_122 pousa=A_idle_to_idle_lay_01:0:1:1 anda=A_walk_fwd_01:0:28:1 corre=A_trot_fwd_01:0:16:1 galopa=A_canter_fwd_01:0:52:2 senta=A_idle_to_idle_sit_01:0:57:8 leao=A_idle_to_idle_lay_01:0:111:15
#   node scripts/bichos.mjs PASTA/labrador2 9000
import bpy,sys,math
src,dst=sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
raiz=[o for o in bpy.data.objects if o.parent is None]
e=bpy.data.objects.new('giro',None); bpy.context.scene.collection.objects.link(e)
for o in raiz: o.parent=e
e.rotation_euler=(math.radians(0),0,0); e.scale=(100,100,100)
for a in bpy.data.actions: a.name='A_'+a.name.split('|')[-1].replace('labrador_','')
bpy.ops.wm.save_as_mainfile(filepath=dst)

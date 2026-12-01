# Vista de frente, sem perspectiva, do teto escaneado em volta de um furo (1 px = 1 mm), com o furo transparente.
import bpy, sys, math
from mathutils import Vector
Y0,Y1,Z0,Z1,XC = map(float, sys.argv[-5:])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath="vis/novo-d.glb")
for o in list(bpy.data.objects):
    if o.type=="MESH" and o.name!="portal_teto_apollon": bpy.data.objects.remove(o,do_unlink=True)
sc=bpy.context.scene; sc.render.engine="CYCLES"; sc.cycles.samples=8; sc.cycles.device="CPU"
sc.render.film_transparent=True; sc.view_settings.view_transform="Standard"
sc.render.resolution_x=int((Y1-Y0)*1000); sc.render.resolution_y=int((Z1-Z0)*1000)
cam=bpy.data.objects.new("cam",bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera=cam
cam.data.type="ORTHO"; cam.data.ortho_scale=max(Y1-Y0,Z1-Z0); cam.data.clip_end=10
s=1 if XC<-3.7 else -1
cam.location=Vector((XC+s*1.2,(Y0+Y1)/2,(Z0+Z1)/2)); cam.rotation_euler=Vector((-s,0,0)).to_track_quat('-Z','Y').to_euler()
sc.render.filepath="vis/orto.png"; bpy.ops.render.render(write_still=True); print("ok")

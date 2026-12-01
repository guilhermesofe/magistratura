import bpy, math
from mathutils import Vector, Matrix
V="vis/"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=V+"novo-d.glb")
dg=bpy.context.evaluated_depsgraph_get(); sc=bpy.context.scene
antes=set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=V+"refletor-base.glb"); base=[o for o in bpy.data.objects if o not in antes and o.type=="MESH"][0]
# o importador glTF converte Y-up -> Z-up: refaz a matriz para a orientação do arquivo de origem
base.matrix_world=Matrix.Identity(4); bpy.context.view_layer.update()
antes=set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=V+"liberdade-ant.glb"); lib=[o for o in bpy.data.objects if o not in antes and o.type=="MESH"]
for o in lib: o.location.x+=-0.162
def livre(x,y):
    # nada entre 2.885 e 2.95 no pé do refletor (5 cm x 4 cm) e cornija embaixo
    for dx in (-0.006,0,0.006):
        for dy in (-0.027,0,0.027):
            ok,loc,n,_,ob,_=sc.ray_cast(dg,Vector((x+dx,y+dy,2.96)),Vector((0,0,-1)))
            if not ok or not ob.name.startswith("portal_cornija") or abs(loc.z-2.879)>0.012: return False
    return True
novos=[]
for lado,xs,hx in [("o",[-5.03,-5.035,-5.04,-5.045,-5.05,-5.025,-5.055],Vector((0,-1,0))),("l",[-2.37,-2.375,-2.38,-2.365,-2.36,-2.385,-2.39,-2.355],Vector((0,1,0)))]:
    up=Vector((0,0,1)); R=Matrix((hx,up,hx.cross(up))).transposed().to_4x4()
    for i in range(12):
        y0=-11.0+i*1.46; achou=None
        for dy in [k*0.05*sg for k in range(0,11) for sg in (1,-1)]:
            for x in xs:
                if livre(x,y0+dy): achou=(x,y0+dy); break
            if achou: break
        if not achou: print("sem lugar",lado,round(y0,2)); continue
        x,y=achou
        o=base.copy(); o.name=f"refletor_cornija_{lado}_{i:02d}"; sc.collection.objects.link(o)
        o.matrix_world=Matrix.Translation(Vector((x,y,0)))@R; bpy.context.view_layer.update()
        pts=[o.matrix_world@Vector(c) for c in o.bound_box]
        o.location.z+=2.879-min(p.z for p in pts)+0.001
        novos.append(o); print("ok",lado,round(x,3),round(y,2))
bpy.data.objects.remove(base,do_unlink=True)
bpy.ops.object.select_all(action="DESELECT")
for o in novos+lib: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=V+"acrescimos.glb",use_selection=True,export_format="GLB")
print("refletores",len(novos))

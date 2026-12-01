# A cornija 3D do Pavilhão II sobe até encostar embaixo da fileira de contas do teto (z ≈ 3,035; ela terminava em 2,879).
# A faixa rasgada entre as duas (sobra da cornija original do escaneamento) é apagada, e o alto das paredes sobe junto.
# Decisão do usuário (01/12): "essa parte todinha é onde a cornija entra". Rodar no .blend do PC antes do bake:
#   blender -b <galeria>.blend -P ferramentas/galeria/cornija_sobe/cornija_sobe.py   (ZC=3.035 por padrão)
# Na nuvem foi testado sobre o .glb de 01/12 (vis/novo-d.glb), exportando só as peças mexidas.
import bpy, bmesh, os
from mathutils import Vector
ZC=float(os.environ.get("ZC","3.035")); DZ=ZC-2.879
if not bpy.data.filepath:
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath="vis/novo-d.glb")
t=bpy.data.objects["portal_teto_apollon"]; mw=t.matrix_world; mi=mw.inverted()
bm=bmesh.new(); bm.from_mesh(t.data)
apaga=[]
for f in bm.faces:
    c=mw@f.calc_center_median()
    perto=c.x<-4.55 or c.x>-2.92                     # faixa junto das paredes (não o miolo da abóbada)
    if perto and c.z<ZC-0.003: apaga.append(f)
bmesh.ops.delete(bm,geom=apaga,context="FACES"); bm.to_mesh(t.data); bm.free()
print("faces apagadas",len(apaga))
cor=[o for o in bpy.data.objects if o.name.startswith("portal_cornija") and o.type=="MESH"]
for o in cor: o.location.z+=DZ
# paredes do Pavilhão II sobem junto: vértices do alto (acima de 2,5 m) sobem DZ, para não abrir vão sob a cornija
par=[]
for o in bpy.data.objects:
    if o.type!="MESH" or o in cor or o is t or o.name.startswith(("glass","porta","passagem")): continue
    m=o.matrix_world; ps=[m@Vector(c) for c in o.bound_box]
    dentro=min(p.y for p in ps)>-12.4 and max(p.y for p in ps)<6.5 and min(p.x for p in ps)>-5.7 and max(p.x for p in ps)<-1.8
    if dentro and 2.5<max(p.z for p in ps)<2.95 and min(p.z for p in ps)<2.0:
        mi=m.inverted(); o.data=o.data.copy()
        for v in o.data.vertices:
            w=m@v.co
            if w.z>2.5: w.z+=DZ; v.co=mi@w
        par.append(o)
print("paredes que subiram:",len(par),[o.name for o in par][:12])
keep=[t]+cor+par
for o in list(bpy.data.objects):
    if o.type=="MESH" and o not in keep: o.select_set(False)
bpy.ops.object.select_all(action="DESELECT")
for o in keep: o.select_set(True)
if bpy.data.filepath:
    saida=bpy.data.filepath[:-6]+"-cornija.blend"; bpy.ops.wm.save_as_mainfile(filepath=saida); print("salvo",saida)
else:
    bpy.ops.export_scene.gltf(filepath="vis/cornija-sobe.glb",use_selection=True,export_format="GLB")
print("cornija subiu",round(DZ,3),"m; objetos",len(cor))

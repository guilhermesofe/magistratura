# A cornija 3D do Pavilhão II sobe até encostar embaixo da fileira de contas do teto (z ≈ 3,035; ela terminava em 2,879).
# A faixa rasgada entre as duas (sobra da cornija original do escaneamento) é apagada, e o alto das paredes sobe junto.
# Decisão do usuário (01/12): "essa parte todinha é onde a cornija entra". Rodar no .blend do PC antes do bake:
#   blender -b <galeria>.blend -P ferramentas/galeria/cornija_sobe/cornija_sobe.py   (ZC=3.09 por padrão)
# Na nuvem foi testado sobre o .glb de 01/12 (vis/novo-d.glb), exportando só as peças mexidas.
import bpy, bmesh, os
from mathutils import Vector
ZC=float(os.environ.get("ZC","3.09"))   # topo das contas do escaneamento: a fileira de cima da cornija (ovais) toma o lugar delas
DZ=ZC-2.879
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
CONTAS_EXTRA = os.environ.get('CONTAS_EXTRA') == '1'   # desligado: a fileira de cima da cornija já são as contas (usuário, 01/12)
# fileira de CONTAS (como no Louvre, logo acima da cornija, nas quatro paredes): meias-esferas douradas de 2,2 cm a cada
# 2,6 cm sobre um filete de 4,5 cm, na frente do plano do escaneamento (cobre também a colagem dos furos). Uma fonte só.
import math
bm=bmesh.new(); R_=0.011; PASSO=0.026; Z0C=ZC; HF=0.045; FR=0.047     # FR: distância da frente ao plano do teto escaneado
def esfera(cx,cy,cz,nx,ny):
    seg,an=10,5
    vv=[]
    for i in range(an+1):
        th=(math.pi/2)*i/an                                          # 0 = ponta, pi/2 = base
        for j in range(seg):
            ph=2*math.pi*j/seg
            r=R_*math.sin(th); d=R_*math.cos(th)
            u=(-ny,nx)                                               # direção ao longo da parede
            vv.append(bm.verts.new((cx+nx*d+u[0]*r*math.cos(ph),cy+ny*d+u[1]*r*math.cos(ph),cz+r*math.sin(ph))))
    for i in range(an):
        for j in range(seg):
            a=vv[i*seg+j]; b=vv[i*seg+(j+1)%seg]; c=vv[(i+1)*seg+(j+1)%seg]; d_=vv[(i+1)*seg+j]
            try: bm.faces.new((a,b,c,d_))
            except ValueError: pass
def filete(x0,y0,x1,y1,nx,ny,frente):
    vs=[bm.verts.new((x+nx*f,y+ny*f,z)) for (x,y) in ((x0,y0),(x1,y1)) for f in (0,frente) for z in (Z0C,Z0C+HF)]
    for q in ((0,1,3,2),(4,6,7,5),(1,5,7,3),(0,2,6,4),(2,3,7,6),(0,4,5,1)):
        try: bm.faces.new([vs[i] for i in q])
        except ValueError: pass
PAR={"o":(-5.153,1,0),"l":(-2.32,-1,0)}; YN,YS=6.25,-12.156; XO,XL=-5.153,-2.32
lados=[(XO,YS,XO,YN,1,0),(XL,YS,XL,YN,-1,0),(XO,YN,XL,YN,0,-1),(XO,YS,XL,YS,0,1)]
for (x0,y0,x1,y1,nx,ny) in lados:
    L=math.hypot(x1-x0,y1-y0); n=int(L/PASSO)
    filete(x0,y0,x1,y1,nx,ny,FR)
    for k in range(n):
        f=(k+0.5)/n; esfera(x0+(x1-x0)*f+nx*FR,y0+(y1-y0)*f+ny*FR,Z0C+HF/2,nx,ny)
mc=bpy.data.meshes.new("portal_cornija_contas"); bm.to_mesh(mc); bm.free()
if not CONTAS_EXTRA: mc.clear_geometry()
oc=bpy.data.objects.new("portal_cornija_contas",mc); bpy.context.scene.collection.objects.link(oc)
mat=next((m for m in bpy.data.materials if m.name.startswith("Ouro_fosco_bolo")),None)
if mat is None:
    mat=bpy.data.materials.new("Ouro_fosco_bolo_contas"); mat.use_nodes=True
    mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value=(0.57,0.32,0.12,1)
mc.materials.append(mat)
for p_ in mc.polygons: p_.use_smooth=True
print("contas:",len(mc.polygons)//50,"aprox. |",len(mc.polygons),"faces")
keep=[t]+cor+par+([oc] if CONTAS_EXTRA else [])
for o in list(bpy.data.objects):
    if o.type=="MESH" and o not in keep: o.select_set(False)
bpy.ops.object.select_all(action="DESELECT")
for o in keep: o.select_set(True)
if bpy.data.filepath:
    saida=bpy.data.filepath[:-6]+"-cornija.blend"; bpy.ops.wm.save_as_mainfile(filepath=saida); print("salvo",saida)
else:
    bpy.ops.export_scene.gltf(filepath="vis/cornija-sobe.glb",use_selection=True,export_format="GLB")
print("cornija subiu",round(DZ,3),"m; objetos",len(cor))

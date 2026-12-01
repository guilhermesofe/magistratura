# Refletor branco ~5 cm com SUPORTE EM U de verdade (como os Philips e os de 200 W das fotos do usuário):
# base chata furada deitada (z = 0) ao longo do lado comprido, dois braços subindo pelos lados curtos, um parafuso de cada
# lado no meio do lado curto = eixo da báscula (eixo Y). O corpo com a tela de LED vem do modelo original
# (public/modelos/iluminacao/refletor-led/refletor-led-original.blend); a tela fica 35° acima do horizonte, virada para +X.
# Saída: refletor_suporte (fixo) + refletor_corpo (origem no eixo da báscula).
import bpy, bmesh, math, os
from mathutils import Vector, Matrix
SRC=os.environ.get("REFLETOR_ORIGINAL","floodlight-zip/source/Sketchfab_2022_11_09_21_43_10.blend")
SAIDA=os.environ.get("SAIDA","vis/refletor-base.glb")
ELEV=math.radians(35); COMPR=float(os.environ.get("COMPR","0.05"))   # comprimento do corpo (eixo da báscula), em metros
COR=os.environ.get("COR","branco")           # branco ou preto
RGB={"branco":(0.92,0.92,0.9,1),"preto":(0.025,0.025,0.028,1)}[COR]
bpy.ops.wm.open_mainfile(filepath=SRC)
dg=bpy.context.evaluated_depsgraph_get()
corpo=[o for o in bpy.data.objects if o.type=="MESH" and o.name not in ("Plane.001","Cylinder")]
for o in [o for o in bpy.data.objects if o.name in ("Plane.001","Cylinder")]:
    for ch in o.children:
        mw=ch.matrix_world.copy(); ch.parent=None; ch.matrix_world=mw
for o in corpo:
    mw=o.matrix_world.copy(); o.parent=None; o.matrix_world=mw
for o in [o for o in bpy.data.objects if o.type!="MESH" or o.name in ("Plane.001","Cylinder")]: bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.object.select_all(action="DESELECT")
for o in corpo: o.select_set(True)
bpy.context.view_layer.objects.active=corpo[0]
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); bpy.ops.object.join()
c=bpy.context.object; c.name="refletor_corpo"; me=c.data
# eixos do corpo: normal da tela (vidro), lado comprido e espessura
# frente da tela = normal dos chips de LED (o vidro é uma caixa fina, as normais dele se anulam)
g=Vector(); cl=Vector(); al=0; cv=Vector(); av=0
for p in me.polygons:
    nm=c.material_slots[p.material_index].material.name
    if nm=="phosphorus.002": g+=p.normal*p.area; cl+=p.center*p.area; al+=p.area
    if nm=="tempered_glass": cv+=p.center*p.area; av+=p.area
g.normalize(); cl/=al; cv/=av
vs=[v.co.copy() for v in me.vertices]; cen=sum(vs,Vector())/len(vs)
if (cv-cen).dot(g)<0: g=-g                      # a frente é o lado do vidro (as aletas ficam atrás)
# lados do retângulo da tela: o giro que dá o MENOR retângulo envolvente (a maior distância seria a diagonal, e os
# braços pegariam nas quinas). L = lado comprido, alinhado com o eixo da báscula.
u0=g.orthogonal().normalized(); w0=g.cross(u0); best=None
for k in range(0,1800):
    a_=math.radians(k*0.05); d1=u0*math.cos(a_)+w0*math.sin(a_); d2=g.cross(d1)
    e1=max((v-cen).dot(d1) for v in vs)-min((v-cen).dot(d1) for v in vs)
    e2=max((v-cen).dot(d2) for v in vs)-min((v-cen).dot(d2) for v in vs)
    if best is None or e1*e2<best[0]: best=(e1*e2,d1 if e1>=e2 else d2)
L=best[1]; Hd=g.cross(L)
if os.environ.get('EIXO','curto')=='curto': L,Hd=Hd,-L      # padrão (escolha do usuário): braços nos lados compridos                       # L = comprido (vira Y), Hd = altura da tela, g = frente (normal)
# no sistema do refletor: Y = L; a tela (g) a 35° acima de +X. Corpo girado: g→(cos,0,sin), Hd→(-sin,0,cos)
gT=Vector((math.cos(ELEV),0,math.sin(ELEV))); hT=Vector((-math.sin(ELEV),0,math.cos(ELEV)))
Msrc=Matrix((g,L,Hd)).transposed(); Mdst=Matrix((gT,Vector((0,1,0)),hT)).transposed()
R=Mdst@Msrc.inverted()
for v in me.vertices: v.co=R@(v.co-cen)
k=COMPR/max(max(v.co[i] for v in me.vertices)-min(v.co[i] for v in me.vertices) for i in range(3))
for v in me.vertices: v.co*=k
# cor branca e lente com brilho fraco
for s in c.material_slots:
    b=s.material.node_tree.nodes.get("Principled BSDF")
    if s.material.name in ("body","material_base","nuts","led_base"):
        b.inputs["Base Color"].default_value=RGB; b.inputs["Metallic"].default_value=0; b.inputs["Roughness"].default_value=0.45
    if s.material.name in ("tempered_glass","phosphorus.002"):
        b.inputs["Emission Color"].default_value=(1.0,0.86,0.62,1); b.inputs["Emission Strength"].default_value=0.6
me.update()
# medidas do corpo sem giro (para o U não encostar em nenhuma inclinação)
r_corpo=max(math.hypot(v.co.x,v.co.z) for v in me.vertices)
y0=min(v.co.y for v in me.vertices); y1=max(v.co.y for v in me.vertices)
ALT=r_corpo+0.004*COMPR/0.05                               # eixo acima da base: o corpo gira sem bater na base
E=COMPR/0.05; ESP=0.0012*E; LARG=0.006*E; FOLGA=0.0015*E
# suporte em U (malha nova)
bm=bmesh.new()
def caixa(x0,x1,ya,yb,z0,z1):
    vv=[bm.verts.new((x,y,z)) for x in (x0,x1) for y in (ya,yb) for z in (z0,z1)]
    for f in [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]: bm.faces.new([vv[i] for i in f])
ya,yb=y0-FOLGA-ESP,y1+FOLGA+ESP
caixa(-LARG*0.8,LARG*0.8,ya,yb,0,ESP)                                   # base deitada
caixa(-LARG/2,LARG/2,ya,ya+ESP,0,ALT+LARG/2)                              # braço esquerdo
caixa(-LARG/2,LARG/2,yb-ESP,yb,0,ALT+LARG/2)                              # braço direito
# parafusos (eixo da báscula) do lado de fora dos braços
for y,sg in ((ya,-1),(yb,1)):
    r=bmesh.ops.create_cone(bm,cap_ends=True,segments=6,radius1=0.0016*E,radius2=0.0016*E,depth=0.002*E,
        matrix=Matrix.Translation((0,y+sg*0.001*E,ALT))@Matrix.Rotation(math.pi/2,4,"X"))
# furos da base: dois anéis escuros (desenho)
msu=bpy.data.meshes.new("refletor_suporte"); bm.to_mesh(msu); bm.free()
su=bpy.data.objects.new("refletor_suporte",msu); bpy.context.scene.collection.objects.link(su)
mb=bpy.data.materials.new("suporte_"+COR); mb.use_nodes=True; bb=mb.node_tree.nodes["Principled BSDF"]
bb.inputs["Base Color"].default_value=RGB; bb.inputs["Roughness"].default_value=0.45; msu.materials.append(mb)
# corpo com origem no eixo
c.location=(0,0,ALT)
bpy.ops.object.select_all(action="DESELECT"); su.select_set(True); c.select_set(True)
bpy.ops.export_scene.gltf(filepath=SAIDA,use_selection=True,export_format="GLB")
print("corpo",round(y1-y0,3),"m | eixo a",round(ALT,4),"m da base | raio do corpo",round(r_corpo,4))

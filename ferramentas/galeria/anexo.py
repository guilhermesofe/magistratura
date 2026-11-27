import os as _os
R = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), "..", "..")).replace("\\", "/")   # pasta magistratura
D = R + "/acervo/galerias/constitucional/trabalho/"   # arquivos de trabalho (REGRAS.md: onde ficam os arquivos)
import bpy, math, bmesh
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=D+"galeria-v4.blend")
s=bpy.context.scene; col=bpy.data.collections["main"]
with bpy.data.libraries.load(R + "/public/modelos/galerias-referencia/concrete_D_final.blend") as (a,b):
    b.objects=[n for n in a.objects]
ms=[o for o in b.objects if o and o.type=="MESH"]
grp=bpy.data.objects.new("concreteD",None); col.objects.link(grp)
for o in ms:
    col.objects.link(o); o.name="anexoD_"+o.name
    if o.parent is None: o.parent=grp
grp.rotation_euler=(0,0,math.radians(90))  ; bpy.context.view_layer.update()  # o lado baixo (piso no nível) fica de frente para o corredor
def caixa_b():
    pts=[o.matrix_world@Vector(c) for o in ms if o.name=="anexoD_walls" for c in o.bound_box]
    return Vector([min(p[i] for p in pts) for i in range(3)]), Vector([max(p[i] for p in pts) for i in range(3)])
mn,mx=caixa_b(); X0=11.8+9.0
grp.location=(X0-mn.x, -(mn.y+mx.y)/2, -mn.z-0.30); bpy.context.view_layer.update()  # piso do anexo no nível do salão
for o in ms:
    w=o.matrix_world.copy(); o.parent=None; o.matrix_world=w
bpy.data.objects.remove(grp); bpy.context.view_layer.update()
for o in [o for o in ms if o.name in ("anexoD_ceiling_lights","anexoD_rails")]: ms.remove(o); bpy.data.objects.remove(o)
# aplica modificadores e transforma para coordenadas de mundo
for o in ms:
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active=o
    try: bpy.ops.object.convert(target="MESH")
    except Exception: pass
    o.data=o.data.copy(); o.data.transform(o.matrix_world); o.matrix_world.identity()
mn,mx=caixa_b(); print("anexo", [round(v,2) for v in mn],[round(v,2) for v in mx])
mw=bpy.data.materials["concrete_procedural.walls"]; mf=bpy.data.materials["concrete_floor.001"]
def caixa(n,loc,esc,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.name=n; o.scale=esc
    bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    if o.name not in col.objects: col.objects.link(o)
    return o
cx=(11.8+X0)/2; L=X0-11.8+0.3
caixa("corr_piso",(cx-0.4,0,-0.05),(L+0.8,3.4,0.1),mf)
caixa("corr_par_n",(cx,1.85,1.6),(L,0.3,3.2),mw)
caixa("corr_par_s",(cx,-1.85,1.6),(L,0.3,3.2),mw)
caixa("corr_teto_a",(cx,1.2,3.25),(L,1.3,0.2),mw)
caixa("corr_teto_b",(cx,-1.2,3.25),(L,1.3,0.2),mw)
# vidro sobre o rasgo zenital
v=caixa("corr_vidro",(cx,0,3.3),(L,1.12,0.02),mw)
gm=bpy.data.materials.new("vidro_rasgo"); gm.use_nodes=True; n=gm.node_tree.nodes["Principled BSDF"]
n.inputs["Transmission Weight"].default_value=1; n.inputs["Roughness"].default_value=0.02; v.data.materials[0]=gm
# porta 3,0 x 2,8 m nos dois extremos: corta a parede do salão (boolean) e apaga as faces do anexo dentro da porta
bpy.ops.mesh.primitive_cube_add(size=1,location=(11.8,0,1.43)); c1=bpy.context.object; c1.scale=(1.6,3.0,2.78)   # começa 4 cm acima do piso: o chão não é cortado
for o in list(s.objects):
    if o.type!="MESH" or o is c1 or o.name.startswith(("corr_","anexoD_","floor","terraco")): continue
    pts=[o.matrix_world@Vector(c) for c in o.bound_box]
    if not (min(p.x for p in pts)<12.6 and max(p.x for p in pts)>11.0 and min(p.y for p in pts)<1.5 and max(p.y for p in pts)>-1.5 and min(p.z for p in pts)<2.8): continue
    # sem boolean (estragava a pele externa do prédio): corta com planos e apaga só as faces dentro da porta
    bmw=bmesh.new(); bmw.from_mesh(o.data); mw_=o.matrix_world; mi_=mw_.inverted()
    for co,no in [((11.0,0,0),(1,0,0)),((12.6,0,0),(1,0,0)),((0,-1.5,0),(0,1,0)),((0,1.5,0),(0,1,0)),((0,0,2.8),(0,0,1))]:
        bmesh.ops.bisect_plane(bmw,geom=list(bmw.verts)+list(bmw.edges)+list(bmw.faces),plane_co=mi_@Vector(co),plane_no=(mi_.to_3x3().transposed().inverted()@Vector(no)).normalized())
    fora=[f for f in bmw.faces if (lambda c: 11.0<c.x<12.6 and -1.5<c.y<1.5 and 0.03<c.z<2.795)(mw_@f.calc_center_median())]
    bmesh.ops.delete(bmw,geom=fora,context="FACES"); bmw.to_mesh(o.data); bmw.free(); print("porta salão em", o.name, len(fora))
bpy.data.objects.remove(c1)
# batentes da porta do salão (fecham o miolo da parede cortada)
# a malha do anexo não é fechada: recorta a porta com planos (bisect) e apaga as faces de dentro
for o in ms:
    if o.name not in ("anexoD_walls","anexoD_walls.tiles"): continue
    bm=bmesh.new(); bm.from_mesh(o.data)
    for co,no in [((0,1.5,0),(0,1,0)),((0,-1.5,0),(0,1,0)),((0,0,2.8),(0,0,1)),((X0+0.7,0,0),(1,0,0))]:
        g=list(bm.verts)+list(bm.edges)+list(bm.faces); bmesh.ops.bisect_plane(bm,geom=g,plane_co=co,plane_no=no)
    fora=[f for f in bm.faces if (lambda c: c.x<X0+0.7 and -1.5<c.y<1.5 and c.z<2.8)(f.calc_center_median())]
    bmesh.ops.delete(bm,geom=fora,context="FACES"); bm.to_mesh(o.data); bm.free(); print("porta anexo", o.name, len(fora))
# luz: tiras quentes no corredor e luz suave dentro do anexo
for i in range(4):
    bpy.ops.object.light_add(type="AREA",location=(11.8+1.2+i*2.2,0,3.05)); l=bpy.context.object; l.name=f"corr_luz{i}"
    l.data.shape="RECTANGLE"; l.data.size=1.6; l.data.size_y=0.4; l.data.energy=90; l.data.color=(1,0.9,0.78)
cxa,cya=(mn.x+mx.x)/2,(mn.y+mx.y)/2
for i,(dx,dy) in enumerate([(-0.25,-0.25),(0.25,-0.25),(-0.25,0.25),(0.25,0.25)]):
    bpy.ops.object.light_add(type="AREA",location=(cxa+dx*(mx.x-mn.x),cya+dy*(mx.y-mn.y),3.4)); l=bpy.context.object; l.name=f"anexo_luz{i}"
    l.data.size=3.0; l.data.energy=260; l.data.color=(1,0.95,0.88)
bpy.ops.wm.save_as_mainfile(filepath=D+"galeria-v4.blend")
print("anexo ok")

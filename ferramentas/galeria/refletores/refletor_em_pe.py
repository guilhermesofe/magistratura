# Refletor LED branco de 5 cm, em pé como um refletor de chão: base do U deitada (Z = 0), braços para cima (+Z),
# tela de LED girada na dobradiça para ficar ELEV graus acima do horizonte, virada para +X (a sala). Dobradiça ao longo de Y.
import bpy, math, os
from mathutils import Vector, Matrix
ELEV=math.radians(float(os.environ.get("ELEV_TELA","35")))
bpy.ops.wm.open_mainfile(filepath="floodlight-zip/source/Sketchfab_2022_11_09_21_43_10.blend")
dg=bpy.context.evaluated_depsgraph_get()
partes=[o for o in bpy.data.objects if o.type=="MESH"]
cil=bpy.data.objects["Cylinder"]; X=(cil.matrix_world.to_3x3()@Vector((0,0,1))).normalized(); piv=cil.matrix_world.translation.copy()
def vidro():
    g=Vector(); dg=bpy.context.evaluated_depsgraph_get()
    for o in partes:
        me=o.evaluated_get(dg).to_mesh(); mw=o.matrix_world
        for p in me.polygons:
            if o.material_slots and o.material_slots[p.material_index].material.name=="tempered_glass": g+=(mw.to_3x3()@p.normal)*p.area
    return g.normalized()
# base do U: vértices do suporte mais longe da dobradiça
sup=bpy.data.objects["Plane.001"]; vs=[sup.matrix_world@v.co for v in sup.data.vertices]
dist=lambda v:((v-piv)-X*(v-piv).dot(X)).length; dm=max(dist(v) for v in vs)
base=sum((v for v in vs if dist(v)>0.9*dm),Vector())/len([v for v in vs if dist(v)>0.9*dm])
a=(piv-base); a-=X*a.dot(X); a.normalize()                 # braço: da base para a dobradiça
c=X.cross(a)                                              # horizontal perpendicular à dobradiça
# gira o corpo na dobradiça até a tela ficar ELEV acima do horizonte (para +c ou −c, o que pedir menos giro)
corpo=bpy.data.objects["Plane"]; M0=corpo.matrix_world.copy(); g0=vidro(); melhor=None
for sgn in (1,-1):
    alvo=a*math.sin(ELEV)+c*sgn*math.cos(ELEV)
    for k in range(-360,361):
        th=math.radians(k*0.5); g=Matrix.Rotation(th,3,X)@g0
        e=(g-alvo).length
        if melhor is None or e<melhor[0]: melhor=(e,th,sgn)
e,th,sgn=melhor
corpo.matrix_world=Matrix.Translation(piv)@Matrix.Rotation(th,4,X)@Matrix.Translation(-piv)@M0
bpy.context.view_layer.update(); g=vidro()
print("giro",round(math.degrees(th),1),"erro",round(e,3),"tela",tuple(round(v,3) for v in g))
# corpo branco e lente com brilho fraco
for s_ in {s.material for o in partes for s in o.material_slots if s.material}:
    b=s_.node_tree.nodes.get("Principled BSDF")
    if s_.name in ("body","material_base","nuts","led_base"):
        b.inputs["Base Color"].default_value=(0.92,0.92,0.9,1); b.inputs["Metallic"].default_value=0.0; b.inputs["Roughness"].default_value=0.45
    if s_.name in ("tempered_glass","phosphorus.002"):
        b.inputs["Emission Color"].default_value=(1.0,0.86,0.62,1); b.inputs["Emission Strength"].default_value=0.6
# duas peças: suporte em U (fixo) e corpo com a tela (bascula na dobradiça). Origem do corpo = dobradiça.
cx=c*sgn; hy=a.cross(cx); M=Matrix((cx,hy,a))
def junta(objs,nome):
    for o in objs:
        mw=o.matrix_world.copy(); o.parent=None; o.matrix_world=mw
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    if len(objs)>1: bpy.ops.object.join()
    ob=bpy.context.object; ob.name=nome
    for v in ob.data.vertices: v.co=M@(v.co-base)
    return ob
sup_=junta([bpy.data.objects["Plane.001"]],"refletor_suporte")
corpo_=junta([o for o in partes if o is not sup_],"refletor_corpo")
k=0.05/max(max(sup_.dimensions),max(corpo_.dimensions)) if False else None
# escala: conjunto com 5 cm na maior medida
todos=[v.co for v in sup_.data.vertices]+[v.co for v in corpo_.data.vertices]
lo=Vector([min(p[i] for p in todos) for i in range(3)]); hi=Vector([max(p[i] for p in todos) for i in range(3)])
k=0.05/max(hi-lo); off=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))
pv=M@(piv-base)                                   # dobradiça no novo sistema
for ob in (sup_,corpo_):
    for v in ob.data.vertices: v.co=(v.co-off)*k
pv=(pv-off)*k
for v in corpo_.data.vertices: v.co-=pv           # origem do corpo na dobradiça
corpo_.location=pv
bpy.ops.object.select_all(action="DESELECT"); sup_.select_set(True); corpo_.select_set(True)
bpy.ops.export_scene.gltf(filepath="vis/refletor-base.glb",use_selection=True,export_format="GLB")
print("dobradiça em", tuple(round(v,4) for v in pv), "| tela a", round(math.degrees(ELEV)), "graus (para +X)")

# Refletor LED branco de 5 cm, em pé como um refletor de chão: base do U deitada (Z = 0), braços para cima (+Z),
# tela de LED girada EM BÁSCULA na dobradiça (só gira em volta do parafuso; base e braços fixos) para ficar ELEV graus acima do horizonte, virada para +X (a sala). Dobradiça ao longo de Y.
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
# junta
for o in partes:
    mw=o.matrix_world.copy(); o.parent=None; o.matrix_world=mw
bpy.ops.object.select_all(action="DESELECT")
for o in partes: o.select_set(True)
bpy.context.view_layer.objects.active=partes[0]
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.object.join(); ref=bpy.context.object; ref.name="refletor_cornija"
# orientação final: braço a → +Z, horizontal da tela (sgn·c) → +X, dobradiça → ±Y (mão direita)
cx=c*sgn; hy=a.cross(cx)                                   # Y = Z × X
M=Matrix((cx,hy,a))                                         # linhas = novos eixos X,Y,Z → muda de base
me=ref.data
for v in me.vertices: v.co=M@(v.co-base)
k=0.05/max(ref.dimensions); me.transform(Matrix.Scale(k,4))
zmin=min(v.co.z for v in me.vertices); xm=sum(v.co.x for v in me.vertices)/len(me.vertices); ym=sum(v.co.y for v in me.vertices)/len(me.vertices)
me.transform(Matrix.Translation(Vector((-xm,-ym,-zmin))))
me.update()
bpy.ops.object.select_all(action="DESELECT"); ref.select_set(True)
bpy.ops.export_scene.gltf(filepath="vis/refletor-base.glb",use_selection=True,export_format="GLB")
print("dims finais", tuple(round(v,3) for v in ref.dimensions))

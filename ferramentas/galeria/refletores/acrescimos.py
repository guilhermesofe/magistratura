# Monta os acréscimos do Pavilhão II: Liberdade de volta (parede oeste da sala alargada) + refletores pequenos na cornija.
import bpy, bmesh, math, json
from mathutils import Vector, Matrix
V="vis/"
# --- 1) refletor: junta as peças num objeto, mede vidro e eixo da dobradiça
bpy.ops.wm.open_mainfile(filepath="floodlight-zip/source/Sketchfab_2022_11_09_21_43_10.blend")
dg=bpy.context.evaluated_depsgraph_get()
partes=[o for o in bpy.data.objects if o.type=="MESH"]
g=Vector(); 
for o in partes:
    me=o.evaluated_get(dg).to_mesh(); mw=o.matrix_world
    for p in me.polygons:
        if o.material_slots and o.material_slots[p.material_index].material.name=="tempered_glass": g+=(mw.to_3x3()@p.normal)*p.area
g.normalize()
cil=bpy.data.objects["Cylinder"]; h=(cil.matrix_world.to_3x3()@Vector((0,0,1))).normalized()
h=(h-g*h.dot(g)).normalize() or h
print("vidro",g,"eixo",h)
# aplica transformações e junta
for o in partes:
    mw=o.matrix_world.copy(); o.parent=None; o.matrix_world=mw
bpy.ops.object.select_all(action="DESELECT")
for o in partes: o.select_set(True)
bpy.context.view_layer.objects.active=partes[0]
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.object.join(); ref=bpy.context.object; ref.name="refletor_cornija"
# corpo branco (pedido do usuário)
for s_ in ref.material_slots:
    m=s_.material
    if m.name in ("body","material_base","nuts","led_base"):
        b=m.node_tree.nodes.get("Principled BSDF"); b.inputs["Base Color"].default_value=(0.92,0.92,0.9,1); b.inputs["Metallic"].default_value=0.0; b.inputs["Roughness"].default_value=0.45
# lente acesa, fraca (não pode ofuscar)
for s in ref.material_slots:
    m=s.material
    if m.name in ("tempered_glass","phosphorus.002"):
        b=m.node_tree.nodes.get("Principled BSDF")
        b.inputs["Emission Color"].default_value=(1.0,0.86,0.62,1); b.inputs["Emission Strength"].default_value=0.6
        b.inputs["Alpha"].default_value=1.0; m.blend_method="OPAQUE" if hasattr(m,"blend_method") else None
# frame de origem: x=eixo, z=vidro
S=Matrix((h, g.cross(h), g)).transposed()   # colunas
# centro da peça na origem
me=ref.data; c=sum((v.co for v in me.vertices),Vector())/len(me.vertices)
me.transform(Matrix.Translation(-c))
# escala: maior dimensão = 7 cm
dims=ref.dimensions; k=0.05/max(dims); me.transform(Matrix.Scale(k,4))
# mantém a orientação original (placa do suporte com normal +Y, dobradiça em X)
bpy.ops.object.select_all(action="DESELECT"); ref.select_set(True)
bpy.ops.export_scene.gltf(filepath=V+"refletor-base.glb",use_selection=True,export_format="GLB")
print("dims finais", tuple(round(v,3) for v in ref.dimensions))

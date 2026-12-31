#!/usr/bin/env python3
# Prepara o relevo da escola de Neumagen: põe de pé (frente para +z), 2,6 m de largura, malha e textura leves.
# uso: python3 -I scripts/relevo-da-escola.py schule.glb SAIDA.glb
import bpy, sys, math, mathutils, json, struct
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=sys.argv[1])
ms = [o for o in bpy.context.scene.objects if o.type == "MESH"]
for o in ms:
    mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
    # no arquivo ele está deitado, com as cabeças para -y
    o.data.transform(mathutils.Matrix.Rotation(math.pi, 4, "Z") @ mathutils.Matrix.Rotation(-math.pi / 2, 4, "X") @ o.matrix_world)
    o.matrix_world = mathutils.Matrix()
# A textura original é um mosaico de retalhos minúsculos: ao deixar a malha leve ela pontilhava. Então a textura é
# assada de novo, do modelo inteiro (1 milhão de triângulos) para a cópia leve, com um mapa limpo.
assert len(ms) == 1
alto = ms[0]
leve = alto.copy(); leve.data = alto.data.copy(); bpy.context.scene.collection.objects.link(leve)
bpy.ops.object.select_all(action="DESELECT"); leve.select_set(True); bpy.context.view_layer.objects.active = leve
m = leve.modifiers.new("d", "DECIMATE"); m.ratio = min(1, 170000 / len(leve.data.polygons)); bpy.ops.object.modifier_apply(modifier=m.name)
while leve.data.uv_layers:
    leve.data.uv_layers.remove(leve.data.uv_layers[0])
leve.data.uv_layers.new(name="UVMap")
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.001)
bpy.ops.object.mode_set(mode="OBJECT")
nova = bpy.data.images.new("pedra", 4096, 4096)
mat = bpy.data.materials.new("pedra"); mat.use_nodes = True
bsdf = mat.node_tree.nodes["Principled BSDF"]; bsdf.inputs["Roughness"].default_value = 0.9
no = mat.node_tree.nodes.new("ShaderNodeTexImage"); no.image = nova
mat.node_tree.links.new(no.outputs["Color"], bsdf.inputs["Base Color"])
leve.data.materials.clear(); leve.data.materials.append(mat); mat.node_tree.nodes.active = no
c_ = bpy.context.scene; c_.render.engine = "CYCLES"; c_.cycles.samples = 4
c_.render.bake.use_pass_direct = False; c_.render.bake.use_pass_indirect = False
c_.render.bake.use_selected_to_active = True; c_.render.bake.cage_extrusion = 0.03; c_.render.bake.max_ray_distance = 0.09; c_.render.bake.margin = 8
alto.select_set(True); leve.select_set(True); bpy.context.view_layer.objects.active = leve
bpy.ops.object.bake(type="DIFFUSE")
nova.pack()
bpy.data.objects.remove(alto); ms = [leve]
P = [v.co for o in ms for v in o.data.vertices]
mn = mathutils.Vector([min(p[i] for p in P) for i in range(3)]); mx = mathutils.Vector([max(p[i] for p in P) for i in range(3)])
k = 2.6 / (mx.x - mn.x)
for o in ms:  # centrado, costas em y = 0, frente para -y (no glTF: +z)
    o.data.transform(mathutils.Matrix.Scale(k, 4) @ mathutils.Matrix.Translation((-(mn.x + mx.x) / 2, -mx.y, -(mn.z + mx.z) / 2)))
for n, o in enumerate(ms):
    o.name = "sculpture.escola" if not n else f"sculpture.escola.{n}"
# o que representa o acessório ganha a cor dele: os dois pergaminhos e a mala (usuário, 31/12: "da cor respectiva (não dourado)")
# contornos marcados numa vista de frente de 1400 x 548 pontos (2,912 m de largura)
PINTAR = {"pergaminho": [[(483,137),(511,144),(546,158),(541,180),(529,204),(520,228),(514,247),(505,241),(486,233),(467,229),(470,212),(478,188),(476,176),(481,150)],
                         [(774,139),(794,131),(816,122),(836,119),(840,125),(843,150),(848,174),(842,182),(850,200),(853,219),(834,222),(808,226),(792,222),(784,200),(776,180),(771,150)]],
          "couro": [[(1012,284),(1071,283),(1071,311),(1062,318),(1020,317),(1012,310)]]}


def dentro(x, y, pol):
    r, j = False, len(pol) - 1
    for i in range(len(pol)):
        (xi, yi), (xj, yj) = pol[i], pol[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            r = not r
        j = i
    return r


for o in ms:
    base = o.data.materials[0]
    for nome, pols in PINTAR.items():
        m = base.copy(); m.name = nome; o.data.materials.append(m)
        i_ = len(o.data.materials) - 1
        for f in o.data.polygons:
            c = f.center
            px, py = 700 + c.x * 1400 / 2.912, 274 - c.z * 1400 / 2.912
            if c.y < -0.07 and any(dentro(px, py, q) for q in pols):
                f.material_index = i_
bpy.ops.export_scene.gltf(filepath=sys.argv[2], export_format="GLB", export_image_format="JPEG", export_jpeg_quality=88, export_animations=False)
# as cores: a textura da pedra continua por baixo (o entalhe e as sombras), tingida
d = open(sys.argv[2], "rb").read()
n = struct.unpack("<I", d[12:16])[0]
g = json.loads(d[20:20 + n])
for m in g["materials"]:
    pbr = m["pbrMetallicRoughness"]
    if m["name"].startswith("pergaminho"):    # creme claro
        pbr["baseColorFactor"] = [0.95, 0.98, 1.0, 1]
        m["emissiveTexture"] = dict(pbr["baseColorTexture"]); m["emissiveFactor"] = [0.34, 0.37, 0.38]
    if m["name"].startswith("couro"):         # couro castanho
        pbr["baseColorFactor"] = [0.42, 0.17, 0.06, 1]; pbr["roughnessFactor"] = 0.55
js = json.dumps(g).encode(); js += b" " * (-len(js) % 4)
resto = d[20 + n:]
open(sys.argv[2], "wb").write(struct.pack("<4sII", b"glTF", 2, 20 + len(js) + len(resto)) + struct.pack("<I4s", len(js), b"JSON") + js + resto)
print("OK", [round((mx[i] - mn[i]) * k, 3) for i in range(3)], sum(len(o.data.polygons) for o in ms))

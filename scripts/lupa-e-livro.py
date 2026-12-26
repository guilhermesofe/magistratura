# Símbolo "interpretação": prepara a lupa e o livro que o usuário mandou. Uso: python3 scripts/lupa-e-livro.py lupa.glb livro.glb
# lupa: sai a lente cinza (o app põe vidro que aumenta o texto); aro no centro, raio 1, olhando para +y, cabo para -z.
# livro: a mesma peça e a mesma animação, sem as três imagens (capa miúda e páginas de cabeça para baixo); couro e texto entram no app.
import bpy, sys, json, struct
from mathutils import Matrix, Vector
LUPA, LIVRO = sys.argv[1:3]; SAIDA = "public/galerias/salas/"
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=LUPA)
m = {o.name.split("_")[1]: o for o in bpy.data.objects if o.type == "MESH"}; aro = m["glas"]
P = [v.co for v in aro.data.vertices]; lo, hi = [Vector([f(p[i] for p in P) for i in range(3)]) for f in (min, max)]
volta = Matrix.Scale(2 / (hi.x - lo.x), 4) @ Matrix.Translation(-(lo + hi) / 2) @ aro.matrix_world.inverted()
fica = [m["glas"], m["union"], m["handler"]]
for o in fica: o.data.transform(volta @ o.matrix_world)
for o in fica: o.parent = None; o.matrix_world = Matrix()
for o in list(bpy.data.objects):
    if o not in fica: bpy.data.objects.remove(o)
bpy.ops.object.select_all(action="DESELECT")
for o in fica: o.select_set(True)
bpy.context.view_layer.objects.active = aro; bpy.ops.object.join(); aro.name = "lupa"
mat = aro.data.materials[0]; b = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
for l in list(b.inputs["Emission Color"].links): mat.node_tree.links.remove(l)
b.inputs["Emission Strength"].default_value = 0
bpy.ops.export_scene.gltf(filepath=SAIDA + "lupa.glb", export_image_format="WEBP", export_image_quality=88, export_animations=False)

d = open(LIVRO, "rb").read(); n = struct.unpack("<I", d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]
fora = {i["bufferView"] for i in j.pop("images")}; [j.pop(k, 0) for k in ("textures", "samplers")]
for x in j["materials"]: x["pbrMetallicRoughness"].pop("baseColorTexture", None)
novo, troca, vs = b"", {}, []
for i, v in enumerate(j["bufferViews"]):
    if i in fora: continue
    o = v.get("byteOffset", 0); novo += b"\0" * (-len(novo) % 4); troca[i] = len(vs); vs.append({**v, "byteOffset": len(novo)}); novo += b[o:o + v["byteLength"]]
novo += b"\0" * (-len(novo) % 4); j["bufferViews"] = vs; j["buffers"] = [{"byteLength": len(novo)}]
for a in j["accessors"]: a["bufferView"] = troca[a["bufferView"]]
t = json.dumps(j, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4)
open(SAIDA + "livro.glb", "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(novo)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(novo), 0x004E4942) + novo)

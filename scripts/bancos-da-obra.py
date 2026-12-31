# Os bancos que vão de frente para as obras, leves, a partir dos modelos do usuário (ferramentas/galeria/modelos-guardados/moveis).
# python3 scripts/bancos-da-obra.py  -> public/galerias/salas/bancos/*.glb (pé no chão, meio em 0, comprido em x)
import bpy, math, os, mathutils
DE, PARA = "ferramentas/galeria/modelos-guardados/moveis/", "public/galerias/salas/bancos/"
# nome: (arquivo, comprimento em m, altura em m)
QUAIS = {"granito": ("granite_bench", 1.5, 0.45), "concreto": ("bench_-__street_furniture", 1.6, 0.45),
         "classico": ("classical_bench_1", 1.1, 0.5), "moderno": ("modern_bench_1", 1.5, 0.45),
         "ferro": ("bench (1)", 1.8, None)}  # o do jardim: ferro e madeira, com encosto (sem a lixeira do arquivo); mesma escala nos três eixos
for nome, (arq, comp, alto) in QUAIS.items():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=DE + arq + ".glb")
    ms = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if alto is None: ms = [max(ms, key=lambda o: len(o.data.polygons))]
    bpy.ops.object.select_all(action="DESELECT")
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    bpy.ops.object.make_single_user(object=True, obdata=True)
    if len(ms) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    V = [v.co for v in o.data.vertices]
    d = [max(v[k] for v in V) - min(v[k] for v in V) for k in range(3)]
    if d[1] > d[0]:
        o.data.transform(mathutils.Matrix.Rotation(math.pi / 2, 4, "Z")); d[0], d[1] = d[1], d[0]
    V = [v.co for v in o.data.vertices]
    c = [(max(v[k] for v in V) + min(v[k] for v in V)) / 2 for k in range(3)]
    o.data.transform(mathutils.Matrix.Translation((-c[0], -c[1], d[2] / 2 - c[2])))
    k = comp / d[0]
    o.data.transform(mathutils.Matrix.Diagonal((k, k, k if alto is None else alto / d[2], 1)))
    if alto is None:  # a frente em -y (vira +z no glTF): o encosto, no alto, fica em +y
        topo = [v.co for v in o.data.vertices if v.co.z > 0.75 * d[2] * k]
        if sum(v.y for v in topo) < 0: o.data.transform(mathutils.Matrix.Rotation(math.pi, 4, "Z"))
        h = [v.co.z for v in o.data.vertices if v.co.y < -0.12 * d[1] * k and abs(v.co.x) < 0.3]
        print("ASSENTO", round(max((z for z in h if z < 0.6 * d[2] * k), default=0), 3), "ALTO", round(d[2] * k, 3), "FUNDO", round(d[1] * k, 3))
    tri = sum(len(p.vertices) - 2 for p in o.data.polygons)
    teto = 14000 if alto is None else 6000
    if tri > teto:
        m = o.modifiers.new("d", "DECIMATE"); m.ratio = teto / tri
        bpy.ops.object.modifier_apply(modifier="d")
    for im in bpy.data.images:
        lado = 1024 if alto is None else 512
        if im.size[0] > lado: im.scale(lado, max(1, round(lado * im.size[1] / im.size[0])))
    for x in list(bpy.context.scene.objects):
        if x != o: bpy.data.objects.remove(x)
    bpy.ops.export_scene.gltf(filepath=PARA + nome + ".glb", export_image_format="WEBP", export_image_quality=85, export_apply=True)
    print("PRONTO", nome, [round(v, 2) for v in (comp, d[1] * comp / d[0], alto or d[2] * comp / d[0])], sum(len(p.vertices) - 2 for p in o.data.polygons))

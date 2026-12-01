# Versão leve da cornija do usuário, para a galeria rodar sem travar.
# Para cada peça (módulo de 1 m, remate de ponta, quina): junta as partes, simplifica (~6-8 % das faces), desdobra a UV e assa,
# no Cycles, o relevo da versão pesada num mapa de normais (2K) — de baixo, a 2,9 m, o detalhe aparece pela luz.
# Saída: acervo/galerias/constitucional/trabalho/cornija_leve.blend (objetos CORNIJA_LEVE_mod / _rem / _qui) + mapas PNG.
# uso: blender -b --factory-startup -P cornija_leve.py
import bpy, os
R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")).replace("\\", "/")
D = R + "/acervo/galerias/constitucional/trabalho/"
ARQ = R + "/acervo/galerias/constitucional/fontes/cornija_90/cornija_conjunto_v3.blend"
ALVO = {"mod": 18000, "rem": 6000, "qui": 22000}
bpy.ops.wm.read_factory_settings(use_empty=True)
cols = {"Modulo_repetivel_1m": "mod"}            # quina e remate entram pesados (só 4 de cada na sala)
with bpy.data.libraries.load(ARQ, link=False) as (de, para):
    para.collections = [c for c in de.collections if c in cols]
cena = bpy.context.scene
cena.render.engine = "CYCLES"; cena.cycles.device = "CPU"; cena.cycles.samples = 8
SIMPLES = ("01_", "02_", "04_", "05_", "07_", "09_", "14_", "15_")
def junta_leve(col, tipo):
    objs = [o for o in bpy.data.objects if o.name.endswith("_av") and o.get("_tipo") == tipo]
    pecas = []
    for o in objs:
        p = o.copy(); p.data = o.data.copy(); cena.collection.objects.link(p)
        if not any(o.name.split("_av")[0].endswith(x) or x in o.name for x in SIMPLES):
            dm = p.modifiers.new("dec", "DECIMATE"); dm.ratio = 0.12; dm.use_collapse_triangulate = True
            bpy.ops.object.select_all(action="DESELECT"); p.select_set(True); bpy.context.view_layer.objects.active = p
            bpy.ops.object.modifier_apply(modifier="dec")
        pecas.append(p)
    bpy.ops.object.select_all(action="DESELECT")
    for p in pecas: p.select_set(True)
    bpy.context.view_layer.objects.active = pecas[0]; bpy.ops.object.join()
    b = bpy.context.object; b.name = "CORNIJA_LEVE_" + tipo
    for o in objs: bpy.data.objects.remove(o)
    return b
def junta(objs, nome):
    for o in objs:
        cena.collection.objects.link(o)
        if o.animation_data: o.animation_data_clear()
        for m in o.modifiers:
            if m.type == "ARRAY": m.count = 1
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); partes = []
    for o in objs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world)
        p = bpy.data.objects.new(o.name + "_av", me); cena.collection.objects.link(p); partes.append(p); p["_tipo"] = nome
        p2 = bpy.data.objects.new(o.name + "_av", me.copy()); cena.collection.objects.link(p2); p2["_tipo"] = nome   # cópia por parte, para a versão leve
    for o in objs: bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action="DESELECT")
    for p in partes: p.select_set(True)
    bpy.context.view_layer.objects.active = partes[0]; bpy.ops.object.join()
    alto = bpy.context.object; alto.name = nome + "_ALTO"; del alto["_tipo"]; return alto
for c in para.collections:
    tipo = cols[c.name]; alto = junta(list(c.objects), tipo)
    nf = len(alto.data.polygons)
    # só as partes miúdas são simplificadas; perfis retos, óvulos, consolos, núcleo e gotas ficam inteiros (bordas limpas)
    baixo = junta_leve(c, tipo)
    # UV própria para o mapa de normais
    while baixo.data.uv_layers: baixo.data.uv_layers.remove(baixo.data.uv_layers[0])
    baixo.data.uv_layers.new(name="UVMap")
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.004); bpy.ops.object.mode_set(mode="OBJECT")
    img = bpy.data.images.new(f"cornija_normal_{tipo}", 2048, 2048, float_buffer=False); img.colorspace_settings.name = "Non-Color"
    # materiais próprios desta peça, cada um com o mapa de normais (o nó de imagem ativo recebe o assado)
    for i, m in enumerate(baixo.data.materials):
        mc = m.copy(); mc.name = f"{m.name}_{tipo}"; baixo.data.materials[i] = mc
        nt = mc.node_tree; bs = [n for n in nt.nodes if n.bl_idname == "ShaderNodeBsdfPrincipled"]
        ti = nt.nodes.new("ShaderNodeTexImage"); ti.image = img; ti.interpolation = "Cubic"; nt.nodes.active = ti
        if bs:
            nm = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(ti.outputs[0], nm.inputs["Color"])
            for l in list(bs[0].inputs["Normal"].links): nt.links.remove(l)
            nt.links.new(nm.outputs[0], bs[0].inputs["Normal"]); nm.name = "_normal_cornija"
    # assa: alto → baixo
    bpy.ops.object.select_all(action="DESELECT"); alto.select_set(True); baixo.select_set(True); bpy.context.view_layer.objects.active = baixo
    for m in baixo.data.materials:                        # durante o assado o nó de normais fica desligado
        nm = m.node_tree.nodes.get("_normal_cornija")
        if nm: nm.mute = True
    cena.render.bake.use_selected_to_active = True; cena.render.bake.cage_extrusion = 0.012; cena.render.bake.max_ray_distance = 0.03
    cena.render.bake.margin = 8
    bpy.ops.object.bake(type="NORMAL")
    for m in baixo.data.materials:
        nm = m.node_tree.nodes.get("_normal_cornija")
        if nm: nm.mute = False
    img.filepath_raw = D + f"cornija_normal_{tipo}.png"; img.file_format = "PNG"; img.save(); img.filepath = img.filepath_raw
    print("LEVE", tipo, nf, "->", len(baixo.data.polygons), "faces")
    bpy.data.objects.remove(alto)
bpy.ops.outliner.orphans_purge(do_recursive=True)
bpy.ops.wm.save_as_mainfile(filepath=D + "cornija_leve.blend")

import os as _os
R = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), "..", "..")).replace("\\", "/")   # pasta magistratura
D = R + "/acervo/galerias/constitucional/trabalho/"   # arquivos de trabalho (REGRAS.md: onde ficam os arquivos)
import bpy, bmesh, math, time, sys, os
D = D + "bake"
PXM = float(os.environ.get("PXM", "60"))      # texels por metro
SO = os.environ.get("SO", "")
SAMPLES = int(os.environ.get("SAMPLES", "64"))
bpy.ops.wm.open_mainfile(filepath=os.environ.get("BLEND", R + "/acervo/galerias/constitucional/fontes/brutalist_A_final.blend"))
s = bpy.context.scene
s.cycles.device = "CPU"; s.cycles.samples = SAMPLES; s.render.bake.margin = 8
s.render.image_settings.file_format = "JPEG"; s.render.image_settings.quality = 88
from mathutils import Vector
# fora: objetos longe da galeria
for o in list(bpy.data.objects):
    if o.type == "MESH":
        c = sum((o.matrix_world @ Vector(v) for v in o.bound_box), Vector()) / 8
        if abs(c.x) > 20 or abs(c.y) > 20: bpy.data.objects.remove(o)
vl = bpy.context.view_layer
meshes = [o for o in vl.objects if o.type == "MESH" and o.visible_get()]
print("na cena", len(meshes), "fora", [o.name for o in bpy.data.objects if o.type=="MESH" and o.name not in vl.objects])
dg = bpy.context.evaluated_depsgraph_get()
# mato e pedras: o Geometry Nodes do Plane.002 espalha cópias das coleções plants/rocks; vira objeto de verdade (1 em cada RALO, malha compartilhada)
import random; random.seed(7); RALO = int(os.environ.get("RALO", "6"))
col = bpy.data.collections["main"]; n_inst = 0; fontes = {}
for inst in dg.object_instances:
    if not inst.is_instance or not inst.parent or inst.parent.original.name != "Plane.002": continue
    if random.random() > 1 / RALO: continue
    src = inst.object.original
    if src.name not in fontes:
        me0 = src.data.copy(); me0.name = "fonte_" + src.name; fontes[src.name] = me0
    ob = bpy.data.objects.new(f"mato_{n_inst:04d}_{src.name}", fontes[src.name]); ob.matrix_world = inst.matrix_world.copy(); col.objects.link(ob); n_inst += 1
print("copias do canteiro", n_inst, "fontes", list(fontes))
vl.update()
meshes = [o for o in vl.objects if o.type == "MESH" and o.visible_get() and o.name != "Plane.002"]
# aplica modificadores (bevel, solidify, geometry nodes...)
bpy.ops.object.select_all(action="DESELECT")
for o in meshes: o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
for o in meshes:
    if o.name.startswith("mato_"): o.select_set(False)
bpy.context.view_layer.objects.active = [o for o in meshes if not o.name.startswith("mato_")][0]
bpy.ops.object.make_single_user(object=True, obdata=True, material=False)
bpy.ops.object.convert(target="MESH")
meshes = [o for o in vl.objects if o.type == "MESH" and o.visible_get()]
VIDRO = {"glass.external"}
# o canteiro original (10.879 cópias) não faz sombra: só as cópias que vão para o modelo
if "Plane.002" in bpy.data.objects: bpy.data.objects["Plane.002"].hide_render = True
t0 = time.time()
for i, o in enumerate(meshes):
    if o.name.startswith("mato_") or ((o.name.startswith("sculpture.") and not o.name.startswith("sculpture.100")) or o.name.startswith("stand.500") or o.name.startswith("portal_") or o.name.startswith("nicho_romano") or o.name.startswith(("portal_arco", "vitrine", "glass_vitrine", "cavalete", "portal_piso_romano", "portal_plinto"))): continue  # a obra não é assada
    me = o.data
    bm = bmesh.new(); bm.from_mesh(me); bm.transform(o.matrix_world); area = sum(f.calc_area() for f in bm.faces); bm.free()
    res = 2 ** max(7, min(int(os.environ.get('MAXP','12')), round(math.log2(max(1, math.sqrt(area) * PXM * 1.6)))))
    moises = o.name.startswith("sculpture.100")
    if o.name.startswith("sculpture.300"): res = 4096  # obra sem textura própria: assa na resolução máxima
    if moises:
        res = 2048; uv = me.uv_layers[0]; uv.name = "Bake"; me.uv_layers.active = uv
    # UV própria para o bake
    else: uv = me.uv_layers.new(name="Bake"); me.uv_layers.active = uv
    if len(me.polygons) == 0: print("vazio", o.name); continue
    if bpy.context.object and bpy.context.object.mode != "OBJECT": bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    try:
        if moises: raise StopIteration
        bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.003, area_weight=1.0)
        bpy.ops.object.mode_set(mode="OBJECT")
    except StopIteration: pass
    except Exception as e:
        print("UV falhou", o.name, o.type, len(me.polygons), e); bpy.ops.object.mode_set(mode="OBJECT"); continue
    img = bpy.data.images.new(f"bake_{i:02d}", res, res, float_buffer=True)
    # montagem por partes: SO=regex -> só assa as peças que casam; as outras reaproveitam a textura guardada em bake/obj/<nome>.jpg
    import re, shutil
    cache = f"{D}/obj/{o.name}.jpg"
    if SO and not re.search(SO, o.name) and os.path.exists(cache):
        shutil.copy(cache, f"{D}/{img.name}.jpg")
        for k, slot in enumerate(o.material_slots):
            if not slot.material: continue
            m = slot.material.copy(); slot.material = m; n = m.node_tree.nodes.new("ShaderNodeTexImage"); n.image = img
        print(f"{i+1}/{len(meshes)} {o.name} (reaproveitada)", flush=True); continue
    # cópia dos materiais deste objeto, com o nó de imagem ativo
    for k, slot in enumerate(o.material_slots):
        if not slot.material: continue
        m = slot.material.copy(); slot.material = m
        nt = m.node_tree; n = nt.nodes.new("ShaderNodeTexImage"); n.image = img; nt.nodes.active = n
        uvn = nt.nodes.new("ShaderNodeUVMap"); uvn.uv_map = "Bake"; nt.links.new(uvn.outputs[0], n.inputs[0])
    b = s.render.bake
    b.use_pass_direct = b.use_pass_indirect = True
    b.use_pass_diffuse = b.use_pass_emit = b.use_pass_transmission = True
    b.use_pass_glossy = any(n in o.name for n in ("sculpture", "stand", "light", "wall_plug", "wall_switch", "windows"))
    try:
        bpy.ops.object.bake(type="COMBINED", uv_layer="Bake")
    except Exception as e:
        print("ERRO", o.name, e); continue
    if not o.name.startswith(("sculpture", "stand")):   # pretos de raios presos dentro da geometria (fachada, bordas): texels pretos (raios presos dentro da parede) viram a cor média da fachada
        import numpy as np
#        px = np.array(img.pixels[:]).reshape(-1, 4); lum = px[:, :3].mean(1); ok = lum > 0.08
#        if ok.any(): px[~ok, :3] = np.median(px[ok, :3], 0); img.pixels[:] = px.ravel()
    img.filepath_raw = f"{D}/{img.name}.jpg"; img.save_render(img.filepath_raw, scene=s)
    os.makedirs(f"{D}/obj", exist_ok=True); import shutil; shutil.copy(img.filepath_raw, f"{D}/obj/{o.name}.jpg")
    print(f"{i+1}/{len(meshes)} {o.name} area={area:.1f} res={res} t={time.time()-t0:.0f}s", flush=True)
CORES = {"BladePlant.001": (0.11, 0.26, 0.07), "BladePlant.002": (0.16, 0.33, 0.09), "BladePlant.003": (0.16, 0.33, 0.09),
         "BladePlant.004": (0.11, 0.26, 0.07), "BladePlant.005": (0.16, 0.33, 0.09), "BladePlant.006": (0.11, 0.26, 0.07)}
for nome, me0 in fontes.items():
    m2 = bpy.data.materials.new("planta_" + nome); m2.use_nodes = True; pr = m2.node_tree.nodes["Principled BSDF"]
    c = CORES.get(nome, (0.16, 0.15, 0.14)); pr.inputs["Base Color"].default_value = (*c, 1); pr.inputs["Roughness"].default_value = 0.75
    m2.use_backface_culling = False; me0.materials.clear(); me0.materials.append(m2)
    for x in list(me0.uv_layers): me0.uv_layers.remove(x)
bpy.ops.wm.save_as_mainfile(filepath=f"{D}/assado.blend")
# troca os materiais pelo resultado assado (o vidro continua vidro) e exporta
for o in meshes:
    if o.name.startswith("mato_") or ((o.name.startswith("sculpture.") and not o.name.startswith("sculpture.100")) or o.name.startswith("stand.500") or o.name.startswith("portal_") or o.name.startswith("nicho_romano") or o.name.startswith(("portal_arco", "vitrine", "glass_vitrine", "cavalete", "portal_piso_romano", "portal_plinto"))): continue
    img = None
    for slot in o.material_slots:
        if slot.material and slot.material.node_tree:
            for n in slot.material.node_tree.nodes:
                if n.bl_idname == "ShaderNodeTexImage" and n.image and n.image.name.startswith("bake_"): img = n.image
    if not img: continue
    img.reload() if False else None
    novo = bpy.data.images.load(f"{D}/{img.name}.jpg", check_existing=True)
    m = bpy.data.materials.new("assado_" + o.name); m.use_nodes = True; nt = m.node_tree
    pr = nt.nodes["Principled BSDF"]; t = nt.nodes.new("ShaderNodeTexImage"); t.image = novo
    uvn = nt.nodes.new("ShaderNodeUVMap"); uvn.uv_map = "Bake"; nt.links.new(uvn.outputs[0], t.inputs[0])
    nt.links.new(t.outputs[0], pr.inputs["Base Color"]); pr.inputs["Roughness"].default_value = 0.9
    for slot in o.material_slots:
        if slot.material and not slot.material.name.startswith("glass.external"): slot.material = m
    # só a UV do bake vai para o glb
    for u in list(o.data.uv_layers):
        if u.name != "Bake": o.data.uv_layers.remove(u)
bpy.ops.object.select_all(action="DESELECT")
for o in meshes: o.select_set(True)
for o in bpy.data.objects:
    if o.type == "LIGHT" and o.data.type == "SPOT": o.select_set(True)
bpy.ops.export_scene.gltf(filepath=f"{D}/galeria.glb", export_format="GLB", use_selection=True, export_image_format="JPEG", export_jpeg_quality=93, export_apply=True, export_vertex_color="ACTIVE", export_gpu_instances=True, export_lights=True, export_cameras=False)
print("EXPORTADO")
print("FIM", time.time() - t0)

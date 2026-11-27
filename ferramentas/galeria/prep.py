import os as _os
R = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), "..", "..")).replace("\\", "/")   # pasta magistratura
D = R + "/acervo/galerias/constitucional/trabalho/"   # arquivos de trabalho (REGRAS.md: onde ficam os arquivos)
# Monta a galeria v2 a partir do .blend original:
# - tira o quintal verde (canteiro, terra, mato, pedras)
# - traz os muros externos para a borda do terraço
# - coloca o Moisés
# - um spot focado em cada obra (luz quente; a cor vem de COR_SPOT)
import bpy, bmesh, math, os
from mathutils import Vector

ORIG = R + "/acervo/galerias/constitucional/fontes/brutalist_A_final.blend"
SAI = os.environ.get("SAI", D + "galeria-v2.blend")
MOISES = R + "/public/modelos/obras/pavilhao-1/Moisés de Michelangelo.glb"
COR_SPOT = tuple(float(v) for v in os.environ.get("COR_SPOT", "1.0,0.66,0.36").split(","))
POT_SPOT = float(os.environ.get("POT_SPOT", "260"))

bpy.ops.wm.open_mainfile(filepath=ORIG)
cena = bpy.context.scene
col = bpy.data.collections["main"]

# ---------- quintal: fora ----------
for n in ["Plane.001", "Plane.002"]:
    if n in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[n])
for c in ["plants 2", "plants 3", "rocks"]:
    if c in bpy.data.collections:
        for o in list(bpy.data.collections[c].objects): bpy.data.objects.remove(o)
        bpy.data.collections.remove(bpy.data.collections[c])

# ---------- esculturas e pedestais que não usamos: fora (fica só o que for posto) ----------
for o in list(bpy.data.objects):
    if o.name.startswith("sculpture.") or o.name.startswith("stand."): bpy.data.objects.remove(o)

# ---------- muros: para a borda do terraço ----------
# muro A (ao longo de y, em x ~ -11.2) vai para x = -7.7 (face interna) e para em y = 6.3
# muro B (ao longo de x, em y ~ 12.1) vai para y = 5.85 (face interna) e começa em x = -8.15
DX, DY = 3.3, -6.0
X_CANTO, Y_CANTO = -11.45 + DX, 12.3 + DY      # -8.15, 6.3: canto de fora
for nome in ["walls.outside", "walls.outside.panels"]:
    o = bpy.data.objects[nome]
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bm = bmesh.new(); bm.from_mesh(o.data)
    a_faces = [f for f in bm.faces if f.calc_center_median().x < -10.2 and f.calc_center_median().y < 11.6]
    b_faces = [f for f in bm.faces if f not in a_faces]
    va = {v for f in a_faces for v in f.verts}; vb = {v for f in b_faces for v in f.verts}
    for v in va - vb: v.co.x += DX
    for v in vb - va: v.co.y += DY
    for v in va & vb: v.co.x += DX; v.co.y += DY
    # corta o que passou do canto: muro A acima de y=6.3, muro B à esquerda de x=-8.15
    geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
    r = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, Y_CANTO, 0), plane_no=(0, 1, 0), clear_outer=True)
    geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(X_CANTO, 0, 0), plane_no=(-1, 0, 0), clear_outer=True)
    bm.to_mesh(o.data); bm.free()
    print("muro", nome, "ok")

# ---------- porta para o Pavilhão II (no meio da parede ao lado do Moisés) ----------
# parede entre x = -2,311 e -2,086; porta de 1,20 m (y de -7,4 a -6,2) por 2,30 m de altura
bpy.ops.mesh.primitive_cube_add(size=1, location=(-2.2, -6.8, 1.15)); corte = bpy.context.object
corte.scale = (0.6, 1.2, 2.3); corte.name = "porta_pavilhao_2"
corte.data.materials.append(bpy.data.materials["concrete_procedural.walls"])
for nome in ["walls.001", "walls.panels.001", "walls.002"]:
    o = bpy.data.objects[nome]
    m = o.modifiers.new("porta", "BOOLEAN"); m.operation = "DIFFERENCE"; m.object = corte; m.solver = "EXACT"
    try: m.material_mode = "TRANSFER"
    except Exception: pass
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier="porta")
bpy.data.objects.remove(corte)
# revestimento do vão (batentes e verga): placas de concreto de 2 cm cobrindo a fresta entre parede e painéis
mt_j = bpy.data.materials["concrete_procedural.walls"]
for nome, loc, esc in [("porta_batente_a", (-2.1985, -7.395, 1.15), (0.225, 0.01, 2.3)), ("porta_batente_b", (-2.1985, -6.205, 1.15), (0.225, 0.01, 2.3)),
                       ("porta_verga", (-2.1985, -6.8, 2.305), (0.225, 1.2, 0.01))]:
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); jb = bpy.context.object; jb.scale = esc; jb.name = nome
    bpy.ops.object.transform_apply(scale=True); jb.data.materials.append(mt_j)
print("porta ok")

# ---------- Moisés ----------
bpy.ops.import_scene.gltf(filepath=MOISES)
novos = [o for o in bpy.context.selected_objects]
raiz = bpy.data.objects.new("sculpture.100", None); col.objects.link(raiz)
for o in novos:
    if o.parent is None: o.parent = raiz
for o in novos:
    for c in o.users_collection: c.objects.unlink(o)
    col.objects.link(o)
s = 2.35 / 3.69
raiz.scale = (s, s, s); raiz.rotation_euler = (0, 0, math.radians(90)); raiz.location = (-1.85, -8.4, 0)
# material: com luz (não "unlit"), para o spot aparecer nele
for o in novos:
    if o.type != "MESH": continue
    o.name = "sculpture.100.malha"
    for slot in o.material_slots:
        m = slot.material
        if not m: continue
        nt = m.node_tree; tex = next((n for n in nt.nodes if n.bl_idname == "ShaderNodeTexImage"), None)
        for n in list(nt.nodes):
            if n.bl_idname != "ShaderNodeTexImage" and n.bl_idname != "ShaderNodeUVMap": nt.nodes.remove(n)
        out = nt.nodes.new("ShaderNodeOutputMaterial"); pr = nt.nodes.new("ShaderNodeBsdfPrincipled")
        pr.inputs["Roughness"].default_value = 0.55
        if tex: nt.links.new(tex.outputs["Color"], pr.inputs["Base Color"])
        nt.links.new(pr.outputs[0], out.inputs[0])
bpy.context.view_layer.update()

# ---------- Os Tiranicidas (Harmódio e Aristogíton): símbolo da Grécia, no Pavilhão I ----------
bpy.ops.import_scene.gltf(filepath=R + "/public/modelos/obras/pavilhao-1/tiranicidas.glb")
tir = [o for o in bpy.context.selected_objects if o.type == "MESH"][0]
for c in tir.users_collection: c.objects.unlink(tir)
col.objects.link(tir); tir.name = "sculpture.300"
# mármore branco com pátina quente (cópia romana de Nápoles)
mm = bpy.data.materials.new("marmore_napoles"); mm.use_nodes = True; nt = mm.node_tree; pr = nt.nodes["Principled BSDF"]
nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 6; nz.inputs["Detail"].default_value = 10
rp = nt.nodes.new("ShaderNodeValToRGB"); rp.color_ramp.elements[0].color = (0.62, 0.56, 0.47, 1); rp.color_ramp.elements[1].color = (0.86, 0.82, 0.74, 1)
rp.color_ramp.elements[0].position = 0.3; rp.color_ramp.elements[1].position = 0.7
nt.links.new(nz.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], pr.inputs["Base Color"])
pr.inputs["Roughness"].default_value = 0.5
try: pr.inputs["Subsurface Weight"].default_value = 0.08
except Exception: pass
tir.data.materials.clear(); tir.data.materials.append(mm)
# pedestal baixo e largo (plinto de mármore claro), encostado na parede x = -2,09, virado para o centro da sala
bpy.ops.mesh.primitive_cube_add(size=1, location=(-1.25, -4.5, 0.15)); pl = bpy.context.object
pl.scale = (1.5, 1.6, 0.3); pl.name = "stand.300"; bpy.ops.object.transform_apply(scale=True)
pb = bpy.data.materials.new("plinto"); pb.use_nodes = True; pb.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.78, 0.76, 0.72, 1)
pb.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.4; pl.data.materials.append(pb)
bpy.ops.object.modifier_add(type="BEVEL"); pl.modifiers["Bevel"].width = 0.012; pl.modifiers["Bevel"].segments = 3
tir.location = (-1.25, -4.5, 0.30); tir.rotation_mode = "XYZ"; tir.rotation_euler = (0, 0, math.radians(90))
bpy.context.view_layer.update()
print("tiranicidas ok")

# ---------- spots: um por obra ----------
dg = bpy.context.evaluated_depsgraph_get()
def raio(o, d, longe=30):
    ok, loc, nor, idx, ob, _ = cena.ray_cast(dg, o, d, distance=longe)
    return (loc - o).length if ok else longe
fixture = bpy.data.objects["ceiling_light.010"]
obras = [o for o in bpy.data.objects if o.name.startswith("sculpture.") and o.type == "MESH" and o.name not in ("sculpture.000", "sculpture.007")]
obras = [o for o in obras if o.parent is None or not o.parent.name.startswith("sculpture.")] + [raiz]
obras = [o for o in obras if o.name != "sculpture.300"] + [bpy.data.objects["sculpture.300"]]
k = 0; SPOTS = []
for o in obras:
    if o.type == "EMPTY":
        pts = [c.matrix_world @ Vector(v) for c in o.children for v in c.bound_box]
    else:
        pts = [o.matrix_world @ Vector(v) for v in o.bound_box]
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    c = (mn + mx) / 2; alt = mx.z - mn.z
    alvo = Vector((c.x, c.y, mn.z + alt * 0.5))       # centro da obra
    raio_obra = (mx - mn).length / 2 * 1.08
    # frente: oposta à parede mais próxima
    melhor, dmin = None, 99
    for i in range(16):
        a = i * math.pi / 8; d = Vector((math.cos(a), math.sin(a), 0))
        x = raio(alvo + d * (max(mx.x - mn.x, mx.y - mn.y) / 2 + 0.05), d)
        if x < dmin: dmin, melhor = x, d
    frente = -melhor if dmin < 1.6 else Vector((1, 0, 0))
    h = -frente                                          # da luminária para a obra (no plano)
    # luminária padrão: a lente aponta 45° para baixo, no -X local; lente a (-0,076; -0,317) do ponto de fixação (escala 0,75)
    S = fixture.scale.x; lente_x, lente_z = 0.076 * S, 0.317 * S
    # teto sobre o ponto onde a luminária vai ficar (aproximado a partir da frente da obra)
    for _ in range(3):
        teto_aqui = locals().get("teto_aqui", 3.0)
        zl = teto_aqui - 0.02 - lente_z
        D = max(0.6, zl - alvo.z)                       # 45°: distância horizontal = queda
        base = Vector((alvo.x, alvo.y, 0)) - h * (D + lente_x)
        teto_aqui = raio(Vector((base.x, base.y, 1.6)), Vector((0, 0, 1)), 8) + 1.6
    origem = Vector((base.x, base.y, teto_aqui - 0.02))
    teta = math.atan2(-h.y, -h.x)                        # o -X local da luminária vira para a obra
    lente = origem + Vector((h.x * lente_x, h.y * lente_x, -lente_z))
    direcao = Vector((h.x * 0.7071, h.y * 0.7071, -0.7071))
    L = D * math.sqrt(2)
    meio = math.atan(raio_obra / L) + math.radians(3)
    luz = bpy.data.lights.new(f"spot_obra_{k}", "SPOT")
    luz.energy = POT_SPOT * (L / 2.4) ** 2; luz.color = COR_SPOT; luz.spot_size = min(math.radians(110), 2 * meio); luz.spot_blend = 0.3; luz.shadow_soft_size = 0.04
    ol = bpy.data.objects.new(f"spot_obra_{k}", luz); col.objects.link(ol); ol.location = lente
    ol.rotation_euler = direcao.to_track_quat("-Z", "Y").to_euler()
    fx = fixture.copy(); fx.data = fixture.data; col.objects.link(fx); fx.name = f"spot_obra_{k}.luminaria"
    fx.parent = None; fx.location = origem; fx.rotation_euler = (0, 0, teta); fx.scale = fixture.scale.copy()
    # para o visor/app (coordenadas do three: x, z(altura), -y)
    import json
    SPOTS.append({"obra": o.name, "lente": [lente.x, lente.z, -lente.y], "dir": [direcao.x, direcao.z, -direcao.y], "meio": meio, "L": L})
    print("spot", k, o.name, "D", round(D, 2), "abertura", round(math.degrees(2 * meio)), "teto", round(teto_aqui, 2))
    k += 1

import json; json.dump(SPOTS, open(SAI.replace(".blend", "-spots.json"), "w"), indent=1)
bpy.ops.wm.save_as_mainfile(filepath=SAI)
print("SALVO", SAI)

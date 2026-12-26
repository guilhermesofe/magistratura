import bpy
import bmesh
from mathutils import Vector

# ==============================================================================
# SALA 2 · OS DEGRAUS DA CAPACIDADE (Versão Reformulada - Alcoves + Ponte)
# Dimensões: 34m (Y: comprimento) x 18m (X: largura livre) x 12.5m (Z: altura)
# ==============================================================================

OUTPUT_GLB_PATH = bpy.path.abspath("//civil_sala_02_degraus_capacidade.glb")

bpy.ops.wm.read_factory_settings(use_empty=True)

col_arch = bpy.data.collections.new("01_Arquitetura_Civil_S02")
col_props = bpy.data.collections.new("02_Expositores_e_Jardim")
col_col = bpy.data.collections.new("03_Colisao_ThreeJS")
col_lights = bpy.data.collections.new("04_Iluminacao")

for c in (col_arch, col_props, col_col, col_lights):
    bpy.context.scene.collection.children.link(c)


def get_or_create_material(name, base_color, roughness=0.8, metallic=0.0, alpha=1.0, emission=(0, 0, 0, 1), emission_strength=0.0):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Alpha"].default_value = alpha
    if emission_strength > 0.0:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1.0:
        mat.blend_method = 'BLEND'
    return mat


MAT_CALCARIO_MARFIM = get_or_create_material("Civil_Calcario_Marfim", (0.85, 0.79, 0.70, 1.0), roughness=0.75)
MAT_ARENITO_TERRACOTA = get_or_create_material("Civil_Arenito_Terracota", (0.62, 0.45, 0.34, 1.0), roughness=0.85)
MAT_PISO_ARENITO = get_or_create_material("Civil_Piso_Arenito_Fosco", (0.74, 0.66, 0.56, 1.0), roughness=0.88)
MAT_CEDRO_MEL = get_or_create_material("Civil_Cedro_Mel", (0.64, 0.44, 0.28, 1.0), roughness=0.72)
MAT_COBRE_ROSADO = get_or_create_material("Civil_Cobre_Rosado", (0.58, 0.31, 0.19, 1.0), roughness=0.32, metallic=0.95)
MAT_BRONZE_ESCURO = get_or_create_material("Civil_Bronze_Escuro", (0.12, 0.10, 0.08, 1.0), roughness=0.40, metallic=0.90)
MAT_VIDRO = get_or_create_material("Civil_Vidro_Claustro", (0.88, 0.93, 0.92, 1.0), roughness=0.08, alpha=0.22)
MAT_AGUA = get_or_create_material("Civil_Agua_Claustro", (0.14, 0.22, 0.20, 1.0), roughness=0.05, metallic=0.10, alpha=0.85)
MAT_LUZ_AMBAR = get_or_create_material(
    "Civil_Sanca_Ambar", (1.0, 0.85, 0.62, 1.0), roughness=0.5,
    emission=(1.0, 0.78, 0.45, 1.0), emission_strength=3.5
)
MAT_COLISAO = get_or_create_material("COL_Invisivel", (1.0, 0.0, 0.0, 1.0), roughness=1.0, alpha=0.0)


def create_box(name, size, location, material, collection=col_arch, bevel_width=0.0):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)

    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]

    if bevel_width > 0.0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel_width, segments=2, affect='EDGES')

    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector(location)
    obj.data.materials.append(material)
    return obj


def create_ramp_solid(name, x0, x1, y0, y1, z0, z1, material, collection=col_arch):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)

    bm = bmesh.new()
    v_b0 = bm.verts.new((x0, y0, -0.2))
    v_b1 = bm.verts.new((x1, y0, -0.2))
    v_b2 = bm.verts.new((x1, y1, -0.2))
    v_b3 = bm.verts.new((x0, y1, -0.2))

    v_t0 = bm.verts.new((x0, y0, z0))
    v_t1 = bm.verts.new((x1, y0, z0))
    v_t2 = bm.verts.new((x1, y1, z1))
    v_t3 = bm.verts.new((x0, y1, z1))

    bm.faces.new((v_t0, v_t1, v_t2, v_t3))
    bm.faces.new((v_b3, v_b2, v_b1, v_b0))
    bm.faces.new((v_b0, v_b1, v_t1, v_t0))
    bm.faces.new((v_b2, v_b3, v_t3, v_t2))
    bm.faces.new((v_b3, v_b0, v_t0, v_t3))
    bm.faces.new((v_b1, v_b2, v_t2, v_t1))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj.data.materials.append(material)
    return obj


# ==============================================================================
# 1. OS 3 PATAMARES ESCALONADOS, RAMPA LATERAL E MURETA DE ARENITO
# ==============================================================================
Z_P1, Z_P2, Z_P3 = 0.00, 0.60, 1.20
ALTURA_TETO = 12.50

# Patamar 1 (Y = 0.0 a 10.5, Z = 0.00)
create_box("Patamar_01_Piso", (18.0, 10.5, 0.40), (0.0, 5.25, -0.20), MAT_PISO_ARENITO)

# Degraus 1 -> 2 (Y = 10.5 a 12.1, X = -6.0 a +9.0)
for d in range(4):
    dz = (d + 1) * 0.15
    dy = 10.5 + d * 0.40 + 0.20
    create_box(f"Degrau_P1_P2_{d+1}", (15.0, 0.42, dz + 0.20), (1.5, dy, (dz - 0.20) / 2.0), MAT_PISO_ARENITO, bevel_width=0.008)

# Patamar 2 (Y = 12.1 a 22.5, Z = 0.60)
create_box("Patamar_02_Piso", (15.0, 10.4, Z_P2 + 0.20), (1.5, 17.3, (Z_P2 - 0.20) / 2.0), MAT_PISO_ARENITO)

# Degraus 2 -> 3 (Y = 22.5 a 24.1, X = -6.0 a +9.0)
for d in range(4):
    dz = Z_P2 + (d + 1) * 0.15
    dy = 22.5 + d * 0.40 + 0.20
    create_box(f"Degrau_P2_P3_{d+1}", (15.0, 0.42, dz + 0.20), (1.5, dy, (dz - 0.20) / 2.0), MAT_PISO_ARENITO, bevel_width=0.008)

# Patamar 3 (Y = 24.1 a 34.0, Z = 1.20)
create_box("Patamar_03_Piso", (18.0, 9.9, Z_P3 + 0.20), (0.0, 29.05, (Z_P3 - 0.20) / 2.0), MAT_PISO_ARENITO)

# Filetes embutidos de cobre rosado nos 3 patamares e espelhos
for idx, fx in enumerate([-2.4, 2.8]):
    create_box(f"Filete_Cobre_P1_{idx+1}", (0.12, 10.5, 0.01), (fx, 5.25, Z_P1 + 0.005), MAT_COBRE_ROSADO)
    for d in range(4):
        dz = (d + 1) * 0.15
        dy = 10.5 + d * 0.40
        create_box(f"Filete_Espelho12_{idx+1}_{d+1}", (0.12, 0.02, 0.16), (fx, dy, dz - 0.075), MAT_COBRE_ROSADO)
        create_box(f"Filete_Piso12_{idx+1}_{d+1}", (0.12, 0.42, 0.01), (fx, dy + 0.20, dz + 0.005), MAT_COBRE_ROSADO)
    create_box(f"Filete_Cobre_P2_{idx+1}", (0.12, 10.4, 0.01), (fx, 17.3, Z_P2 + 0.005), MAT_COBRE_ROSADO)
    for d in range(4):
        dz = Z_P2 + (d + 1) * 0.15
        dy = 22.5 + d * 0.40
        create_box(f"Filete_Espelho23_{idx+1}_{d+1}", (0.12, 0.02, 0.16), (fx, dy, dz - 0.075), MAT_COBRE_ROSADO)
        create_box(f"Filete_Piso23_{idx+1}_{d+1}", (0.12, 0.42, 0.01), (fx, dy + 0.20, dz + 0.005), MAT_COBRE_ROSADO)
    create_box(f"Filete_Cobre_P3_{idx+1}", (0.12, 9.7, 0.01), (fx, 28.95, Z_P3 + 0.005), MAT_COBRE_ROSADO)

# Rampa acessível à esquerda (X = -9.0 a -6.35, Y = 2.0 a 24.1) + Mureta monolítica
create_ramp_solid("Rampa_Acessivel_Esq", -9.0, -6.35, 2.0, 24.1, Z_P1, Z_P3, MAT_PISO_ARENITO)
create_ramp_solid("Mureta_Rampa_Terracota", -6.35, -6.00, 2.0, 24.1, Z_P1 + 0.85, Z_P3 + 0.85, MAT_ARENITO_TERRACOTA)
create_ramp_solid("Corrimao_Cobre_Parede", -8.88, -8.80, 2.0, 24.1, Z_P1 + 0.90, Z_P3 + 0.90, MAT_COBRE_ROSADO)


# ==============================================================================
# 2. PAREDES LATERAIS ESCULPIDAS EM ARENITO TERRACOTA COM 6 ALCOVES DE CALCÁRIO
# ==============================================================================
# Parede superior contínua acima dos alcoves (Z = 5.4 a 12.5) nos dois lados
create_box("Parede_Sup_Terracota_Esq", (1.4, 34.0, 7.1), (-9.7, 17.0, 8.95), MAT_ARENITO_TERRACOTA)
create_box("Parede_Sup_Terracota_Dir", (1.4, 34.0, 7.1), (9.7, 17.0, 8.95), MAT_ARENITO_TERRACOTA)

# Parede de fundo recuada dos alcoves em calcário marfim (X = ±10.15)
create_box("Fundo_Alcoves_Calcario_Esq", (0.4, 34.0, 5.6), (-10.2, 17.0, 2.7), MAT_CALCARIO_MARFIM)
create_box("Fundo_Alcoves_Calcario_Dir", (0.4, 34.0, 5.6), (10.2, 17.0, 2.7), MAT_CALCARIO_MARFIM)

# Pilares/maciços de arenito terracota delimitando os 3 alcoves de cada lado
macicos_y = [(0.0, 3.2), (9.6, 13.8), (20.2, 24.4), (30.8, 34.0)]
for idx, (y0, y1) in enumerate(macicos_y):
    cy = (y0 + y1) / 2.0
    ly = y1 - y0
    create_box(f"Macico_Terracota_Esq_{idx+1}", (1.1, ly, 5.5), (-9.45, cy, 2.75), MAT_ARENITO_TERRACOTA, bevel_width=0.015)
    create_box(f"Macico_Terracota_Dir_{idx+1}", (1.1, ly, 5.5), (9.45, cy, 2.75), MAT_ARENITO_TERRACOTA, bevel_width=0.015)

# Soleiras e luz âmbar embutida nos 6 alcoves (3 à esquerda + 3 à direita)
alcoves_info = [
    (6.4, Z_P1 + 0.45),    # Alcove 1 (Patamar 1)
    (17.0, Z_P2 + 0.45),   # Alcove 2 (Patamar 2)
    (27.6, Z_P3 + 0.45),   # Alcove 3 (Patamar 3)
]
for idx, (ay, az_base) in enumerate(alcoves_info):
    for lado, sx in [("Esq", -1.0), ("Dir", 1.0)]:
        # Banco/soleira baixa do nicho
        create_box(f"Soleira_Alcove_{lado}_{idx+1}", (1.05, 6.4, az_base + 0.2), (sx * 9.48, ay, (az_base - 0.2) / 2.0), MAT_ARENITO_TERRACOTA)
        # Fitas de luz âmbar oculta (base e topo do painel de calcário)
        create_box(f"Luz_Alcove_Base_{lado}_{idx+1}", (0.08, 6.2, 0.06), (sx * 9.95, ay, az_base + 0.04), MAT_LUZ_AMBAR)
        create_box(f"Luz_Alcove_Topo_{lado}_{idx+1}", (0.08, 6.2, 0.06), (sx * 9.95, ay, 5.34), MAT_LUZ_AMBAR)

# Porta de saída em cobre rosado no 3º alcove direito (Patamar 3)
create_box("Porta_Saida_Cobre", (0.14, 2.1, 3.6), (9.96, 28.8, Z_P3 + 1.8), MAT_COBRE_ROSADO)


# ==============================================================================
# 3. PONTE DE MEZANINO TRANSVERSAL, VIDRAÇA AO FUNDO E TETO COM CLARABOIAS
# ==============================================================================
# Ponte transversal suspensa (X = -9.0 a +9.0, Y = 26.2 a 29.0, Z = 6.4)
create_box("Ponte_Mezanino_Laje", (18.0, 2.8, 0.42), (0.0, 27.6, 6.4), MAT_CEDRO_MEL)
create_box("Ponte_Mezanino_Testa_N", (18.0, 0.12, 0.46), (0.0, 26.18, 6.4), MAT_COBRE_ROSADO)
create_box("Ponte_Mezanino_Testa_S", (18.0, 0.12, 0.46), (0.0, 29.02, 6.4), MAT_COBRE_ROSADO)
create_box("Ponte_GuardaCorpo_Vidro_N", (18.0, 0.06, 1.05), (0.0, 26.25, 7.12), MAT_VIDRO)
create_box("Ponte_GuardaCorpo_Vidro_S", (18.0, 0.06, 1.05), (0.0, 28.95, 7.12), MAT_VIDRO)
create_box("Ponte_Corrimao_Cobre_N", (18.0, 0.09, 0.07), (0.0, 26.25, 7.66), MAT_COBRE_ROSADO)
create_box("Ponte_Corrimao_Cobre_S", (18.0, 0.09, 0.07), (0.0, 28.95, 7.66), MAT_COBRE_ROSADO)

# Parede da Entrada (Y = 0.0)
create_box("Parede_Entrada", (20.8, 0.6, ALTURA_TETO), (0.0, -0.3, ALTURA_TETO / 2.0), MAT_ARENITO_TERRACOTA)

# Cortina de Vidro no Fundo (Y = 34.0, largura inteira de 18m)
create_box("Cortina_Vidro_Fundo", (18.0, 0.08, ALTURA_TETO), (0.0, 34.0, ALTURA_TETO / 2.0), MAT_VIDRO)
for i in range(7):
    mx = -9.0 + i * 3.0
    create_box(f"Montante_Bronze_Fundo_{i+1}", (0.16, 0.22, ALTURA_TETO), (mx, 34.0, ALTURA_TETO / 2.0), MAT_BRONZE_ESCURO)
for hz in [Z_P3 + 0.05, 4.8, 8.6, 12.4]:
    create_box(f"Travessa_Bronze_Fundo_{int(hz)}", (18.0, 0.24, 0.16), (0.0, 34.0, hz), MAT_BRONZE_ESCURO)

# Teto de Cedro-Mel com 3 Claraboias Transversais
create_box("Teto_Cedro_Esq", (4.0, 34.0, 0.5), (-7.0, 17.0, ALTURA_TETO + 0.25), MAT_CEDRO_MEL)
create_box("Teto_Cedro_Dir", (4.0, 34.0, 0.5), (7.0, 17.0, ALTURA_TETO + 0.25), MAT_CEDRO_MEL)

for idx, (y0, y1) in enumerate([(0.0, 4.5), (9.0, 15.0), (19.5, 25.0), (29.5, 34.0)]):
    create_box(f"Teto_Cedro_Faixa_{idx+1}", (10.0, y1 - y0, 0.5), (0.0, (y0 + y1) / 2.0, ALTURA_TETO + 0.25), MAT_CEDRO_MEL)

claraboias_y = [6.75, 17.25, 27.25]
for idx, cy in enumerate(claraboias_y):
    create_box(f"Claraboia_Caixa_N_{idx+1}", (10.2, 0.25, 1.4), (0.0, cy + 2.25, ALTURA_TETO + 1.1), MAT_CEDRO_MEL)
    create_box(f"Claraboia_Caixa_S_{idx+1}", (10.2, 0.25, 1.4), (0.0, cy - 2.25, ALTURA_TETO + 1.1), MAT_CEDRO_MEL)
    for b in range(-5, 6):
        create_box(f"Brise_Cedro_{idx+1}_{b+6}", (0.12, 4.4, 0.42), (b * 0.88, cy, ALTURA_TETO + 0.7), MAT_CEDRO_MEL)


# ==============================================================================
# 4. CLAUSTRO FECHADO AO FUNDO E EXPOSITORES (1 PEDESTAL POR PATAMAR)
# ==============================================================================
create_box("Claustro_Piso_Pedra", (19.0, 10.0, 0.4), (0.0, 39.2, Z_P3 - 0.22), MAT_PISO_ARENITO)
create_box("Claustro_Muro_Fundo", (19.6, 0.6, 11.5), (0.0, 44.2, 5.75), MAT_CALCARIO_MARFIM)
create_box("Claustro_Muro_Esq", (0.6, 10.2, 11.5), (-9.5, 39.2, 5.75), MAT_CALCARIO_MARFIM)
create_box("Claustro_Muro_Dir", (0.6, 10.2, 11.5), (9.5, 39.2, 5.75), MAT_CALCARIO_MARFIM)
create_box("Claustro_Espelho_Agua", (14.0, 5.2, 0.06), (0.0, 38.0, Z_P3 + 0.01), MAT_AGUA)

# 3 Pedestais Baixos (1 em cada patamar)
pedestais_pos = [
    (4.6, 6.2, Z_P1),    # Patamar 1: Incapacidade Absoluta
    (-3.2, 17.3, Z_P2),  # Patamar 2: Incapacidade Relativa
    (3.8, 28.5, Z_P3),   # Patamar 3: Capacidade Plena
]
for i, (px, py, pz) in enumerate(pedestais_pos):
    create_box(f"Pedestal_Base_{i+1}", (1.8, 1.8, 0.54), (px, py, pz + 0.27), MAT_ARENITO_TERRACOTA, col_props, bevel_width=0.015)
    create_box(f"Pedestal_Colar_{i+1}", (1.76, 1.76, 0.10), (px, py, pz + 0.59), MAT_CEDRO_MEL, col_props)
    create_box(f"Pedestal_Tampo_{i+1}", (1.84, 1.84, 0.12), (px, py, pz + 0.70), MAT_COBRE_ROSADO, col_props, bevel_width=0.01)

# 1 Banco Minimalista de Cedro-Mel no Patamar 2
create_box("Banco_Cedro_Assento", (1.0, 3.2, 0.14), (4.6, 16.5, Z_P2 + 0.44), MAT_CEDRO_MEL, col_props, bevel_width=0.015)
create_box("Banco_Cedro_Pe_1", (0.85, 0.25, 0.37), (4.6, 15.3, Z_P2 + 0.185), MAT_CEDRO_MEL, col_props)
create_box("Banco_Cedro_Pe_2", (0.85, 0.25, 0.37), (4.6, 17.7, Z_P2 + 0.185), MAT_CEDRO_MEL, col_props)


# ==============================================================================
# 5. MALHAS DE COLISÃO PARA THREE.JS / PRUMO (Prefixo COL_)
# ==============================================================================
create_box("COL_Patamar_01", (17.8, 10.5, 0.2), (0.0, 5.25, -0.10), MAT_COLISAO, col_col)
create_ramp_solid("COL_Rampa_Degraus_1_2", -6.0, 8.9, 10.5, 12.1, Z_P1, Z_P2, MAT_COLISAO, col_col)
create_box("COL_Patamar_02", (14.9, 10.4, 0.2), (1.45, 17.3, Z_P2 - 0.10), MAT_COLISAO, col_col)
create_ramp_solid("COL_Rampa_Degraus_2_3", -6.0, 8.9, 22.5, 24.1, Z_P2, Z_P3, MAT_COLISAO, col_col)
create_box("COL_Patamar_03", (17.8, 9.9, 0.2), (0.0, 29.05, Z_P3 - 0.10), MAT_COLISAO, col_col)
create_ramp_solid("COL_Rampa_Acessivel_Esq", -8.9, -6.4, 2.0, 24.1, Z_P1, Z_P3, MAT_COLISAO, col_col)


# ==============================================================================
# 6. ILUMINAÇÃO ZENITAL E CÂMERA DE REFERÊNCIA (1.60m)
# ==============================================================================
for idx, cy in enumerate(claraboias_y):
    light_data = bpy.data.lights.new(name=f"Luz_Claraboia_{idx+1}", type='AREA')
    light_data.shape = 'RECTANGLE'
    light_data.size = 9.6
    light_data.size_y = 4.2
    light_data.energy = 2100.0
    light_data.color = (1.0, 0.94, 0.84)
    light_obj = bpy.data.objects.new(name=f"Luz_Claraboia_{idx+1}", object_data=light_data)
    col_lights.objects.link(light_obj)
    light_obj.location = (0.0, cy, ALTURA_TETO + 0.4)

cam_data = bpy.data.cameras.new("Camera_Entrada_160cm")
cam_data.lens = 24.0
cam_obj = bpy.data.objects.new("Camera_Entrada_160cm", cam_data)
col_lights.objects.link(cam_obj)
cam_obj.location = (0.0, 1.2, 1.60)
cam_obj.rotation_euler = (1.5708, 0.0, 0.0)
bpy.context.scene.camera = cam_obj

bpy.ops.export_scene.gltf(
    filepath=OUTPUT_GLB_PATH,
    export_format='GLB',
    export_apply=True
)
print(f"Sala 2 reformulada exportada com sucesso para: {OUTPUT_GLB_PATH}")

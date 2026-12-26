import bpy
import bmesh
from mathutils import Vector

# ==============================================================================
# SALA 1 · O PÁTIO DA NASCENTE (Galeria de Direito Civil)
# Dimensões: 34m (Y: comprimento) x 18m (X: largura) x 13m (Z: pé-direito)
# ==============================================================================

OUTPUT_GLB_PATH = bpy.path.abspath("//civil_sala_01_patio_nascente.glb")

# 1. Limpar cena atual
bpy.ops.wm.read_factory_settings(use_empty=True)

# Organizar coleções
col_arch = bpy.data.collections.new("01_Arquitetura_Civil_S01")
col_props = bpy.data.collections.new("02_Expositores_e_Jardim")
col_col = bpy.data.collections.new("03_Colisao_ThreeJS")
col_lights = bpy.data.collections.new("04_Iluminacao")

for c in (col_arch, col_props, col_col, col_lights):
    bpy.context.scene.collection.children.link(c)


# 2. Fábrica de Materiais PBR (Paleta Oficial de Direito Civil)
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


MAT_CALCÁRIO_MARFIM = get_or_create_material("Civil_Calcario_Marfim", (0.85, 0.79, 0.70, 1.0), roughness=0.75)
MAT_ARENITO_TERRACOTA = get_or_create_material("Civil_Arenito_Terracota", (0.62, 0.45, 0.34, 1.0), roughness=0.85)
MAT_PISO_ARENITO = get_or_create_material("Civil_Piso_Arenito_Fosco", (0.74, 0.66, 0.56, 1.0), roughness=0.88)
MAT_CEDRO_MEL = get_or_create_material("Civil_Cedro_Mel", (0.64, 0.44, 0.28, 1.0), roughness=0.72)
MAT_COBRE_ROSADO = get_or_create_material("Civil_Cobre_Rosado", (0.58, 0.31, 0.19, 1.0), roughness=0.32, metallic=0.95)
MAT_BRONZE_ESCURO = get_or_create_material("Civil_Bronze_Escuro", (0.12, 0.10, 0.08, 1.0), roughness=0.40, metallic=0.90)
MAT_VIDRO = get_or_create_material("Civil_Vidro_Claustro", (0.88, 0.93, 0.92, 1.0), roughness=0.08, alpha=0.22)
MAT_AGUA = get_or_create_material("Civil_Agua_Nascente", (0.14, 0.22, 0.20, 1.0), roughness=0.05, metallic=0.10, alpha=0.85)
MAT_LUZ_AMBAR = get_or_create_material(
    "Civil_Sanca_Ambar", (1.0, 0.85, 0.62, 1.0), roughness=0.5,
    emission=(1.0, 0.78, 0.45, 1.0), emission_strength=3.5
)
MAT_COLISAO = get_or_create_material("COL_Invisivel", (1.0, 0.0, 0.0, 1.0), roughness=1.0, alpha=0.0)


# 3. Helper para criar blocos paramétricos limpos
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
        bmesh.ops.bevel(
            bm, geom=list(bm.edges), offset=bevel_width,
            segments=2, affect='EDGES'
        )

    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector(location)
    obj.data.materials.append(material)
    return obj


# ==============================================================================
# 4. CONSTRUÇÃO DA ARQUITETURA
# ==============================================================================
LARGURA_SALA = 18.0   # X: -9.0 a +9.0
COMPRIMENTO = 34.0    # Y: 0.0 (entrada) a 34.0 (fundo)
ALTURA_TOTAL = 13.0   # Z: 0.0 a 13.0
ALTURA_MEZANINO = 5.4

# --- Piso Principal (Arenito bege fosco) ---
create_box("Piso_Principal", (18.4, 34.4, 0.4), (0.0, 17.0, -0.2), MAT_PISO_ARENITO)

# Filetes embutidos de cobre rosado no piso (guias espaciais)
create_box("Filete_Cobre_Esq", (0.12, 32.0, 0.01), (-3.2, 17.0, 0.005), MAT_COBRE_ROSADO)
create_box("Filete_Cobre_Dir", (0.12, 32.0, 0.01), (3.8, 17.0, 0.005), MAT_COBRE_ROSADO)
create_box("Filete_Cobre_Transversal_1", (7.0, 0.12, 0.01), (0.3, 11.0, 0.005), MAT_COBRE_ROSADO)
create_box("Filete_Cobre_Transversal_2", (7.0, 0.12, 0.01), (0.3, 23.0, 0.005), MAT_COBRE_ROSADO)

# --- Parede Esquerda (Calcário Marfim + Pilares de Arenito Terracota) ---
create_box("Parede_Esquerda_Base", (0.6, 34.0, 13.0), (-9.3, 17.0, 6.5), MAT_CALCÁRIO_MARFIM)

# Pilares verticais monumentais de arenito terracota (X = -8.75)
pilar_ys = [2.0, 9.5, 17.0, 24.5, 31.5]
for i, py in enumerate(pilar_ys):
    create_box(f"Pilar_Terracota_Esq_{i+1}", (0.7, 1.1, 13.0), (-8.65, py, 6.5), MAT_ARENITO_TERRACOTA, bevel_width=0.015)

# 4 Baías de exposição lisas no térreo esquerdo (entre os pilares)
baia_ys = [5.75, 13.25, 20.75, 28.0]
for i, by in enumerate(baia_ys):
    create_box(f"Painel_Obra_Terreo_Esq_{i+1}", (0.12, 4.2, 3.2), (-8.94, by, 2.3), MAT_CALCÁRIO_MARFIM, bevel_width=0.01)
    # Sanca de luz âmbar no rodapé de cada baía
    create_box(f"Sanca_Ambar_Esq_{i+1}", (0.08, 4.4, 0.08), (-8.92, by, 0.08), MAT_LUZ_AMBAR)

# --- Mezanino Superior (Loft em balanço à esquerda) ---
create_box("Laje_Mezanino", (4.2, 26.0, 0.45), (-6.9, 13.5, ALTURA_MEZANINO), MAT_CALCÁRIO_MARFIM, bevel_width=0.02)
# Guarda-corpo de vidro + corrimão de cobre rosado
create_box("GuardaCorpo_Vidro_Mez", (0.06, 25.8, 1.1), (-4.85, 13.5, ALTURA_MEZANINO + 0.75), MAT_VIDRO)
create_box("Corrimao_Cobre_Mez", (0.10, 25.9, 0.08), (-4.85, 13.5, ALTURA_MEZANINO + 1.32), MAT_COBRE_ROSADO)

# 3 Baías de exposição no mezanino superior
for i, by in enumerate([5.75, 13.25, 20.75]):
    create_box(f"Painel_Obra_Mez_{i+1}", (0.12, 4.2, 3.4), (-8.94, by, ALTURA_MEZANINO + 2.6), MAT_CALCÁRIO_MARFIM, bevel_width=0.01)

# --- Escada Reta de Acesso ao Mezanino (Fundo-Esquerda: Y = 26.5 a 33.2) ---
NUM_DEGRAUS = 22
largura_escada = 2.4
y_inicio_escada = 26.5
comprimento_escada = 6.6
passo_y = comprimento_escada / NUM_DEGRAUS
passo_z = ALTURA_MEZANINO / NUM_DEGRAUS

for d in range(NUM_DEGRAUS):
    dz = (d + 1) * passo_z
    dy = y_inicio_escada + d * passo_y + (passo_y / 2.0)
    create_box(
        f"Degrau_Escada_{d+1:02d}",
        (largura_escada, passo_y + 0.02, dz),
        (-7.7, dy, dz / 2.0),
        MAT_PISO_ARENITO
    )
# Patamar superior da escada conectando ao mezanino
create_box("Patamar_Escada", (4.2, 1.2, 0.45), (-6.9, 33.4, ALTURA_MEZANINO), MAT_CALCÁRIO_MARFIM)

# Porta de saída rente à parede em cobre rosado (canto fundo-esquerdo sob mezanino)
create_box("Porta_Saida_Cobre", (0.14, 2.2, 3.6), (-8.92, 31.8, 1.8), MAT_COBRE_ROSADO)

# --- Parede do Fundo (Y = 34.0) e Parede da Entrada (Y = 0.0) ---
create_box("Parede_Fundo", (18.4, 0.6, 13.0), (0.0, 34.3, 6.5), MAT_CALCÁRIO_MARFIM)
create_box("Parede_Entrada", (18.4, 0.6, 13.0), (0.0, -0.3, 6.5), MAT_CALCÁRIO_MARFIM)

# 2 Painéis monumentais na parede do fundo
create_box("Painel_Obra_Fundo_1", (3.6, 0.12, 4.2), (-2.4, 33.94, 3.0), MAT_CALCÁRIO_MARFIM, bevel_width=0.01)
create_box("Painel_Obra_Fundo_2", (3.6, 0.12, 4.2), (3.2, 33.94, 3.0), MAT_CALCÁRIO_MARFIM, bevel_width=0.01)
create_box("Sanca_Ambar_Fundo", (16.0, 0.08, 0.08), (0.0, 33.92, 0.08), MAT_LUZ_AMBAR)

# --- Parede Direita Envidraçada (Cortina de Vidro + Caixilhos Bronze) ---
create_box("Cortina_Vidro_Dir", (0.08, 34.0, 13.0), (9.0, 17.0, 6.5), MAT_VIDRO)
# Montantes verticais de bronze escuro a cada 3.4m
for i in range(11):
    my = i * 3.4
    create_box(f"Montante_Bronze_V_{i+1}", (0.22, 0.14, 13.0), (9.0, my, 6.5), MAT_BRONZE_ESCURO)
# Travessas horizontais de bronze
for hz in [0.1, 4.4, 8.8, 12.9]:
    create_box(f"Travessa_Bronze_H_{int(hz)}", (0.24, 34.0, 0.14), (9.0, 17.0, hz), MAT_BRONZE_ESCURO)

# Canaleta d'água interna (A Nascente) junto ao vidro direito (X = 7.7 a 8.85)
create_box("Borda_Cobre_Canal", (0.10, 33.4, 0.12), (7.65, 17.0, 0.06), MAT_COBRE_ROSADO)
create_box("Lamina_Agua_Interna", (1.20, 33.4, 0.05), (8.30, 17.0, 0.03), MAT_AGUA)

# --- Teto de Cedro-Mel com 3 Claraboias Profundas e Brises ---
# Forro perimetral ao redor das 3 claraboias (Y = 3..9, 14..20, 25..31)
create_box("Teto_Cedro_Esq", (6.2, 34.0, 0.5), (-6.1, 17.0, 13.25), MAT_CEDRO_MEL)
create_box("Teto_Cedro_Dir", (6.2, 34.0, 0.5), (6.1, 17.0, 13.25), MAT_CEDRO_MEL)

faixas_cheias_y = [(0.0, 3.5), (9.5, 14.5), (20.5, 25.5), (31.5, 34.0)]
for idx, (y0, y1) in enumerate(faixas_cheias_y):
    cy = (y0 + y1) / 2.0
    ly = y1 - y0
    create_box(f"Teto_Cedro_Faixa_{idx+1}", (6.0, ly, 0.5), (0.0, cy, 13.25), MAT_CEDRO_MEL)

# Poços das 3 claraboias e brises de cedro
claraboias_y = [6.5, 17.5, 28.5]
for idx, cy in enumerate(claraboias_y):
    # Caixa do poço de luz (1.6m de altura acima do teto)
    create_box(f"Claraboia_Parede_N_{idx+1}", (6.2, 0.25, 1.6), (0.0, cy + 3.0, 14.2), MAT_CEDRO_MEL)
    create_box(f"Claraboia_Parede_S_{idx+1}", (6.2, 0.25, 1.6), (0.0, cy - 3.0, 14.2), MAT_CEDRO_MEL)
    create_box(f"Claraboia_Parede_E_{idx+1}", (0.25, 6.2, 1.6), (-3.0, cy, 14.2), MAT_CEDRO_MEL)
    create_box(f"Claraboia_Parede_O_{idx+1}", (0.25, 6.2, 1.6), (3.0, cy, 14.2), MAT_CEDRO_MEL)
    # 7 Brises internos de cedro
    for b in range(-3, 4):
        create_box(f"Brise_Cedro_{idx+1}_{b+4}", (5.8, 0.12, 0.45), (0.0, cy + b * 0.78, 13.8), MAT_CEDRO_MEL)


# ==============================================================================
# 5. PÁTIO EXTERNO FECHADO (CLAUSTRO DA NASCENTE) E EXPOSITORES
# ==============================================================================
# Muros altos fechando o claustro externo (X = 9.2 a 19.0)
create_box("Claustro_Piso_Pedra", (10.0, 35.0, 0.4), (14.2, 17.0, -0.22), MAT_PISO_ARENITO)
create_box("Claustro_Muro_Fundo", (10.2, 0.6, 11.5), (14.2, 34.3, 5.75), MAT_CALCÁRIO_MARFIM)
create_box("Claustro_Muro_Direito", (0.6, 35.0, 11.5), (19.2, 17.0, 5.75), MAT_CALCÁRIO_MARFIM)
create_box("Claustro_Muro_Entrada", (10.2, 0.6, 11.5), (14.2, -0.3, 5.75), MAT_CALCÁRIO_MARFIM)

# Espelho d'água do claustro e bloco monolítico da nascente
create_box("Claustro_Espelho_Agua", (6.8, 28.0, 0.06), (13.2, 17.0, 0.01), MAT_AGUA)
create_box("Claustro_Fonte_Nascente", (2.2, 3.2, 0.85), (15.8, 21.0, 0.42), MAT_ARENITO_TERRACOTA, bevel_width=0.03)

# 3 Pedestais baixos museológicos (Arenito + Tampo de Cobre Rosado)
pedestais_pos = [(-2.6, 8.5), (4.6, 15.0), (4.6, 26.5)]
for i, (px, py) in enumerate(pedestais_pos):
    create_box(f"Pedestal_Base_{i+1}", (1.8, 1.8, 0.62), (px, py, 0.31), MAT_ARENITO_TERRACOTA, col_props, bevel_width=0.015)
    create_box(f"Pedestal_Tampo_{i+1}", (1.84, 1.84, 0.14), (px, py, 0.69), MAT_COBRE_ROSADO, col_props, bevel_width=0.01)

# 1 Banco minimalista de cedro-mel
create_box("Banco_Cedro_Assento", (1.1, 3.4, 0.14), (-2.6, 17.5, 0.44), MAT_CEDRO_MEL, col_props, bevel_width=0.015)
create_box("Banco_Cedro_Pe_1", (0.9, 0.25, 0.37), (-2.6, 16.2, 0.185), MAT_CEDRO_MEL, col_props)
create_box("Banco_Cedro_Pe_2", (0.9, 0.25, 0.37), (-2.6, 18.8, 0.185), MAT_CEDRO_MEL, col_props)


# ==============================================================================
# 6. MALHAS DE COLISÃO PARA THREE.JS / PRUMO (Prefixo COL_)
# ==============================================================================
create_box("COL_Piso_Terreo", (16.4, 33.6, 0.2), (-0.6, 17.0, -0.1), MAT_COLISAO, col_col)
create_box("COL_Piso_Mezanino", (4.0, 26.0, 0.2), (-6.8, 13.5, ALTURA_MEZANINO + 0.12), MAT_COLISAO, col_col)

# Rampa plana invisível sobre a escada (evita travamento em degraus no WASD)
rampa_mesh = bpy.data.meshes.new("COL_Rampa_Escada")
rampa_obj = bpy.data.objects.new("COL_Rampa_Escada", rampa_mesh)
col_col.objects.link(rampa_obj)
bm_r = bmesh.new()
v1 = bm_r.verts.new((-8.9, 26.5, 0.0))
v2 = bm_r.verts.new((-6.5, 26.5, 0.0))
v3 = bm_r.verts.new((-6.5, 33.1, ALTURA_MEZANINO + 0.22))
v4 = bm_r.verts.new((-8.9, 33.1, ALTURA_MEZANINO + 0.22))
bm_r.faces.new((v1, v2, v3, v4))
bm_r.to_mesh(rampa_mesh)
bm_r.free()
rampa_obj.data.materials.append(MAT_COLISAO)


# ==============================================================================
# 7. ILUMINAÇÃO ZENITAL E CÂMERA DE REFERÊNCIA (1.60m)
# ==============================================================================
for idx, cy in enumerate(claraboias_y):
    light_data = bpy.data.lights.new(name=f"Luz_Claraboia_{idx+1}", type='AREA')
    light_data.shape = 'SQUARE'
    light_data.size = 5.5
    light_data.energy = 1800.0
    light_data.color = (1.0, 0.94, 0.84)
    light_obj = bpy.data.objects.new(name=f"Luz_Claraboia_{idx+1}", object_data=light_data)
    col_lights.objects.link(light_obj)
    light_obj.location = (0.0, cy, 13.4)

cam_data = bpy.data.cameras.new("Camera_Entrada_160cm")
cam_data.lens = 24.0
cam_obj = bpy.data.objects.new("Camera_Entrada_160cm", cam_data)
col_lights.objects.link(cam_obj)
cam_obj.location = (0.2, 1.2, 1.60)
cam_obj.rotation_euler = (1.5708, 0.0, 0.0)
bpy.context.scene.camera = cam_obj

# Exportação automática para GLB
bpy.ops.export_scene.gltf(
    filepath=OUTPUT_GLB_PATH,
    export_format='GLB',
    export_apply=True
)
print(f"Sala 1 exportada com sucesso para: {OUTPUT_GLB_PATH}")

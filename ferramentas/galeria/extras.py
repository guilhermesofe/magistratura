import os as _os
R = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), "..", "..")).replace("\\", "/")   # pasta magistratura
D = R + "/acervo/galerias/constitucional/trabalho/"   # arquivos de trabalho (REGRAS.md: onde ficam os arquivos)
# extras da Galeria Constitucional: nomes nos portais, placa de Marbury (Pavilhão II), nicho com Júlio César (Pavilhão I)
import bpy, bmesh, math
PXO = -2.311 - (0.3616 * (6 + 1.81) + 0.027)   # face interna da parede oeste do Pavilhão II (antes -4,998)
from mathutils import Vector, Matrix
bpy.ops.wm.open_mainfile(filepath=D + "galeria-v3.blend")
col = bpy.data.collections["main"]
fixture_src = None
for o in bpy.data.objects:
    if o.name.endswith(".luminaria") and o.type == "MESH": fixture_src = o; break
def mat(nome, cor, metal=0.0, rug=0.5):
    m = bpy.data.materials.new(nome); m.use_nodes = True; p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*cor, 1); p.inputs["Metallic"].default_value = metal; p.inputs["Roughness"].default_value = rug; return m
ouro = mat("letras_ouro", (0.86, 0.62, 0.26), 1.0, 0.25)
FONTE = bpy.data.fonts.load("C:/Windows/Fonts/times.ttf")
def letreiro(nome, linhas, centro, normal, larg_max):
    # letras douradas em relevo (versal, espaçadas), coladas na parede, viradas para "normal"
    objs = []
    for i, (txt, alt) in enumerate(linhas):
        cu = bpy.data.curves.new(f"{nome}_{i}", "FONT"); cu.body = txt; cu.font = FONTE; cu.size = alt; cu.extrude = 0.004
        cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.space_character = 1.18
        ob = bpy.data.objects.new(f"{nome}_{i}", cu); col.objects.link(ob); ob.data.materials.append(ouro)
        bpy.context.view_layer.update()
        w = ob.dimensions.x
        if w > larg_max: cu.size = alt * larg_max / w
        objs.append(ob)
    dz = 0
    for i, ob in enumerate(objs):
        rot = Vector((0, 0, 1)).rotation_difference(normal).to_euler()   # face do texto (+z local) para a sala
        ob.rotation_mode = "XYZ"
        # texto em pé: girar +90° em x, depois virar para a normal
        ob.rotation_euler = (math.pi / 2, 0, math.atan2(normal.y, normal.x) + math.pi / 2)
        ob.location = centro + Vector((0, 0, -dz)) + normal * 0.006
        dz += linhas[i][1] * 1.55
    return objs
# terraço: laje contínua no lugar do antigo canteiro (fecha a fenda junto ao prédio), no nível do piso
bpy.ops.mesh.primitive_plane_add(size=1, location=((-8.15 + 11.8) / 2, (-9.76 + 6.3) / 2, -0.004)); laje = bpy.context.object
laje.scale = (11.8 + 8.15, 6.3 + 9.76, 1); laje.name = "terraco_laje"; bpy.ops.object.transform_apply(scale=True)
laje.data.materials.append(bpy.data.materials["concrete_floor.001"])
# Pavilhão I: sobre a boca do corredor de entrada (face +x, em x = 5,05, entre y -9,6 e -7,6): faixa de pedra + letras
bpy.ops.mesh.primitive_cube_add(size=1, location=(5.08, -8.6, 2.6)); lintel = bpy.context.object
lintel.scale = (0.08, 2.0, 0.5); lintel.name = "portal_1_verga"; lintel.data.materials.append(bpy.data.materials["concrete_procedural.walls"])
marmore_preto = bpy.data.materials.new("marmore_preto_placa"); marmore_preto.use_nodes = True
_mp = marmore_preto.node_tree; _tp = _mp.nodes.new("ShaderNodeTexImage")
_tp.image = bpy.data.images.load(R + "/public/modelos/superfícies/marmores/marmore-preto-4k.jpg")
_mp.links.new(_tp.outputs[0], _mp.nodes["Principled BSDF"].inputs["Base Color"]); _mp.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.18
def placa_portal(nome, img_arq, centro, normal, L=1.9):
    A = L / 4.0
    img = bpy.data.images.load(D + img_arq)
    m = bpy.data.materials.new(nome + "_mat"); m.use_nodes = True; nt = m.node_tree; pr = nt.nodes["Principled BSDF"]
    tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = img; nt.links.new(tx.outputs[0], pr.inputs["Base Color"])
    pr.inputs["Roughness"].default_value = 0.18   # mármore preto polido
    ni_ = bpy.data.images.load(D + img_arq.replace(".jpg", "-normal.png")); ni_.colorspace_settings.name = "Non-Color"
    tn_ = nt.nodes.new("ShaderNodeTexImage"); tn_.image = ni_; nm_ = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(tn_.outputs[0], nm_.inputs["Color"]); nt.links.new(nm_.outputs[0], pr.inputs["Normal"])
    bpy.ops.mesh.primitive_plane_add(size=1); p = bpy.context.object; p.name = nome
    p.scale = (L, A, 1); bpy.ops.object.transform_apply(scale=True)
    p.data.materials.append(m)
    for d in p.data.uv_layers.active.data: d.uv.x = 1 - d.uv.x   # texto na leitura certa
    # plano em pé, virado para "normal"
    p.rotation_mode = "XYZ"; p.rotation_euler = (math.pi / 2, 0, math.atan2(normal.y, normal.x) - math.pi / 2)
    p.location = centro + normal * 0.004
    # a própria pedra: laje de mármore preto de 3 cm, com quinas levemente chanfradas
    bpy.ops.mesh.primitive_cube_add(size=1); b = bpy.context.object; b.name = nome + "_base"
    b.scale = (L + 0.004, 0.03, A + 0.004); bpy.ops.object.transform_apply(scale=True)
    bv_ = b.modifiers.new("chanfro", "BEVEL"); bv_.width = 0.004; bv_.segments = 2; bpy.context.view_layer.objects.active = b; bpy.ops.object.modifier_apply(modifier="chanfro")
    b.rotation_mode = "XYZ"; b.rotation_euler = (0, 0, math.atan2(normal.y, normal.x) - math.pi / 2)
    b.location = centro - normal * 0.012
    b.data.materials.append(marmore_preto)
# Pavilhão I: na verga da entrada (face +x)
placa_portal("portal_1_placa", "placa-portal-1.jpg", Vector((5.125, -8.6, 2.62)), Vector((1, 0, 0)))
# Pavilhão II: sobre a porta nova
placa_portal("portal_2_placa", "placa-portal-2.jpg", Vector((-2.072, -6.8, 2.57)), Vector((1, 0, 0)), 1.6)
# Pavilhão III: sobre a passagem para o salão
placa_portal("portal_3_placa", "placa-portal-3.jpg", Vector((8.6, -3.13 + 0.018, 2.75)), Vector((0, 1, 0)), 2.4)   # parede sul do salão (a norte é do Guernica)
# Pavilhão III: sobre a passagem do Pavilhão I para o salão (face para o salão)
# Pavilhão II: sobre a porta nova (parede x = -2,086, face +x; vão de 2,30 m a 2,85 m)

# Placa de Marbury v. Madison: mármore gravado, no Pavilhão II, parede da porta (x = -2,311, face -x), à direita de quem entra
img = bpy.data.images.load(D + "marbury-parede.jpg")   # parede inteira de mármore branco com a gravação em ouro (marm/parede.cjs)
mm = bpy.data.materials.new("sculpture.400.marbury_marmore"); mm.use_nodes = True; nt = mm.node_tree; pr = nt.nodes["Principled BSDF"]
tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = img; nt.links.new(tx.outputs[0], pr.inputs["Base Color"]); pr.inputs["Roughness"].default_value = 0.22
# baixo-relevo: letras entalhadas e juntas pelo mapa de normais
nimg = bpy.data.images.load(D + "marbury-parede-normal.png"); nimg.colorspace_settings.name = "Non-Color"
tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = nimg; nmap = nt.nodes.new("ShaderNodeNormalMap"); nmap.inputs["Strength"].default_value = 1.0
nt.links.new(tn.outputs[0], nmap.inputs["Color"]); nt.links.new(nmap.outputs[0], pr.inputs["Normal"])
LP, AP = 2.687, 2.835
# parede do fundo do Pavilhão II (y = -9,6, face +y), no centro da parede
bpy.ops.mesh.primitive_cube_add(size=1, location=(-3.6545, -9.6 + 0.012, 0.015 + 2.835 / 2)); pl = bpy.context.object
pl.scale = (LP - 0.004, 0.024, AP - 0.004); pl.name = "sculpture.400.marbury"; bpy.ops.object.transform_apply(scale=True)
pl.data.materials.append(mm)
me = pl.data; uv = me.uv_layers.active.data
for p in me.polygons:
    for li in p.loop_indices:
        v = pl.matrix_world @ me.vertices[me.loops[li].vertex_index].co   # em coordenadas de mundo (a malha pode já ter a posição aplicada)
        uv[li].uv = (0.5 - (v.x + 3.6545) / LP, (v.z - 0.015) / AP) if p.normal.y > 0.5 else (0.02, 0.02)

# passagem Pavilhão II -> salão: tira o pedaço de parede do lado oeste da boca (x -4,99 a -4,10), abrindo toda a largura
# e também o batente do lado leste (x -2,31 a -2,05) e a verga: a passagem sobe até o pé-direito do Pavilhão II (2,85 m)
bpy.ops.mesh.primitive_cube_add(size=1, location=((-4.975 - 2.05) / 2, -3.34, 1.43)); cp_ = bpy.context.object
cp_.scale = (4.975 - 2.05, 0.58, 2.86)
# sem boolean (estragava as normais do resto da parede): corta com planos e apaga só as faces dentro da caixa
X0_, X1_, Y0_, Y1_, Z1_ = PXO + 0.023, -2.05, -3.63, -3.05, 2.86
for nome in ("walls.001", "walls.panels.001"):
    o = bpy.data.objects[nome]; bmw = bmesh.new(); bmw.from_mesh(o.data); mw_ = o.matrix_world; mi_ = mw_.inverted()
    for co, no in [((X0_, 0, 0), (1, 0, 0)), ((X1_, 0, 0), (1, 0, 0)), ((0, Y0_, 0), (0, 1, 0)), ((0, Y1_, 0), (0, 1, 0)), ((0, 0, Z1_), (0, 0, 1))]:
        pc = mi_ @ Vector(co); pn = (mi_.to_3x3().transposed().inverted() @ Vector(no)).normalized()
        bmesh.ops.bisect_plane(bmw, geom=list(bmw.verts) + list(bmw.edges) + list(bmw.faces), plane_co=pc, plane_no=pn)
    fora = [f for f in bmw.faces if (lambda c: X0_ - 0.005 < c.x < X1_ + 0.005 and Y0_ - 0.005 < c.y < Y1_ + 0.005 and 0.01 < c.z < Z1_ - 0.005)(mw_ @ f.calc_center_median())]
    bmesh.ops.delete(bmw, geom=fora, context="FACES"); bmw.to_mesh(o.data); bmw.free(); print("passagem social", nome, len(fora))
bpy.data.objects.remove(cp_)
# teto da passagem no pé-direito do Pavilhão II (fecha o miolo da verga cortada)
bpy.ops.mesh.primitive_cube_add(size=1, location=((PXO + 0.018 - 2.04) / 2, -3.36, 2.875)); tp_ = bpy.context.object
tp_.scale = (-PXO - 0.018 - 2.04, 0.62, 0.05); tp_.name = "passagem_social_teto"; bpy.ops.object.transform_apply(scale=True)
tp_.data.materials.append(bpy.data.materials["concrete_procedural.walls"])
# fecha as bordas cortadas: faces laterais da passagem e o piso
mfl_ = bpy.data.objects["floor_tiles"].active_material
for nome_, loc_, esc_, m_ in [("passagem_social_lado_o", (PXO + 0.013, -3.34, 1.43), (0.03, 0.62, 2.86), "concrete_procedural.walls"),
                              ("passagem_social_lado_l", ((-2.323 - 2.03) / 2, -3.34, 1.43), (2.323 - 2.03, 0.62, 2.86), "concrete_procedural.walls"),
                              ("passagem_social_piso", ((PXO - 2.03) / 2, -3.34, -0.0095), (-PXO - 2.03, 0.70, 0.02), None)]:
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc_); o_ = bpy.context.object; o_.name = nome_; o_.scale = esc_
    bpy.ops.object.transform_apply(scale=True); o_.data.materials.append(bpy.data.materials[m_] if m_ else mfl_)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.cube_project(cube_size=1.0); bpy.ops.object.mode_set(mode="OBJECT")

# Revestimento de mármore nas paredes laterais do Pavilhão II (mesmas placas da parede do Marbury), recortando as portas
img_r = bpy.data.images.load(D + "marbury-rev.jpg")
mr = bpy.data.materials.new("portal_marmore_marbury_rev"); mr.use_nodes = True; nr = mr.node_tree; prr = nr.nodes["Principled BSDF"]
txr = nr.nodes.new("ShaderNodeTexImage"); txr.image = img_r; nr.links.new(txr.outputs[0], prr.inputs["Base Color"]); prr.inputs["Roughness"].default_value = 0.22
dg0 = bpy.context.evaluated_depsgraph_get()
topo = 2.85
for zz in [i * 0.02 for i in range(60, 143)]:   # altura da porta lateral (y = -6,8)
    if s_ray := bpy.context.scene.ray_cast(dg0, Vector((-3.65, -6.8, zz)), Vector((1, 0, 0))):
        if s_ray[0] and s_ray[1].x < -2.2: topo = zz; break
print("porta lateral até", topo)
def reveste(nome, x, y0, y1, z0, z1, face):
    # em painéis de até 2,687 m (uma "folha" da textura), cada um com UV 0..1: sem repetição de UV, sem listras
    n_ = max(1, math.ceil((y1 - y0) / 2.687 - 1e-6)); passo = (y1 - y0) / n_
    for k_ in range(n_):
        a_, b_ = y0 + k_ * passo, y0 + (k_ + 1) * passo
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x + face * 0.006, (a_ + b_) / 2, (z0 + z1) / 2)); o = bpy.context.object
        o.scale = (0.012, b_ - a_, z1 - z0); o.name = f"{nome}_{k_}"; bpy.ops.object.transform_apply(scale=True); o.data.materials.append(mr)
        me = o.data; uvl = me.uv_layers.active.data
        for p in me.polygons:
            for li in p.loop_indices:
                v = o.matrix_world @ me.vertices[me.loops[li].vertex_index].co
                t_ = (v.y - a_) / 2.687 if face < 0 else (b_ - v.y) / 2.687
                uvl[li].uv = (t_, (v.z - 0.015) / 2.835)
reveste("portal_marmore_marbury_o", PXO, -9.6 + 0.024, -3.6, 0.015, 2.85, 1)
reveste("portal_marmore_marbury_l1", -2.311, -9.6 + 0.024, -7.35, 0.015, 2.85, -1)
reveste("portal_marmore_marbury_l2", -2.311, -6.15, -3.6, 0.015, 2.85, -1)
if topo < 2.84: reveste("portal_marmore_marbury_l3", -2.311, -7.35, -6.15, topo, 2.85, -1)

# Nicho no corredor do Pavilhão I (parede y = -7,6, face -y), com a coluna partida e o busto de Júlio César
NX, NW, NH, ND = 3.325, 1.72, 2.70, 0.90   # centrado na parede do corredor (x 1,60 a 5,05)   # porta da sala romana (atravessa a parede do corredor)
bpy.ops.mesh.primitive_cube_add(size=1, location=(NX, -7.6 + ND / 2 - 0.01, NH / 2 - 0.02)); corte = bpy.context.object
corte.scale = (NW, ND + 0.02, NH + 0.04)
for nome in []:   # sala de César retirada (pedido do usuário): a parede do corredor fica inteira, sem a abertura
    o = bpy.data.objects[nome]; m = o.modifiers.new("nicho", "BOOLEAN"); m.operation = "DIFFERENCE"; m.object = corte; m.solver = "EXACT"
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="nicho")
bpy.data.objects.remove(corte)
def importa(arq, nome):
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=arq)
    novos = [o for o in bpy.data.objects if o not in antes]; ms = [o for o in novos if o.type == "MESH"]
    for o in ms: o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix()
    for o in novos:
        if o.type != "MESH": bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active; ob.name = nome
    for c in ob.users_collection: c.objects.unlink(ob)
    col.objects.link(ob)
    vs = [v.co for v in ob.data.vertices]; mn = Vector([min(v[i] for v in vs) for i in range(3)]); mx = Vector([max(v[i] for v in vs) for i in range(3)])
    for v in ob.data.vertices: v.co -= Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))
    return ob, mx - mn
# sala romana no "dente" (recorte externo de 3 x 4 m entre o corredor e o salão): casca de concreto + escaneamento da sala romana dentro
RX0, RX1, RY0, RY1, RH = 1.895, 4.755, -7.30, -3.70, 2.85   # sala centrada na parede do corredor
# sem casca: a própria sala romana escaneada é a sala, com a boca encostada no corredor
ni, dn = importa(R + "/public/modelos/nichos/typical_roman_plasterwork_detail_arch.glb", "nicho_romano")
# sem redução de malha: a redução deixava a parede "estilhaçada"; fica o escaneamento completo
# a alcova escaneada está girada 38° e abre para +x: gira -52° (abertura para o corredor, -y), escala uniforme (sem distorcer o afresco)
ni.rotation_mode = "XYZ"; ni.rotation_euler = (0, 0, math.radians(38 + 90))
k = RH / dn.z; ni.scale = (k, k, k); ni.location = (0, 0, 0)
bpy.context.view_layer.update()
pw = [ni.matrix_world @ v.co for v in ni.data.vertices]
cxw = (min(p.x for p in pw) + max(p.x for p in pw)) / 2
ni.location = ((RX0 + RX1) / 2 - cxw, -7.62 - min(p.y for p in pw), -min(p.z for p in pw))   # a boca da sala encosta no corredor
bpy.context.view_layer.update()
pw = [ni.matrix_world @ v.co for v in ni.data.vertices]
AY0, AY1 = min(p.y for p in pw), max(p.y for p in pw)
print("alcova", round(max(p.x for p in pw) - min(p.x for p in pw), 2), "x", round(AY1 - AY0, 2), "fundo, altura", round(max(p.z for p in pw), 2))
# luz da sala: área quente suave no teto (incandescente, como o Pavilhão I)
la = bpy.data.lights.new("sala_romana_luz", "AREA"); la.energy = 260; la.size = 2.2; la.color = (1.0, 0.72, 0.45)
lo2 = bpy.data.objects.new("sala_romana_luz", la); col.objects.link(lo2); lo2.location = ((RX0+RX1)/2, (RY0+RY1)/2, RH - 0.05)
for p in ni.data.polygons: p.use_smooth = True
for mm in ni.data.materials:
    if mm and mm.use_nodes:
        for n in mm.node_tree.nodes:
            if n.bl_idname == "ShaderNodeBsdfPrincipled": n.inputs["Roughness"].default_value = 0.85
NX, NYC = (RX0+RX1)/2, (AY0 + AY1) / 2          # a coluna e o busto no fundo da sala, centralizados
col_, d = importa(D + "z-283bc8af/source/Middle Stone Pillar.glb", "stand.500")
s = 0.40 / max(d.x, d.y); col_.scale = (s, s, s); col_.location = (NX, NYC, 0)   # coluna proporcional ao busto (40 cm de diâmetro)
bu, db = importa(R + "/public/modelos/obras/pavilhao-1/julio-cesar-busto.glb", "sculpture.500")
sb = 0.68 / db.z; bu.scale = (sb, sb, sb)                                              # busto de 68 cm (escala real)
# o busto vai no centro do topo da coluna partida (não no centro da caixa dela)
bpy.context.view_layer.update(); mwc = col_.matrix_world
vt = [mwc @ v.co for v in col_.data.vertices]; zt = max(v.z for v in vt)
topo = [v for v in vt if v.z > zt - 0.04]
cxy = Vector((sum(v.x for v in topo) / len(topo), sum(v.y for v in topo) / len(topo)))
# coluna deslocada para o topo ficar no centro do nicho; o busto em cima, no centro
col_.location.x += NX - cxy.x; col_.location.y += NYC - cxy.y
bu.location = (NX, NYC, zt - 0.01)
print("busto", [round(v,2) for v in bu.location], [round(v,2) for v in bu.dimensions], "coluna", [round(v,2) for v in col_.dimensions])
print("topo da coluna", round(cxy.x, 3), round(cxy.y, 3), round(zt, 3))
# o busto olha para o corredor (-y): testa o lado do rosto pelo modelo (frente glTF = +y após importar)
bu.rotation_mode = "XYZ"; bu.rotation_euler = (0, 0, 0)   # testado: rotação 0 = rosto para o corredor
# acerta o giro pelo nariz: o ponto mais à frente (-y) da cabeça fica exatamente no eixo da coluna, olhando para o corredor
def nariz():
    bpy.context.view_layer.update(); mw_ = bu.matrix_world; vs_ = [mw_ @ v.co for v in bu.data.vertices]
    zt_ = max(v.z for v in vs_); cab = [v for v in vs_ if v.z > zt_ - 0.68 * 0.32]
    return min(cab, key=lambda v: v.y)
melhor = None
for g in range(-40, 41):
    bu.rotation_euler = (0, 0, math.radians(g * 0.5)); n_ = nariz()
    if melhor is None or abs(n_.x - bu.location.x) < melhor[0]: melhor = (abs(n_.x - bu.location.x), g * 0.5)
bu.rotation_euler = (0, 0, math.radians(melhor[1])); n_ = nariz()
bu.location.x += NX - n_.x
print("busto giro", melhor[1], "nariz", round(nariz().x, 3), "eixo", round(NX, 3))
# spot do nicho: incandescente, do teto do corredor, à frente
luz = bpy.data.lights.new("spot_obra_cesar", "SPOT"); luz.energy = 700; luz.color = (1.0, 0.66, 0.36); luz.spot_size = math.radians(40); luz.spot_blend = 0.35; luz.shadow_soft_size = 0.04
lo = bpy.data.objects.new("spot_obra_cesar", luz); col.objects.link(lo); lo.location = (NX, -6.3, 2.6)
lo.rotation_euler = (Vector((NX, NYC, 1.0)) - lo.location).to_track_quat("-Z", "Y").to_euler()
# spot da placa de Marbury (branco), do teto do Pavilhão II
lz = bpy.data.lights.new("spot_obra_marbury", "SPOT"); lz.energy = 80; lz.color = (1.0, 0.95, 0.86); lz.spot_size = math.radians(75); lz.spot_blend = 0.8
lm = bpy.data.objects.new("spot_obra_marbury", lz); col.objects.link(lm); lm.location = (-3.65, -8.3, 2.62)
lm.rotation_euler = (Vector((-3.65, -9.58, 1.55)) - lm.location).to_track_quat("-Z", "Y").to_euler()
t = bpy.data.objects.get("sculpture.300")
if t:
    mm2 = bpy.data.materials.new("sculpture.300.marmore"); mm2.use_nodes = True; p2 = mm2.node_tree.nodes["Principled BSDF"]
    p2.inputs["Base Color"].default_value = (0.84, 0.79, 0.70, 1); p2.inputs["Roughness"].default_value = 0.45
    t.data.materials.clear(); t.data.materials.append(mm2)
# arco triunfal romano emoldurando a boca da sala romana (de frente para o corredor)
ar, da = importa(R + "/public/modelos/arcos/roman_arch.glb", "portal_arco_romano")
# o escaneamento do arco está girado 21°: endireita, escala uniforme para 2,84 m de altura
k = 2.84 / da.z
ar.rotation_mode = "XYZ"; ar.rotation_euler = (0, 0, math.radians(21)); ar.scale = (k, k, k); ar.location = (0, 0, 0)
bpy.context.view_layer.update()
pw = [ar.matrix_world @ v.co for v in ar.data.vertices]
zmin = min(p.z for p in pw); alto = [p for p in pw if p.z > zmin + 0.3]
cx = (min(p.x for p in alto) + max(p.x for p in alto)) / 2
# frente do arco 22 cm para fora da parede do corredor (y = -7,6), centralizado na boca da sala
ar.location = (NX - cx, -7.82 - min(p.y for p in alto), -zmin)
bpy.context.view_layer.update()
pw = [ar.matrix_world @ v.co for v in ar.data.vertices]
# tira toda a laje de chão do escaneamento (amarela), na frente, entre e em volta dos pilares; ficam só os pilares e o arco
bpy.context.view_layer.update(); mwa = ar.matrix_world
vs_a = [mwa @ v.co for v in ar.data.vertices]
pl = [p for p in vs_a if 0.30 < p.z < 0.55]
esq = [p for p in pl if p.x < NX]; dir_ = [p for p in pl if p.x >= NX]
caixas = [(min(p.x for p in g) - 0.03, max(p.x for p in g) + 0.03, min(p.y for p in g) - 0.03, max(p.y for p in g) + 0.03) for g in (esq, dir_)]
dentro = lambda c: any(x0 < c.x < x1 and y0 < c.y < y1 for x0, x1, y0, y1 in caixas)
meio = [p for p in vs_a if 0.8 < p.z < 1.2]; vao = min(abs(p.x - NX) for p in meio)
bma = bmesh.new(); bma.from_mesh(ar.data)
chao = [f for f in bma.faces if (lambda c: c.z < 0.16 or (c.z < 0.30 and not dentro(c)))(mwa @ f.calc_center_median())]
bmesh.ops.delete(bma, geom=chao, context="FACES"); bma.to_mesh(ar.data); bma.free()
zmin_ = min((mwa @ v.co).z for v in ar.data.vertices)
ar.location.z -= zmin_ - 0.002   # sem a laje, o pilar desce até o piso
bmn = bmesh.new(); bmn.from_mesh(ni.data); mwn = ni.matrix_world
baixo_ = [f for f in bmn.faces if (mwn @ f.calc_center_median()).z < 0.07]
bmesh.ops.delete(bmn, geom=baixo_, context="FACES"); bmn.to_mesh(ni.data); bmn.free()
mpd = bpy.data.materials.new("portal_piso_romano"); mpd.use_nodes = True; tpd = mpd.node_tree.nodes.new("ShaderNodeTexImage")
tpd.image = bpy.data.images.load(R + "/public/modelos/superfícies/marmores/marmore-cinza-2k.jpg")
mpd.node_tree.links.new(tpd.outputs[0], mpd.node_tree.nodes["Principled BSDF"].inputs["Base Color"]); mpd.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.4
def bloco_pedra(nome, x0, x1, y0, y1, z0, z1, uvt):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o = bpy.context.object
    o.scale = (x1 - x0, y1 - y0, z1 - z0); o.name = nome; bpy.ops.object.transform_apply(scale=True); o.data.materials.append(mpd)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.cube_project(cube_size=uvt); bpy.ops.object.mode_set(mode="OBJECT")
bloco_pedra("portal_piso_romano", RX0 - 0.1, RX1 + 0.1, -7.62, -3.6, 0.0, 0.012, 1.6)
for i_, (x0, x1, y0, y1) in enumerate(caixas):
    bloco_pedra(f"portal_plinto_{i_}", x0 - 0.04, x1 + 0.04, y0 - 0.04, y1 + 0.04, 0.0, 0.34, 0.9)   # plinto cobre o pé irregular do escaneamento
print("arco: vão", round(2 * vao, 2), "chão removido", len(chao), "pilares", [[round(v,2) for v in c] for c in caixas], "zmin", round(zmin_,3))
print("arco x", round(min(p.x for p in pw), 2), round(max(p.x for p in pw), 2), "y", round(min(p.y for p in pw), 2), round(max(p.y for p in pw), 2))
# Joseph Chinard: baixo-relevo da Liberdade e da Igualdade (Pavilhão II), na parede leste de mármore, de frente para a Liberdade de Delacroix
ch, dch = importa(R + "/public/modelos/obras/pavilhao-2/joseph_chinard.glb", "sculpture.600.tela")
ch.rotation_mode = "XYZ"; ch.rotation_euler = (0, 0, math.radians(-90))   # a frente do escaneamento (-y) passa a olhar para -x (para dentro da sala)
bpy.context.view_layer.update()
pw = [ch.matrix_world @ v.co for v in ch.data.vertices]
ch.location = (-2.323 - max(p.x for p in pw) - 0.002, -4.875 - (min(p.y for p in pw) + max(p.y for p in pw)) / 2, 1.50 - (min(p.z for p in pw) + max(p.z for p in pw)) / 2)
bpy.context.view_layer.update()
# endireita (o escaneamento vem levemente girado) e tira a borda cinza/sombra do fundo
import numpy as np
bpy.context.view_layer.update(); mwch = ch.matrix_world
P = np.array([tuple(mwch @ v.co) for v in ch.data.vertices])
fr = P[P[:, 0] < P[:, 0].min() + 0.02]   # pontos da face da frente (x mínimo: a frente olha -x)
if len(fr) > 50:
    ang = math.atan2(*np.polyfit(fr[:, 1], fr[:, 2], 1)[:1], 1) if False else 0
# giro no plano da parede: alinha a base (LIBERTÉ/ÉGALITÉ) na horizontal pelas bordas de baixo
yy, zz = P[:, 1], P[:, 2]
baixo = P[zz < zz.min() + 0.03]
if len(baixo) > 20:
    inc = np.polyfit(baixo[:, 1], baixo[:, 2], 1)[0]
    ch.rotation_euler.x += math.atan(inc)   # rotação em torno do eixo x (normal da parede)
    bpy.context.view_layer.update()
mwch = ch.matrix_world; P = np.array([tuple(mwch @ v.co) for v in ch.data.vertices])
fundo = P[:, 0].max()
bmc = bmesh.new(); bmc.from_mesh(ch.data)
cinza = [f for f in bmc.faces if (mwch @ f.calc_center_median()).x > fundo - 0.012]
bmesh.ops.delete(bmc, geom=cinza, context="FACES")
# bordas laterais cinzas do escaneamento: fica só o que olha para a sala (-x) ou quase
bmc.normal_update(); ld_ = [f for f in bmc.faces if (mwch.to_3x3() @ f.normal).x > -0.25 and (mwch @ f.calc_center_median()).x > P[:, 0].min() + 0.025]
bmesh.ops.delete(bmc, geom=ld_, context="FACES"); bmc.to_mesh(ch.data); bmc.free(); print("chinard bordas", len(ld_))
print("chinard: inclinação", round(math.degrees(math.atan(inc)) if len(baixo) > 20 else 0, 2), "faces de fundo removidas", len(cinza))
lz = bpy.data.lights.new("spot_obra_chinard", "SPOT"); lz.energy = 70; lz.color = (1.0, 0.95, 0.86); lz.spot_size = math.radians(48); lz.spot_blend = 0.7
lc = bpy.data.objects.new("spot_obra_chinard", lz); col.objects.link(lc); lc.location = (-3.65, -4.875, 2.62)
lc.rotation_euler = (Vector((-2.33, -4.875, 1.5)) - lc.location).to_track_quat("-Z", "Y").to_euler()
pw = [ch.matrix_world @ v.co for v in ch.data.vertices]
print("chinard", [round(min(p[i] for p in pw), 2) for i in range(3)], [round(max(p[i] for p in pw), 2) for i in range(3)])
# ---------- Pavilhão I: vitrine da Magna Charta (1215) com o Grande Selo de João Sem Terra ----------
# vitrine pequena: pedestal de madeira (Museum Plinthe da pasta de pedestais) + caixa de vidro em cima
VX, VY, PZ = 1.6 - 0.40 - 0.03, -5.55, 0.95
antes_ = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=R + "/public/modelos/pedestais/pedestais-variados.glb")
nov_ = [o for o in bpy.data.objects if o not in antes_]
pl_ = [o for o in nov_ if o.type == "MESH" and o.name in ("Object_4", "Object_5")]
for o in nov_:
    if o not in pl_: bpy.data.objects.remove(o)
for o in pl_:
    o.data = o.data.copy(); o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix()
    for v in o.data.vertices: v.co = Vector((VX + (v.co.x - 0.0) * 0.80 / 1.45, VY + (v.co.y - 2.1) * 0.90 / 1.45, (v.co.z - 0.01) * PZ / 1.86))
    o.name = "vitrine_pedestal"
    for c_ in o.users_collection: c_.objects.unlink(o)
    col.objects.link(o)
gm2 = bpy.data.materials.new("glass_vitrine"); gm2.use_nodes = True; gb = gm2.node_tree.nodes["Principled BSDF"]
gb.inputs["Transmission Weight"].default_value = 1; gb.inputs["Roughness"].default_value = 0.02
bpy.ops.mesh.primitive_cube_add(size=1, location=(VX, VY, PZ + 0.36)); vg = bpy.context.object; vg.name = "glass_vitrine_magna_charta"
vg.scale = (0.66, 0.76, 0.72); bpy.ops.object.transform_apply(scale=True); vg.data.materials.append(gm2)
# pedestal de veludo dentro da vitrine e um cavalete de madeira escura com latão, que segura a carta inclinada 18° (de frente para a sala)
mv = bpy.data.materials.new("veludo_vitrine"); mv.use_nodes = True; bv = mv.node_tree.nodes["Principled BSDF"]
bv.inputs["Base Color"].default_value = (0.04, 0.06, 0.11, 1); bv.inputs["Roughness"].default_value = 0.95
bv.inputs["Sheen Weight"].default_value = 0.6
def madeira_nobre(nome):
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt_ = m.node_tree; p_ = nt_.nodes["Principled BSDF"]
    W_ = R + "/public/modelos/superfícies/madeiras/"
    t1 = nt_.nodes.new("ShaderNodeTexImage"); t1.image = bpy.data.images.load(W_ + "madeira-nobre-escura-2k.jpg"); nt_.links.new(t1.outputs[0], p_.inputs["Base Color"])
    t2 = nt_.nodes.new("ShaderNodeTexImage"); t2.image = bpy.data.images.load(W_ + "madeira-nobre-escura-normal-2k.jpg"); t2.image.colorspace_settings.name = "Non-Color"
    nn = nt_.nodes.new("ShaderNodeNormalMap"); nt_.links.new(t2.outputs[0], nn.inputs["Color"]); nt_.links.new(nn.outputs[0], p_.inputs["Normal"])
    p_.inputs["Roughness"].default_value = 0.28; p_.inputs["Coat Weight"].default_value = 0.5   # verniz
    return m
def projeta_uv(o, tam):
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.cube_project(cube_size=tam); bpy.ops.object.mode_set(mode="OBJECT")
mmad = madeira_nobre("cavalete_madeira")
mlat = bpy.data.materials.new("cavalete_latao"); mlat.use_nodes = True; bl_ = mlat.node_tree.nodes["Principled BSDF"]
bl_.inputs["Base Color"].default_value = (0.78, 0.6, 0.3, 1); bl_.inputs["Metallic"].default_value = 1.0; bl_.inputs["Roughness"].default_value = 0.3
def bloco(nome, loc, esc, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.name = nome; o.scale = esc
    bpy.ops.object.transform_apply(scale=True, rotation=True); o.data.materials.append(mat)
    bv_ = o.modifiers.new("chanfro", "BEVEL"); bv_.width = min(min(esc) * 0.25, 0.006); bv_.segments = 3
    bpy.ops.object.modifier_apply(modifier="chanfro")
    if mat is mmad: projeta_uv(o, 0.6)
    return o
# cavalete simples (modelo enviado), virado para a sala; a carta vai sobre a tela dele
antes_ = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=R + "/public/modelos/vitrines/cavalete-simples.glb")
cv_ = [o for o in bpy.data.objects if o not in antes_ and o.type == "MESH"][0]
for o in [o for o in bpy.data.objects if o not in antes_ and o is not cv_]: bpy.data.objects.remove(o)
cv_.data.transform(cv_.matrix_world); cv_.parent = None; cv_.matrix_world = Matrix(); cv_.name = "cavalete_vitrine"
kc = 0.62 / 1.95
cv_.data.transform(Matrix.Rotation(math.pi, 4, "Z") @ Matrix.Scale(kc, 4))
vsc = [v.co for v in cv_.data.vertices]
desl = Vector((VX - (min(v.x for v in vsc) + max(v.x for v in vsc)) / 2, VY - (min(v.y for v in vsc) + max(v.y for v in vsc)) / 2, PZ - min(v.z for v in vsc)))
cv_.data.transform(Matrix.Translation(desl))
for c_ in cv_.users_collection: c_.objects.unlink(cv_)
col.objects.link(cv_)
frente_ = [p for p in cv_.data.polygons if p.normal.x < -0.9 and p.area > 0.02]
fv = [cv_.data.vertices[i].co for p in frente_ for i in p.vertices]
TIL = math.atan2(abs(frente_[0].normal.z), abs(frente_[0].normal.x))
bz_ = min(v.z for v in fv); BZ = bz_ + 0.01; BX = min(v.x for v in fv if v.z < bz_ + 0.02) - 0.004
larg_ = max(v.y for v in fv) - min(v.y for v in fv)
CW_ = min(0.51, larg_ * 0.96); CH_ = CW_ * 2 / 3
# tira a tela pintada do cavalete (a carta ocupa o lugar dela)
xs_ = [v.x for v in fv]; ys_ = [v.y for v in fv]; zs_ = [v.z for v in fv]
bmv = bmesh.new(); bmv.from_mesh(cv_.data)
tela_ = [f for f in bmv.faces if all(min(xs_) - 0.03 < v.co.x < max(xs_) + 0.05 and min(ys_) - 0.025 < v.co.y < max(ys_) + 0.025 and min(zs_) - 0.005 < v.co.z < max(zs_) + 0.005 for v in f.verts)]
bmesh.ops.delete(bmv, geom=tela_, context="FACES"); bmv.to_mesh(cv_.data); bmv.free(); print("tela do cavalete removida", len(tela_))
print("cavalete: inclinação", round(math.degrees(TIL), 1), "tela", round(larg_, 2), "carta", round(CW_, 2), "x", round(CH_, 2))
# a carta: pergaminho de 66 x 44 cm, apoiada no cavalete
img_mc = bpy.data.images.load(R + "/public/modelos/obras/pavilhao-1/magna-carta-1215.jpg")
mmc = bpy.data.materials.new("sculpture.700.pergaminho"); mmc.use_nodes = True; nmc = mmc.node_tree; pmc = nmc.nodes["Principled BSDF"]
tmc = nmc.nodes.new("ShaderNodeTexImage"); tmc.image = img_mc; nmc.links.new(tmc.outputs[0], pmc.inputs["Base Color"]); pmc.inputs["Roughness"].default_value = 0.8
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0)); mc = bpy.context.object; mc.name = "sculpture.700.tela"
me_ = mc.data
for v in me_.vertices:   # plano local: x = largura (ao longo de y no mundo), y = altura
    u, h = v.co.x * CW_, (v.co.y + 0.5) * CH_
    v.co = Vector((BX + h * math.sin(TIL), VY - u, BZ + h * math.cos(TIL)))
me_.update(); mc.data.materials.append(mmc)
uvm = mc.data.uv_layers.active.data
for p in mc.data.polygons:
    if p.normal.x > 0: p.flip()
for p in mc.data.polygons:
    for li in p.loop_indices:
        v = mc.data.vertices[mc.data.loops[li].vertex_index].co
        uvm[li].uv = (0.5 - (v.y - VY) / CW_, (v.z - BZ) / (CH_ * math.cos(TIL)))
mc.data.update()
# o Grande Selo: cera vermelha, 10 cm, pendurado na borda de baixo da carta, à frente do apoio, por cordões de seda
msl = bpy.data.materials.new("sculpture.700.selo"); msl.use_nodes = True; nsl = msl.node_tree; psl = nsl.nodes["Principled BSDF"]
tsl = nsl.nodes.new("ShaderNodeTexImage"); tsl.image = bpy.data.images.load(D + "selo-cor.jpg"); nsl.links.new(tsl.outputs[0], psl.inputs["Base Color"])
nimg2 = bpy.data.images.load(D + "selo-normal.png"); nimg2.colorspace_settings.name = "Non-Color"
tsn = nsl.nodes.new("ShaderNodeTexImage"); tsn.image = nimg2; nm2 = nsl.nodes.new("ShaderNodeNormalMap"); nm2.inputs["Strength"].default_value = 1.2
nsl.links.new(tsn.outputs[0], nm2.inputs["Color"]); nsl.links.new(nm2.outputs[0], psl.inputs["Normal"]); psl.inputs["Roughness"].default_value = 0.45
SZ, SX = BZ - 0.08, BX - 0.05
bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.05, depth=0.014, location=(SX, VY, SZ), rotation=(0, math.radians(90), 0))
sl = bpy.context.object; sl.name = "sculpture.700.selo"; bpy.ops.object.transform_apply(rotation=True); sl.data.materials.append(msl)
uvs = sl.data.uv_layers.active.data
for p in sl.data.polygons:
    for li in p.loop_indices:
        v = sl.matrix_world @ sl.data.vertices[sl.data.loops[li].vertex_index].co
        uvs[li].uv = (0.5 - (v.y - VY) / 0.1 * 0.86, 0.43 + (v.z - SZ) / 0.1 * 0.86) if abs(p.normal.x) > 0.5 else (0.08, 0.5)
mcd = bpy.data.materials.new("cordao_seda"); mcd.use_nodes = True; mcd.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.35, 0.03, 0.04, 1)
for dy in (-0.012, 0.012):   # cordão: da borda da carta, passando à frente do apoio, até o selo
    p0, p1 = Vector((BX + 0.004, VY + dy, BZ + 0.01)), Vector((SX, VY + dy, SZ + 0.045))
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.0025, depth=(p1 - p0).length, location=(p0 + p1) / 2); cd = bpy.context.object
    cd.rotation_mode = "QUATERNION"; cd.rotation_quaternion = (p1 - p0).to_track_quat("Z", "Y"); cd.name = "vitrine_cordao"; cd.data.materials.append(mcd)
lz = bpy.data.lights.new("spot_obra_magna", "SPOT"); lz.energy = 60; lz.color = (1.0, 0.82, 0.6); lz.spot_size = math.radians(40); lz.spot_blend = 0.7
lmc = bpy.data.objects.new("spot_obra_magna", lz); col.objects.link(lmc); lmc.location = (VX - 1.2, VY, 2.6)
lvi = bpy.data.lights.new("luz_vitrine_magna", "AREA"); lvi.energy = 6; lvi.size = 0.45; lvi.color = (1.0, 0.88, 0.7)
ovi = bpy.data.objects.new("luz_vitrine_magna", lvi); col.objects.link(ovi); ovi.location = (VX, VY, PZ + 0.70)   # luz discreta no teto da vitrine
lmc.rotation_euler = (Vector((BX, VY, BZ + 0.1)) - lmc.location).to_track_quat("-Z", "Y").to_euler()
# ---------- Pavilhão II: bandeira dos EUA no mastro, no canto ao lado da parede de Marbury ----------
fl_antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=R + "/public/modelos/obras/pavilhao-2/flag_of_the_usa.glb")
fls = [o for o in bpy.data.objects if o not in fl_antes and o.type == "MESH"]
mmast = madeira_nobre("mastro_madeira")
for o in fls:
    o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix()
    if o.data.materials and o.data.materials[0].name.split("-")[0] in ("Material.002", "Material.003"):   # mastro, base e ponteira: madeira nobre no lugar do dourado
        o.data.materials[0] = mmast; projeta_uv(o, 0.35)
    if len(o.data.polygons) > 20000:
        dm = o.modifiers.new("dec", "DECIMATE"); dm.ratio = 0.22
        bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="dec")
for o in [o for o in bpy.data.objects if o not in fl_antes and o.type != "MESH"]: bpy.data.objects.remove(o)
bpy.ops.object.select_all(action="DESELECT")
for o in fls: o.select_set(True)
bpy.context.view_layer.objects.active = fls[0]; bpy.ops.object.join(); fg = bpy.context.object; fg.name = "portal_bandeira_eua"   # decoração (não é obra): sem placa, não assada
kf = 2.70 / 6.52; fg.scale = (kf, kf, kf); bpy.ops.object.transform_apply(scale=True)
pw = [fg.matrix_world @ v.co for v in fg.data.vertices]
fg.rotation_euler = (0, 0, math.radians(45)); bpy.context.view_layer.update()
pw = [fg.matrix_world @ v.co for v in fg.data.vertices]
fg.location = (-4.55 - (min(p.x for p in pw) + max(p.x for p in pw)) / 2 + 0.0, -9.05 - (min(p.y for p in pw) + max(p.y for p in pw)) / 2, 0.0 - min(p.z for p in pw))
print("bandeira tri", len(fg.data.polygons))
# fecha o recorte externo da sala romana: parede leste e teto de concreto (por fora ninguém vê a sala escaneada)
mwc_ = bpy.data.materials["concrete_procedural.walls"]
for nome_, loc_, esc_ in [("dente_parede_leste", (5.05 + 0.15, -5.375, 1.65), (0.3, 3.55 + 0.3, 3.3)),
                          ("dente_teto", ((2.05 + 5.35) / 2, -5.375, 3.15), (5.35 - 2.05, 3.55 + 0.3, 0.3))]:
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc_); o_ = bpy.context.object; o_.name = nome_; o_.scale = esc_
    bpy.ops.object.transform_apply(scale=True); o_.data.materials.append(mwc_)
# ---------- Pavilhão III: Guernica, A Pátria-Mãe Chama e o Memorial Soviético ----------
P3 = R + "/public/modelos/obras/pavilhao-3/"
def obra3(arq, nome, alt, dec, giro, centro, prof=None):
    o_, d_ = importa(arq, nome)
    bmx = bmesh.new(); bmx.from_mesh(o_.data); bmesh.ops.remove_doubles(bmx, verts=bmx.verts, dist=d_.length * 1e-5); bmx.to_mesh(o_.data); bmx.free()   # junta os pontos soltos do escaneamento
    if dec < 1:
        m_ = o_.modifiers.new("dec", "DECIMATE"); m_.ratio = dec
        bpy.ops.object.select_all(action="DESELECT"); o_.select_set(True); bpy.context.view_layer.objects.active = o_; bpy.ops.object.modifier_apply(modifier="dec")
    k_ = alt / d_.z; o_.scale = (k_, (prof / d_.y) if prof else k_, k_)
    o_.rotation_mode = "XYZ"; o_.rotation_euler = (0, 0, math.radians(giro)); o_.location = (0, 0, 0)
    bpy.context.view_layer.update(); pw_ = [o_.matrix_world @ v.co for v in o_.data.vertices]
    o_.location = (centro[0] - (min(p.x for p in pw_) + max(p.x for p in pw_)) / 2, centro[1] - (min(p.y for p in pw_) + max(p.y for p in pw_)) / 2, centro[2] - min(p.z for p in pw_))
    bpy.context.view_layer.update(); pw_ = [o_.matrix_world @ v.co for v in o_.data.vertices]
    print(nome, [round(min(p[i] for p in pw_), 2) for i in range(3)], [round(max(p[i] for p in pw_), 2) for i in range(3)], len(o_.data.polygons))
    return o_
# 27/11: o Guernica saiu (pedido do usuário). No lugar dele, junto à parede norte do salão: uma Pátria-Mãe pequena, em concreto
# gasto (manchas de umidade, escorridos, bordas mais claras e poros), dentro de uma vitrine de vidro sobre pedestal escuro.
VMX, VMY, VPZ, VAL = 6.75, 3.13 - 0.62, 0.964, 1.18          # centro, altura do pedestal, altura da estatueta
# vitrine alta de museu do projeto (public/modelos/vitrines/vitrine.glb, em mm): sem o busto de exemplo; pedestal interno a 0,964 m
_an = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=R + "/public/modelos/vitrines/vitrine.glb")
_nv = [o for o in bpy.data.objects if o not in _an]
for o in [o for o in _nv if o.type == "MESH" and o.name in ("Object_38", "Object_39", "Object_40", "Object_41", "Object_42")]: bpy.data.objects.remove(o)
_nv = [o for o in bpy.data.objects if o not in _an]
_rz = [o for o in _nv if o.parent is None]
for o in _rz: o.scale = (o.scale[0] * 0.001, o.scale[1] * 0.001, o.scale[2] * 0.001)
bpy.context.view_layer.update()
_cs = [o.matrix_world @ Vector(c) for o in _nv if o.type == "MESH" for c in o.bound_box]
_dx = VMX - (min(c.x for c in _cs) + max(c.x for c in _cs)) / 2; _dy = VMY - (min(c.y for c in _cs) + max(c.y for c in _cs)) / 2; _dz = -min(c.z for c in _cs)
for o in _rz: o.location = (o.location[0] + _dx, o.location[1] + _dy, o.location[2] + _dz)
for o in _nv:
    if o.type == "MESH": o.name = "vitrine_patria_" + o.name
VPZ = 0.964
# concreto gasto
_mcg = bpy.data.materials.new("sculpture.800.concreto_gasto"); _mcg.use_nodes = True; _n = _mcg.node_tree; _pc = _n.nodes["Principled BSDF"]
_co_ = _n.nodes.new("ShaderNodeTexCoord"); _nz = _n.nodes.new("ShaderNodeTexNoise"); _nz.inputs["Scale"].default_value = 35; _nz.inputs["Detail"].default_value = 12
_mz = _n.nodes.new("ShaderNodeTexNoise"); _mz.inputs["Scale"].default_value = 4; _mz.inputs["Detail"].default_value = 6
_rp = _n.nodes.new("ShaderNodeValToRGB"); _rp.color_ramp.elements[0].color = (0.30, 0.29, 0.27, 1); _rp.color_ramp.elements[1].color = (0.66, 0.64, 0.60, 1)
_rm = _n.nodes.new("ShaderNodeValToRGB"); _rm.color_ramp.elements[0].position = 0.45; _rm.color_ramp.elements[0].color = (0.62, 0.60, 0.55, 1)
_rm.color_ramp.elements[1].position = 0.62; _rm.color_ramp.elements[1].color = (0.36, 0.34, 0.30, 1)          # manchas de umidade
_mx = _n.nodes.new("ShaderNodeMix"); _mx.data_type = "RGBA"; _mx.blend_type = "MULTIPLY"; _mx.inputs[0].default_value = 0.85
_ao = _n.nodes.new("ShaderNodeAmbientOcclusion"); _ao.inputs["Distance"].default_value = 0.03                   # sujeira nas dobras
_ma = _n.nodes.new("ShaderNodeMix"); _ma.data_type = "RGBA"; _ma.blend_type = "MULTIPLY"; _ma.inputs[0].default_value = 0.7
_bp = _n.nodes.new("ShaderNodeBump"); _bp.inputs["Strength"].default_value = 0.9; _bp.inputs["Distance"].default_value = 0.004
# textura de concreto moldado: grão fino + poros (voronoi) + marcas grossas; fosco, sem brilho
_gr = _n.nodes.new("ShaderNodeTexNoise"); _gr.inputs["Scale"].default_value = 260; _gr.inputs["Detail"].default_value = 15; _gr.inputs["Roughness"].default_value = 0.75
_vo = _n.nodes.new("ShaderNodeTexVoronoi"); _vo.feature = "F1"; _vo.inputs["Scale"].default_value = 90
_vr = _n.nodes.new("ShaderNodeMapRange"); _vr.inputs[1].default_value = 0.0; _vr.inputs[2].default_value = 0.06; _vr.inputs[3].default_value = -1.0; _vr.inputs[4].default_value = 0.0
_ad = _n.nodes.new("ShaderNodeMath"); _ad.operation = "ADD"; _ad2 = _n.nodes.new("ShaderNodeMath"); _ad2.operation = "MULTIPLY_ADD"; _ad2.inputs[1].default_value = 0.6
L = _n.links.new
L(_co_.outputs["Object"], _nz.inputs["Vector"]); L(_co_.outputs["Object"], _mz.inputs["Vector"]); L(_co_.outputs["Object"], _gr.inputs["Vector"]); L(_co_.outputs["Object"], _vo.inputs["Vector"])
L(_nz.outputs["Fac"], _rp.inputs["Fac"]); L(_mz.outputs["Fac"], _rm.inputs["Fac"])
L(_rp.outputs["Color"], _mx.inputs[6]); L(_rm.outputs["Color"], _mx.inputs[7])
L(_mx.outputs[2], _ma.inputs[6]); L(_ao.outputs["Color"], _ma.inputs[7]); L(_ma.outputs[2], _pc.inputs["Base Color"])
L(_vo.outputs["Distance"], _vr.inputs[0]); L(_gr.outputs["Fac"], _ad.inputs[0]); L(_vr.outputs[0], _ad.inputs[1])
L(_nz.outputs["Fac"], _ad2.inputs[0]); L(_ad.outputs[0], _ad2.inputs[2]); L(_ad2.outputs[0], _bp.inputs["Height"]); L(_bp.outputs["Normal"], _pc.inputs["Normal"])
_pc.inputs["Roughness"].default_value = 1.0; _pc.inputs["Specular IOR Level"].default_value = 0.15
_an = set(bpy.data.objects); bpy.ops.wm.stl_import(filepath=P3 + "rodina_volgograd.stl")
gu = [o for o in bpy.data.objects if o not in _an][0]; gu.name = "sculpture.800"
gu.data.materials.clear(); gu.data.materials.append(_mcg)
bpy.ops.object.select_all(action="DESELECT"); gu.select_set(True); bpy.context.view_layer.objects.active = gu; bpy.ops.object.shade_smooth()
_dg = gu.dimensions.copy(); _kg = VAL / _dg.z; gu.scale = (_kg, _kg, _kg); gu.rotation_euler = (0, 0, math.radians(180)); gu.location = (0, 0, 0)   # de frente para o salão
bpy.context.view_layer.update(); _pw = [gu.matrix_world @ v.co for v in gu.data.vertices]
gu.location = (VMX - (min(p.x for p in _pw) + max(p.x for p in _pw)) / 2, VMY - (min(p.y for p in _pw) + max(p.y for p in _pw)) / 2, VPZ - min(p.z for p in _pw))
_lv = bpy.data.lights.new("luz_vitrine_patria", "AREA"); _lv.energy = 45; _lv.size = 0.5; _lv.color = (1.0, 0.9, 0.75)
_ol = bpy.data.objects.new("luz_vitrine_patria", _lv); bpy.context.scene.collection.objects.link(_ol); _ol.location = (VMX, VMY, 2.30)
# A Pátria-Mãe Chama (Volgogrado): em frente ao Guernica, olhando para o memorial (leste)
# 26/11: modelo esculpido (rodina_volgograd.stl), bem mais nítido que o escaneamento da réplica; em concreto claro, como o original
_an = set(bpy.data.objects); bpy.ops.wm.stl_import(filepath=P3 + "rodina_volgograd.stl")
mc_ = [o for o in bpy.data.objects if o not in _an][0]; mc_.name = "sculpture.810"
_mcc = bpy.data.materials.new("sculpture.810.concreto"); _mcc.use_nodes = True; _pc = _mcc.node_tree.nodes["Principled BSDF"]
_pc.inputs["Base Color"].default_value = (0.62, 0.60, 0.56, 1); _pc.inputs["Roughness"].default_value = 0.85
mc_.data.materials.clear(); mc_.data.materials.append(_mcc)
bpy.ops.object.select_all(action="DESELECT"); mc_.select_set(True); bpy.context.view_layer.objects.active = mc_; bpy.ops.object.shade_smooth()
_d = mc_.dimensions.copy(); _k = 3.05 / _d.z; mc_.scale = (_k, _k, _k); mc_.rotation_euler = (0, 0, math.radians(270)); mc_.location = (0, 0, 0)   # o braço estendido aponta para o Guernica (norte)
bpy.context.view_layer.update(); _pw = [mc_.matrix_world @ v.co for v in mc_.data.vertices]
mc_.location = (4.3 - (min(p.x for p in _pw) + max(p.x for p in _pw)) / 2, 1.85 - (min(p.y for p in _pw) + max(p.y for p in _pw)) / 2, -min(p.z for p in _pw))
print("sculpture.810 (stl)", len(mc_.data.polygons))
# Memorial Soviético (Treptow, Berlim): o maior, na frente do corredor do anexo, olhando para a Pátria-Mãe (oeste)
sw_ = obra3(D + "p3/soviet-war-memorial/source/21050400.glb", "sculpture.820", 3.45, 0.09, -90, (10.2, 0.0, 0.0))
for nome_, alvo_, pos_ in [("spot_obra_guernica", (VMX, VMY, VPZ + 0.4), (VMX, VMY - 2.0, 3.5)), ("spot_obra_patria", (4.3, 1.85, 2.0), (4.3, -0.4, 3.5)), ("spot_obra_memorial", (10.2, 0, 2.0), (8.4, 0.0, 3.5))]:
    lz_ = bpy.data.lights.new(nome_, "SPOT"); lz_.energy = 90; lz_.color = (1.0, 0.96, 0.9); lz_.spot_size = math.radians(70); lz_.spot_blend = 0.7
    lo_ = bpy.data.objects.new(nome_, lz_); col.objects.link(lo_); lo_.location = pos_
    lo_.rotation_euler = (Vector(alvo_) - Vector(pos_)).to_track_quat("-Z", "Y").to_euler()
# Constituição dos EUA (1787), página 1: pergaminho na parede de Marbury, no 1º painel da fileira das inscrições (à esquerda delas)
ci = bpy.data.images.load(D + "constituicao-pg1.jpg")
mc = bpy.data.materials.new("sculpture.900.tela_pergaminho"); mc.use_nodes = True; nt = mc.node_tree; pr = nt.nodes["Principled BSDF"]
tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = ci; nt.links.new(tx.outputs[0], pr.inputs["Base Color"]); pr.inputs["Roughness"].default_value = 0.85
CH = 0.45; CW = CH * ci.size[0] / ci.size[1]; CX, CZ = -2.311 - 0.672 / 2, 0.015 + 2.835 - 2.5 * 0.4725
bpy.ops.mesh.primitive_cube_add(size=1, location=(CX, -9.576 + 0.006 + 0.0015, CZ)); co_ = bpy.context.object
co_.scale = (CW, 0.003, CH); co_.name = "sculpture.900.tela"; bpy.ops.object.transform_apply(scale=True); co_.data.materials.append(mc)
uv = co_.data.uv_layers.active.data
for p in co_.data.polygons:
    for li in p.loop_indices:
        v = co_.data.vertices[co_.data.loops[li].vertex_index].co
        uv[li].uv = (((CX + CW / 2) - v.x) / CW, (v.z - (CZ - CH / 2)) / CH)   # vista de frente (olhando para -y), a direita é -x
# sem a sala de César (pedido do usuário): saem o arco e o nicho escaneados, os plintos, o busto e a coluna, o piso, as luzes e a casca do dente
for o_ in [o for o in bpy.data.objects if o.name.startswith(("portal_arco", "nicho_romano", "portal_plinto", "dente_", "portal_piso_romano", "sala_romana_luz", "spot_obra_cesar", "sculpture.500", "stand.500"))]:
    bpy.data.objects.remove(o_, do_unlink=True)
# Pavilhão II definitivo: sala cresce para dentro do salão, teto da Galerie d'Apollon, porta de 4 m para o salão e duas entradas externas (teto_apollon.py)
exec(open(R + "/ferramentas/galeria/teto_apollon.py", encoding="utf-8").read())
# luz de baixo para cima: sai o trilho com as luminárias do teto; os spots vão para o chão, cada um num refletor PAR (modelos/iluminacao)
for o in list(bpy.data.objects):
    if o.name.startswith(("trilho_quadro", "spot_quadro_0.luminaria", "spot_quadro_1.luminaria", "spot_quadro_2.luminaria")): bpy.data.objects.remove(o, do_unlink=True)
for i_, o in enumerate([o for o in bpy.data.objects if o.type == "LIGHT" and o.data.type == "SPOT" and PXO - 0.1 < o.location.x < -2.3 and -9.6 < o.location.y < -3.6]):
    d_ = o.matrix_world.to_3x3() @ Vector((0, 0, -1)); alvo_ = o.location + d_ * 2.0
    o.location = Vector((alvo_.x + (0.7 if alvo_.x < (PXO - 2.311) / 2 else -0.7), alvo_.y + (0.7 if alvo_.y < -9.0 else 0), 0.16))
    o.rotation_euler = (alvo_ - o.location).to_track_quat("-Z", "Y").to_euler()
    an_ = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=R + "/public/modelos/iluminacao/refletor-par-chao.glb")
    for q in [q for q in bpy.data.objects if q not in an_ and q.parent is None]:
        q.name = f"portal_refletor_{i_}"; q.location = (o.location.x, o.location.y, 0.0)
        q.rotation_euler = (0, 0, math.atan2(alvo_.y - o.location.y, alvo_.x - o.location.x) - math.pi / 2)
    for q in [q for q in bpy.data.objects if q not in an_ and q.type == "MESH"]: q.name = f"portal_refletor_{i_}_malha"
# luz rosada do Pavilhão II: spot_quadro_2 vinha avermelhado; mesma cor neutra do spot_quadro_1
if "spot_quadro_2" in bpy.data.objects and "spot_quadro_1" in bpy.data.objects: bpy.data.objects["spot_quadro_2"].data.color = bpy.data.objects["spot_quadro_1"].data.color[:]
print("extras ok", round(s, 3), round(sb, 3))
bpy.ops.wm.save_as_mainfile(filepath=D + "galeria-v4.blend")


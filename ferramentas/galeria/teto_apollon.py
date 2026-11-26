# Pavilhão II definitivo: a sala cresce para dentro do salão (faixa oeste) e fica com 2,69 x 12,75 m;
# teto = Galerie d'Apollon (Louvre) sem os dois trechos marcados pelo usuário: ponta curva + 4,5 m | 19,3 m com Apolo no centro | 5,0 m + ponta curva,
# 2 emendas sobre as faixas douradas, costuradas e com o tom igualado. Malha e textura originais (sem redução).
# Porta para o salão: 4,0 m, centrada no salão. Duas entradas externas de vidro: oeste (corredor externo, no eixo da porta do salão) e norte.
# Executado dentro do extras.py (usa D, mr, bpy, bmesh, math, Vector).
import numpy as np
from mathutils import kdtree
ZF = 2.85
PX0, PX1 = -4.998, -2.311
LG = 41.52 * 0.4433                                             # galeria inteira (sem emenda) na escala de 2,69 m de largura
PY1 = 6.25                                                      # norte: até a borda do prédio (ocupa o corredor externo)
PY0 = PY1 - LG                                                  # sul: 2,55 m além da antiga parede de Marbury
DYS = PY0 - (-9.6)                                              # a parede de Marbury (e o que está nela) desce para o novo fundo
ZT = 4.45                                                       # topo do volume que abriga a abóbada
YS0, YS1 = -3.15, 3.15                                          # salão (faces internas sul/norte)
YD = (YS0 + YS1) / 2; LD = 4.0                                  # porta para o salão: centrada, 4 m
def corta(nomes, x0, x1, y0, y1, z0, z1, filtro=None):
    for nome in nomes:
        if nome not in bpy.data.objects: continue
        o = bpy.data.objects[nome]; b = bmesh.new(); b.from_mesh(o.data); mw = o.matrix_world; mi = mw.inverted()
        for co, no in [((x0, 0, 0), (1, 0, 0)), ((x1, 0, 0), (1, 0, 0)), ((0, y0, 0), (0, 1, 0)), ((0, y1, 0), (0, 1, 0)), ((0, 0, z0), (0, 0, 1)), ((0, 0, z1), (0, 0, 1))]:
            pc = mi @ Vector(co); pn = (mi.to_3x3().transposed().inverted() @ Vector(no)).normalized()
            bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=pc, plane_no=pn)
        fora = [f for f in b.faces if (lambda c: x0 - 0.005 < c.x < x1 + 0.005 and y0 - 0.005 < c.y < y1 + 0.005 and z0 - 0.005 < c.z < z1 + 0.005)(mw @ f.calc_center_median())
                and (filtro is None or filtro(mw.to_3x3() @ f.normal))]
        bmesh.ops.delete(b, geom=fora, context="FACES"); b.to_mesh(o.data); b.free(); print("corte", nome, len(fora))
PAREDES = ["walls.001", "walls.panels.001"]
mcon = bpy.data.materials["concrete_procedural.walls"]; mvid = bpy.data.materials.get("glass.external"); mpiso = bpy.data.objects["floor_tiles"].active_material
def caixa(n, x0, x1, y0, y1, z0, z1, m, uv=True):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o = bpy.context.object
    o.scale = (x1 - x0, y1 - y0, z1 - z0); o.name = n; bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    if uv:
        bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.cube_project(cube_size=1.0); bpy.ops.object.mode_set(mode="OBJECT")
    return o
def marmore(n, eixo, fixo, a0, a1, z0, z1, face):
    # placas de mármore (mesmo material da parede de Marbury): eixo "x" = parede de normal x (corre em y); "y" = parede de normal y (corre em x)
    k = max(1, math.ceil((a1 - a0) / 2.687 - 1e-6)); p = (a1 - a0) / k
    for i in range(k):
        a, b = a0 + i * p, a0 + (i + 1) * p
        if eixo == "x": o = caixa(f"{n}_{i}", fixo + face * 0.0005, fixo + face * 0.0125, a, b, z0, z1, mr, uv=False)
        else: o = caixa(f"{n}_{i}", a, b, fixo + face * 0.0005, fixo + face * 0.0125, z0, z1, mr, uv=False)
        if o.dimensions.x < 0: pass
        me = o.data; uvl = me.uv_layers.active.data
        for pol in me.polygons:
            for li in pol.loop_indices:
                v = o.matrix_world @ me.vertices[me.loops[li].vertex_index].co
                t = ((v.y if eixo == "x" else v.x) - a) / 2.687
                uvl[li].uv = (t, (v.z - 0.015) / 2.835)
# 1) abre o forro/laje do Pavilhão II e da faixa do salão, e a parede antiga entre os dois (acima da passagem)
corta(PAREDES, PX0 + 0.01, PX1 - 0.01, -9.59, 3.14, 2.80, 5.3, filtro=lambda n: abs(n.z) > 0.7)
# extensões norte (corredor externo) e sul (além de Marbury): tira tudo o que estiver no volume novo, inclusive a parede sul antiga e o lintel do vão norte
TODOS = [o.name for o in bpy.data.objects if o.type == "MESH" and o.name.startswith(("walls", "terraco", "floor.001", "Plane"))]
corta(TODOS, -5.0, -2.31, PY0 - 0.5, -9.57, 0.02, 6.5)
corta(TODOS, -5.0, -2.31, 3.14, PY1 + 0.5, 0.02, 6.5)
for o in [o for o in bpy.data.objects if o.name.startswith(("sculpture.400.marbury", "sculpture.900", "portal_bandeira_eua", "spot_obra_marbury"))]:
    o.location.y += DYS
mpiso_ = bpy.data.objects["floor_tiles"].active_material
def _cx(n, x0, x1, y0, y1, z0, z1, m):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o = bpy.context.object
    o.scale = (x1 - x0, y1 - y0, z1 - z0); o.name = n; bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.cube_project(cube_size=1.0); bpy.ops.object.mode_set(mode="OBJECT")
_mc = bpy.data.materials["concrete_procedural.walls"]
_cx("pav2_ext_piso_s", PX0, PX1, PY0, -9.55, -0.02, 0.0, mpiso_); _cx("pav2_ext_piso_n", PX0, PX1, 3.1, PY1, -0.02, 0.0, mpiso_)
_cx("pav2_ext_par_o_s", -5.45, -5.0, PY0 - 0.45, -9.55, -0.6, ZF, _mc); _cx("pav2_ext_par_l_s", -2.311, -2.011, PY0 - 0.45, -9.55, -0.6, ZF, _mc)
_cx("pav2_ext_par_s", -5.45, -2.011, PY0 - 0.45, PY0, -0.6, ZF, _mc)
_cx("pav2_ext_par_o_n", -5.45, -5.0, 3.1, PY1 + 0.45, -0.6, ZF, _mc); _cx("pav2_ext_par_l_n", -2.311, -2.011, 3.6, PY1 + 0.45, -0.6, ZF, _mc)
_cx("pav2_ext_base_s", -5.45, -2.011, PY0 - 0.45, -9.55, -0.6, -0.02, _mc)
corta(PAREDES, PX0 + 0.01, PX1 - 0.01, -3.70, -2.95, 2.80, 5.3)
# vigas e caixotões do forro do salão que ficavam na faixa: saem (a abóbada ocupa esse espaço)
corta(PAREDES, PX0 + 0.012, PX1 - 0.012, -2.95, PY1 - 0.012, 2.88, 5.3)
corta(["windows.001"], -5.6, -2.0, -3.2, 3.6, 2.9, 5.0)      # janelas altas do salão que caíam dentro da sala
for n in ("passagem_social_teto",):
    if n in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[n], do_unlink=True)
# trilho de luz do salão: tira o trecho que entra na sala
if "ceiling_lights_rail" in bpy.data.objects:
    o = bpy.data.objects["ceiling_lights_rail"]; b = bmesh.new(); b.from_mesh(o.data); mw = o.matrix_world
    bmesh.ops.delete(b, geom=[v for v in b.verts if (mw @ v.co).x < PX1 + 0.35], context="VERTS"); b.to_mesh(o.data); b.free()
# 2) portas externas: oeste (no eixo da porta do salão) e norte (no eixo da sala), vidro do prédio
WD, HD = 2.0, 2.60
corta(PAREDES, -5.47, -4.98, YD - WD / 2, YD + WD / 2, 0.02, HD)
# ao norte já existe um vão aberto (x -5,0 a -2,3) para o corredor externo: fecha com parede e deixa a porta de vidro de 1,6 m no eixo da sala
_cx = (PX0 + PX1) / 2
caixa("parede_norte_a", PX0, _cx - 0.8, PY1, PY1 + 0.45, -0.6, ZF + 0.06, mcon); caixa("parede_norte_b", _cx + 0.8, PX1 + 0.02, PY1, PY1 + 0.45, -0.6, ZF + 0.06, mcon)
caixa("parede_norte_verga", _cx - 0.8, _cx + 0.8, PY1, PY1 + 0.45, HD + 0.03, ZF + 0.06, mcon)
for n, (x0, x1, y0, y1) in {"oeste": (-5.45, -5.0, YD - WD / 2, YD + WD / 2), "norte": ((PX0 + PX1) / 2 - 0.8, (PX0 + PX1) / 2 + 0.8, PY1, PY1 + 0.45)}.items():
    caixa(f"porta_ext_{n}_piso", x0, x1, y0, y1, -0.02, 0.0, mpiso)
    caixa(f"porta_ext_{n}_verga", x0, x1, y0, y1, HD, HD + 0.03, mcon)
    if n == "oeste":
        caixa(f"porta_ext_{n}_lado_a", x0, x1, y0 - 0.02, y0, 0, HD, mcon); caixa(f"porta_ext_{n}_lado_b", x0, x1, y1, y1 + 0.02, 0, HD, mcon)
        v = caixa(f"porta_ext_{n}_vidro", -5.235, -5.215, y0, y1, 0.0, HD, mvid, uv=False)
    else:
        caixa(f"porta_ext_{n}_lado_a", x0 - 0.02, x0, y0, y1, 0, HD, mcon); caixa(f"porta_ext_{n}_lado_b", x1, x1 + 0.02, y0, y1, 0, HD, mcon)
        v = caixa(f"porta_ext_{n}_vidro", x0, x1, PY1 + 0.215, PY1 + 0.235, 0.0, HD, mvid, uv=False)
    v.name = f"glass_porta_{n}"
# 3) parede nova entre a sala e o salão (x -2,311 a -2,011), com a porta de 4 m centrada no salão; sobe até o volume da abóbada
EX0, EX1 = PX1, PX1 + 0.30
# é a nova parede oeste do salão (o salão é "empurrado" 2,7 m para dentro): mesma espessura e concreto, sobe até a cobertura do salão
ZS = 5.15
caixa("parede_salao_a", EX0, EX1, -3.15, YD - LD / 2, 0, ZS, mcon); caixa("parede_salao_b", EX0, EX1, YD + LD / 2, YS1 + 0.45, 0, ZS, mcon)
caixa("parede_salao_verga", EX0, EX1, YD - LD / 2, YD + LD / 2, ZF, ZS, mcon)
# 4) volume externo da abóbada (sem fundo): laterais e tampa de concreto, de 2,85 a 4,30 m
ext = [("vol_o", -5.45, -5.0, PY0 - 0.45, PY1 + 0.45), ("vol_l", EX0, EX1, PY0 - 0.45, -3.15), ("vol_l2", EX0, EX1, YS1 + 0.45, PY1 + 0.45),
       ("vol_s", -5.45, EX1, PY0 - 0.45, PY0), ("vol_n", -5.45, EX1, PY1, PY1 + 0.45)]
for n, x0, x1, y0, y1 in ext: caixa("teto_" + n, x0, x1, y0, y1, ZF, ZT, mcon)
caixa("teto_tampa", -5.45, EX1, PY0 - 0.45, PY1 + 0.45, ZT, ZT + 0.12, mcon)
# 5) mármore: todas as paredes da sala até a abóbada (as novas também), recortando as portas
marmore("pav2_mar_o_s", "x", PX0, PY0, -9.576, 0.015, ZF, 1); marmore("pav2_mar_l_s", "x", PX1, PY0, -9.576, 0.015, ZF, -1)
marmore("pav2_mar_o_n1", "x", PX0, -3.6, YD - WD / 2, 0.015, ZF, 1); marmore("pav2_mar_o_n2", "x", PX0, YD + WD / 2, PY1, 0.015, ZF, 1)
marmore("pav2_mar_o_n3", "x", PX0, YD - WD / 2, YD + WD / 2, HD, ZF, 1)
marmore("pav2_mar_l_a", "x", PX1, -3.6, YD - LD / 2, 0.015, ZF, -1); marmore("pav2_mar_l_b", "x", PX1, YD + LD / 2, PY1, 0.015, ZF, -1)
CXn = (PX0 + PX1) / 2
marmore("pav2_mar_n_a", "y", PY1, PX0, CXn - 0.8, 0.015, ZF, -1); marmore("pav2_mar_n_b", "y", PY1, CXn + 0.8, PX1, 0.015, ZF, -1)
marmore("pav2_mar_n_c", "y", PY1, CXn - 0.8, CXn + 0.8, HD, ZF, -1)
marmore("pav2_mar_faixa_o", "x", PX0, PY0, PY1, ZF, ZT, 1); marmore("pav2_mar_faixa_l", "x", PX1, PY0, PY1, ZF, ZT, -1)
marmore("pav2_mar_faixa_s", "y", PY0, PX0, PX1, ZF, ZT, 1); marmore("pav2_mar_faixa_n", "y", PY1, PX0, PX1, ZF, ZT, -1)
marmore("pav2_mar_passagem_o", "x", PX0, -3.6, -3.15, 0.015, ZF, 1)
# 6) o teto
_antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath="/home/user/magistratura/public/modelos/obras/pavilhao-2/galerie_dapollon_-_musee_du_louvre.glb")
_ms = [o for o in bpy.data.objects if o not in _antes and o.type == "MESH"]
bpy.ops.object.select_all(action="DESELECT")
for o in _ms: o.select_set(True)
bpy.context.view_layer.objects.active = _ms[0]; bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM"); bpy.ops.object.join()
g = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in [o for o in bpy.data.objects if o not in _antes and o != g]: bpy.data.objects.remove(o)
YA, YB, ZC, ZE = 1.42, 6.98, 6.55, 6.55                    # laterais: o escaneamento é falho abaixo de 6,55 (bases das esculturas não existem no arquivo); a cornija 3D fica logo abaixo
SEG = [(-20.47, 21.05)]                                    # a galeria inteira, sem emenda
Lg = sum(b - a for a, b in SEG); s = (PY1 - PY0) / Lg; fL = 1.0          # escala pelo comprimento: nada esticado
WV = (YB - YA) * s; CXr = (PX0 + PX1) / 2; YCg = (YA + YB) / 2           # largura da abóbada; sobra de cada lado vira a cornija dourada
print("apollon: escala", round(s, 4), "largura da abóbada", round(WV, 3), "cornija", round((PX1 - PX0 - WV) / 2, 3), "sobe", round((8.09 - ZE) * s, 2))
bm = bmesh.new(); bm.from_mesh(g.data)
for xc in sorted({c for ab in SEG for c in ab}):
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(xc, 0, 0), plane_no=(1, 0, 0))
for yc in (YA, YB): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, yc, 0), plane_no=(0, 1, 0))
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, ZC), plane_no=(0, 0, 1))
def sg(x):
    for i, (a, b) in enumerate(SEG):
        if a - 1e-4 <= x <= b + 1e-4: return i
    return None
# nas duas pontas curvas a abóbada desce inteira até a cornija (como no original): ali vale ZP em vez de ZC
ZP, PONTA = 5.0, 2.2
def _ponta(x): return x < SEG[0][0] + PONTA or x > SEG[-1][1] - PONTA
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, ZP), plane_no=(0, 0, 1))
bmesh.ops.delete(bm, geom=[f for f in bm.faces if (lambda c: c.y < YA or c.y > YB or c.z < (ZP if _ponta(c.x) else ZC) or sg(c.x) is None)(f.calc_center_median())], context="FACES")
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
# tom: o lado mais claro de cada emenda escurece até o outro, com transição suave (1,5 m da galeria)
TOM = [np.array([0.995, 0.947, 0.923]), np.array([0.894, 0.892, 0.885])]   # razão (lado de fora / lado de dentro) em cada emenda
cor = bm.verts.layers.float_color.new("Col")
def ss(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)
for v in bm.verts:
    i = sg(v.co.x); x = v.co.x; f = np.ones(3)
    if i == 1:
        f *= 1 + (TOM[0] - 1) * ss(1 - (x - SEG[1][0]) / 1.5)      # centro junto à emenda oeste: toma o tom da ponta
        f *= 1 + (TOM[1] - 1) * ss(1 - (SEG[1][1] - x) / 1.5)      # centro junto à emenda leste
    v[cor] = (*np.minimum(f, 1.0), 1)
off = [0.0]
for a, b in SEG[:-1]: off.append(off[-1] + b - a)
for v in bm.verts:
    i = sg(v.co.x)
    if i is None: i = min(range(len(SEG)), key=lambda k: min(abs(v.co.x - SEG[k][0]), abs(v.co.x - SEG[k][1])))
    gx = off[i] + v.co.x - SEG[i][0]
    v.co = Vector((CXr + (YCg - v.co.y) * s, PY0 + gx * s * fL, ZF + (v.co.z - ZP) * s))   # o teto sobe: o pé das pontas curvas (ZP) assenta no topo das paredes
for k in range(1, len(SEG)):
    ys = PY0 + off[k] * s * fL
    borda = [v for v in bm.verts if v.is_boundary and abs(v.co.y - ys) < 0.004]
    A = [v for v in borda if any(f.calc_center_median().y > ys for f in v.link_faces)]; B = [v for v in borda if v not in A]
    if not A or not B: print("emenda vazia", k); continue
    for X_, Y_ in ((A, B), (B, A)):
        kd = kdtree.KDTree(len(Y_))
        for i_, v in enumerate(Y_): kd.insert(v.co, i_)
        kd.balance()
        for v in X_:
            co, i_, d = kd.find(v.co)
            if d < 0.05: v.co = (v.co + co) / 2
    print("emenda", k, len(A), len(B))
bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.003)
bm.to_mesh(g.data); bm.free(); g.name = "portal_teto_apollon"
print("faces do teto", len(g.data.polygons), "topo", round(max(v.co.z for v in g.data.vertices), 2))
for m_ in g.data.materials:
    nt = m_.node_tree; tx = [n for n in nt.nodes if n.bl_idname == "ShaderNodeTexImage"][0]; em = [n for n in nt.nodes if n.bl_idname == "ShaderNodeEmission"][0]
    at = nt.nodes.new("ShaderNodeVertexColor"); at.layer_name = "Col"; mu = nt.nodes.new("ShaderNodeMix"); mu.data_type = "RGBA"; mu.blend_type = "MULTIPLY"; mu.inputs[0].default_value = 1
    nt.links.new(tx.outputs[0], mu.inputs[6]); nt.links.new(at.outputs[0], mu.inputs[7]); nt.links.new(mu.outputs[2], em.inputs[0])

# fundo da abóbada: casca 4 cm acima, em dourado escuro (sem luz), para que as falhas do escaneamento nas beiradas
# mostrem sombra dourada e não a parede de trás
fu = g.copy(); fu.data = g.data.copy(); fu.name = "portal_teto_apollon_fundo"; bpy.context.scene.collection.objects.link(fu)
for v in fu.data.vertices: v.co.z += 0.04
im1 = bpy.data.images.new("apollon_fundo", 4, 4); im1.pixels[:] = [0.16, 0.11, 0.05, 1.0] * 16; im1.pack()
mf = g.data.materials[0].copy(); mf.name = "apollon_fundo"
for n in mf.node_tree.nodes:
    if n.bl_idname == "ShaderNodeTexImage": n.image = im1
    if n.bl_idname == "ShaderNodeVertexColor": mf.node_tree.nodes.remove(n)
fu.data.materials.clear(); fu.data.materials.append(mf)
for p_ in fu.data.polygons: p_.flip()

# cornija dourada nas duas laterais: do mármore até a beirada da abóbada, com moldura em degraus por baixo
mou = bpy.data.materials.new("portal_cornija_ouro"); mou.use_nodes = True; po = mou.node_tree.nodes["Principled BSDF"]
po.inputs["Base Color"].default_value = (0.58, 0.40, 0.12, 1); po.inputs["Metallic"].default_value = 1.0; po.inputs["Roughness"].default_value = 0.33
cj = (PX1 - PX0 - WV) / 2 + 0.01
movo = bpy.data.materials.new("portal_cornija_ovulos"); movo.use_nodes = True; _n = movo.node_tree
_t = _n.nodes.new("ShaderNodeTexImage"); _t.image = bpy.data.images.load(D + "cornija-ovulos.jpg"); _t.extension = "REPEAT"
_n.links.new(_t.outputs[0], _n.nodes["Principled BSDF"].inputs["Base Color"])
mfun = bpy.data.materials.new("portal_cornija_fundo"); mfun.use_nodes = True
mfun.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.20, 0.13, 0.04, 1)
ZV = ZF + (ZE - ZP) * s           # nascença nas laterais, depois de subir o teto
# cornija lateral em 3D a partir das fotos da Galerie d'Apollon (friso com consoles, medalhões com flor-de-lis e "L" coroado,
# óvulos em cima e dentículos embaixo), textura recortada das fotos e igualada ao dourado da abóbada
HC = 0.42; PER = HC * 639 / 460
itx = bpy.data.images.load(D + "cornija-tile.jpg")
mcj = bpy.data.materials.new("portal_cornija_friso"); mcj.use_nodes = True; ntc = mcj.node_tree; pc = ntc.nodes["Principled BSDF"]
tt = ntc.nodes.new("ShaderNodeTexImage"); tt.image = itx; tt.extension = "REPEAT"; ntc.links.new(tt.outputs[0], pc.inputs["Base Color"])
pc.inputs["Metallic"].default_value = 0.15; pc.inputs["Roughness"].default_value = 0.45
# perfil (v de cima para baixo no friso, profundidade a partir da parede)
PERFIL = [(0.00, 0.112), (0.13, 0.112), (0.13, 0.100), (0.27, 0.100), (0.27, 0.080), (0.52, 0.080), (0.52, 0.052), (0.88, 0.052), (0.88, 0.064), (1.00, 0.064)]
CONSOLES = (0.383, 0.884)
def friso(nome, xw, sx):
    vs, fs, uvs = [], [], []
    n = len(PERFIL); ny = 2
    for k, y in enumerate((PY0, PY1)):
        for v, d in PERFIL: vs.append((xw + sx * d, y, ZV - v * HC))
    for i in range(n - 1):
        a, b = i, i + 1; fs.append((a, b, n + b, n + a) if sx > 0 else (a, n + a, n + b, b))
    # face de baixo e de cima (fechamento até a parede)
    me = bpy.data.meshes.new(nome); me.from_pydata(vs, [], fs); me.update()
    ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob); me.materials.append(mcj)
    uv = me.uv_layers.new().data
    for pol in me.polygons:
        for li in pol.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uv[li].uv = ((co.y - PY0) / PER * (1 if sx > 0 else -1), 1 - (ZV - co.z) / HC)
    # consoles: blocos salientes nos pontos das mísulas, com a mesma textura projetada de frente
    y = PY0; nb = 0
    while y < PY1:
        for cu in CONSOLES:
            yc = y + cu * PER
            if PY0 + 0.04 < yc < PY1 - 0.04:
                bpy.ops.mesh.primitive_cube_add(size=1, location=(xw + sx * 0.0975, yc, ZV - 0.46 * HC)); cb = bpy.context.object
                cb.scale = (0.035, 0.06 * PER, 0.32 * HC); bpy.ops.object.transform_apply(scale=True); cb.data.materials.append(mcj); cb.name = f"{nome}_console_{nb}"; nb += 1
                cu_ = cb.data.uv_layers.active.data
                for pol in cb.data.polygons:
                    for li in pol.loop_indices:
                        co = cb.data.vertices[cb.data.loops[li].vertex_index].co
                        cu_[li].uv = ((co.y - PY0) / PER * (1 if sx > 0 else -1), 1 - (ZV - co.z) / HC)
        y += PER
    print("cornija", nome, "consoles", nb)
friso("portal_cornija_o", PX0, 1); friso("portal_cornija_l", PX1, -1)
# cimalha: faixa dourada logo acima da cornija, da parede até a beirada da abóbada, cobrindo a borda irregular do escaneamento
for lado, xw, sx in (("o", PX0, 1), ("l", PX1, -1)):
    xa, xb = sorted((xw, xw + sx * (cj + 0.05)))
    # fileira de óvulos dourados (foto do friso, sem marca d'água): 51 óvulos a cada 2,87 m, 8 cm de altura
    ob = caixa(f"portal_cornija_ovulos_{lado}", xa, xb, PY0, PY1, ZV, ZV + 0.08, movo, uv=False)
    me = ob.data; uvl = me.uv_layers.active.data
    for pol in me.polygons:
        for li in pol.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uvl[li].uv = ((co.y - PY0) / 2.87, (co.z - ZV) / 0.08 if abs(pol.normal.x) > 0.5 else 0.5)
    caixa(f"portal_cornija_cimalha_{lado}", xa, xb, PY0, PY1, ZV + 0.08, ZV + 0.16, mfun, uv=False)
for lado, y0 in (("s", PY0), ("n", PY1 - 0.03)):
    caixa(f"portal_cornija_{lado}_1", PX0, PX1, y0, y0 + 0.03, ZF - 0.025, ZF + 0.012, mou, uv=False)

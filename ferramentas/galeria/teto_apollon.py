import os as _os
R = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), "..", "..")).replace("\\", "/")   # pasta magistratura
D = R + "/acervo/galerias/constitucional/trabalho/"   # arquivos de trabalho (REGRAS.md: onde ficam os arquivos)
# Pavilhão II definitivo: a sala cresce para dentro do salão (faixa oeste) e fica com 2,69 x 12,75 m;
# teto = Galerie d'Apollon (Louvre) sem os dois trechos marcados pelo usuário: ponta curva + 4,5 m | 19,3 m com Apolo no centro | 5,0 m + ponta curva,
# 2 emendas sobre as faixas douradas, costuradas e com o tom igualado. Malha e textura originais (sem redução).
# Porta para o salão: 4,0 m, centrada no salão. Duas entradas externas de vidro: oeste (corredor externo, no eixo da porta do salão) e norte.
# Executado dentro do extras.py (usa D, mr, bpy, bmesh, math, Vector).
import numpy as np
from mathutils import kdtree
ZF = 2.85
PX1 = -2.311
YA, YB = 0.96, 7.35                                              # largura do escaneamento na cornija (paredes do Louvre), em metros da galeria
BAL = (0.3616 * (6 + 1.81) + 0.027 - (7.35 - 0.96) * 0.4433) / 2   # 27/11: paredes no plano do friso do Louvre; pontas com 6 módulos exatos
PX0 = PX1 - (YB - YA) * 0.4433 - 2 * BAL                                   # 26/11: sala alargada (3,65 m) para o teto entrar inteiro, sem cortes
XO = PX0 - 0.452                                                 # face externa da parede oeste
DXO = PX0 - (-4.998)                                             # quanto a parede oeste andou
LG = 41.52 * 0.4433                                             # galeria inteira (sem emenda) na escala de 2,69 m de largura
PY1 = 6.25                                                      # norte: até a borda do prédio (ocupa o corredor externo)
PY0 = PY1 - LG                                                  # sul: 2,55 m além da antiga parede de Marbury
DYS = PY0 - (-9.6)                                              # a parede de Marbury (e o que está nela) desce para o novo fundo
ZT = 4.65                                                       # topo do volume que abriga a abóbada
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
for o in [o for o in bpy.data.objects if o.type in ("MESH", "LIGHT", "EMPTY", "CURVE") and -5.2 < o.matrix_world.translation.x < -4.3
          and -12.5 < o.matrix_world.translation.y < 6.5 and not o.name.startswith(("walls", "floor", "terraco", "Plane", "windows", "portal_marmore_marbury_o"))]:
    if o.parent is None: o.location.x += DXO; print("parede oeste: move", o.name)
# 1) abre o forro/laje do Pavilhão II e da faixa do salão, e a parede antiga entre os dois (acima da passagem)
corta(PAREDES, PX0 + 0.01, PX1 - 0.01, -9.59, 3.14, 2.80, 5.3, filtro=lambda n: abs(n.z) > 0.7)
# extensões norte (corredor externo) e sul (além de Marbury): tira tudo o que estiver no volume novo, inclusive a parede sul antiga e o lintel do vão norte
TODOS = [o.name for o in bpy.data.objects if o.type == "MESH" and o.name.startswith(("walls", "terraco", "floor.001", "Plane"))]
corta(TODOS, XO - 0.01, -2.31, PY0 - 0.5, -9.57, 0.02, 6.5)
corta(TODOS, XO - 0.01, -2.31, 3.14, PY1 + 0.5, 0.02, 6.5)
# faixa nova a oeste (parede antiga e o que houver até a parede nova), no comprimento do salão
corta(TODOS + ["walls.002", "windows.001"], XO - 0.01, -4.96, -9.57, 3.14, 0.02, 6.5)   # inclui a parede antiga inteira (sobrava uma faixa dela dentro da sala)
corta(PAREDES, PX0 + 0.01, -4.99, -9.59, 3.14, 0.02, 2.80)
for o in [o for o in bpy.data.objects if o.name.startswith(("sculpture.400.marbury", "sculpture.900", "portal_bandeira_eua", "spot_obra_marbury"))]:
    o.location.y += DYS
mpiso_ = bpy.data.objects["floor_tiles"].active_material
def _cx(n, x0, x1, y0, y1, z0, z1, m):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o = bpy.context.object
    o.scale = (x1 - x0, y1 - y0, z1 - z0); o.name = n; bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.cube_project(cube_size=1.0); bpy.ops.object.mode_set(mode="OBJECT")
_mc = bpy.data.materials["concrete_procedural.walls"]
_cx("pav2_ext_piso_s", PX0, PX1, PY0, -9.55, -0.02, 0.0, mpiso_); _cx("pav2_ext_piso_n", PX0, PX1, 3.1, PY1, -0.02, 0.0, mpiso_)
_cx("pav2_ext_par_o_s", XO, PX0, PY0 - 0.45, -9.55, -0.6, ZF, _mc); _cx("pav2_ext_par_l_s", -2.311, -2.011, PY0 - 0.45, -9.55, -0.6, ZF, _mc)
_cx("pav2_ext_par_s", XO, -2.011, PY0 - 0.45, PY0, -0.6, ZF, _mc)
_cx("pav2_ext_par_o_n", XO, PX0, 3.1, PY1 + 0.45, -0.6, ZF, _mc); _cx("pav2_ext_par_l_n", -2.311, -2.011, 3.6, PY1 + 0.45, -0.6, ZF, _mc)
_cx("pav2_ext_base_s", XO, -2.011, PY0 - 0.45, -9.55, -0.6, -0.02, _mc)
corta(PAREDES, PX0 + 0.01, PX1 - 0.01, -3.70, -2.95, 2.80, 5.3)
# vigas e caixotões do forro do salão que ficavam na faixa: saem (a abóbada ocupa esse espaço)
corta(PAREDES, PX0 + 0.012, PX1 - 0.012, -2.95, PY1 - 0.012, 2.88, 5.3)
corta(["windows.001"], XO - 0.2, -2.0, -3.2, 3.6, 2.9, 5.0)      # janelas altas do salão que caíam dentro da sala
for n in ("passagem_social_teto",):
    if n in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[n], do_unlink=True)
# trilho de luz do salão: tira o trecho que entra na sala
if "ceiling_lights_rail" in bpy.data.objects:
    o = bpy.data.objects["ceiling_lights_rail"]; b = bmesh.new(); b.from_mesh(o.data); mw = o.matrix_world
    bmesh.ops.delete(b, geom=[v for v in b.verts if (mw @ v.co).x < PX1 + 0.35], context="VERTS"); b.to_mesh(o.data); b.free()
# 2) portas externas: oeste (no eixo da porta do salão) e norte (no eixo da sala), vidro do prédio
WD, HD = 2.0, 2.60
corta(PAREDES, XO - 0.02, PX0 + 0.02, YD - WD / 2, YD + WD / 2, 0.02, HD)
# ao norte já existe um vão aberto (x -5,0 a -2,3) para o corredor externo: fecha com parede e deixa a porta de vidro de 1,6 m no eixo da sala
_cx = (PX0 + PX1) / 2
caixa("parede_norte_a", PX0, _cx - 0.8, PY1, PY1 + 0.45, -0.6, ZF + 0.06, mcon); caixa("parede_norte_b", _cx + 0.8, PX1 + 0.02, PY1, PY1 + 0.45, -0.6, ZF + 0.06, mcon)
caixa("parede_norte_verga", _cx - 0.8, _cx + 0.8, PY1, PY1 + 0.45, HD + 0.03, ZF + 0.06, mcon)
for n, (x0, x1, y0, y1) in {"oeste": (XO, PX0, YD - WD / 2, YD + WD / 2), "norte": ((PX0 + PX1) / 2 - 0.8, (PX0 + PX1) / 2 + 0.8, PY1, PY1 + 0.45)}.items():
    caixa(f"porta_ext_{n}_piso", x0, x1, y0, y1, -0.02, 0.0, mpiso)
    caixa(f"porta_ext_{n}_verga", x0, x1, y0, y1, HD, HD + 0.03, mcon)
    if n == "oeste":
        caixa(f"porta_ext_{n}_lado_a", x0, x1, y0 - 0.02, y0, 0, HD, mcon); caixa(f"porta_ext_{n}_lado_b", x0, x1, y1, y1 + 0.02, 0, HD, mcon)
        v = caixa(f"porta_ext_{n}_vidro", PX0 - 0.237, PX0 - 0.217, y0, y1, 0.0, HD, mvid, uv=False)
    else:
        caixa(f"porta_ext_{n}_lado_a", x0 - 0.02, x0, y0, y1, 0, HD, mcon); caixa(f"porta_ext_{n}_lado_b", x1, x1 + 0.02, y0, y1, 0, HD, mcon)
        v = caixa(f"porta_ext_{n}_vidro", x0, x1, PY1 + 0.215, PY1 + 0.235, 0.0, HD, mvid, uv=False)
    v.name = f"glass_porta_{n}"
caixa("pav2_par_o_a", XO, PX0, -9.55, YD - WD / 2, -0.6, ZF, mcon); caixa("pav2_par_o_b", XO, PX0, YD + WD / 2, 3.1, -0.6, ZF, mcon)
caixa("pav2_par_o_verga", XO, PX0, YD - WD / 2, YD + WD / 2, HD + 0.03, ZF, mcon)
caixa("pav2_piso_oeste", PX0, -4.99, -9.55, 3.1, -0.02, 0.0, mpiso)
# 3) parede nova entre a sala e o salão (x -2,311 a -2,011), com a porta de 4 m centrada no salão; sobe até o volume da abóbada
EX0, EX1 = PX1, PX1 + 0.30
# é a nova parede oeste do salão (o salão é "empurrado" 2,7 m para dentro): mesma espessura e concreto, sobe até a cobertura do salão
ZS = 5.15
caixa("parede_salao_a", EX0, EX1, -3.15, YD - LD / 2, 0, ZS, mcon); caixa("parede_salao_b", EX0, EX1, YD + LD / 2, YS1 + 0.45, 0, ZS, mcon)
caixa("parede_salao_verga", EX0, EX1, YD - LD / 2, YD + LD / 2, ZF, ZS, mcon)
# 4) volume externo da abóbada (sem fundo): laterais e tampa de concreto, de 2,85 a 4,30 m
ext = [("vol_o", XO, PX0, PY0 - 0.45, PY1 + 0.45), ("vol_l", EX0, EX1, PY0 - 0.45, -3.15), ("vol_l2", EX0, EX1, YS1 + 0.45, PY1 + 0.45),
       ("vol_s", XO, EX1, PY0 - 0.45, PY0), ("vol_n", XO, EX1, PY1, PY1 + 0.45)]
for n, x0, x1, y0, y1 in ext: caixa("teto_" + n, x0, x1, y0, y1, ZF, ZT, mcon)
caixa("teto_tampa", XO, EX1, PY0 - 0.45, PY1 + 0.45, ZT, ZT + 0.12, mcon)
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
_antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=R + "/public/modelos/obras/pavilhao-2/galerie_dapollon_-_musee_du_louvre.glb")
_ms = [o for o in bpy.data.objects if o not in _antes and o.type == "MESH"]
bpy.ops.object.select_all(action="DESELECT")
for o in _ms: o.select_set(True)
bpy.context.view_layer.objects.active = _ms[0]; bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM"); bpy.ops.object.join()
g = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in [o for o in bpy.data.objects if o not in _antes and o != g]: bpy.data.objects.remove(o)
ZC = ZE = 5.48                                           # 26/11: o teto entra inteiro a partir da cornija do Louvre (cornija e grupos de estuque originais, em 3D)
#                   # laterais: o escaneamento é falho abaixo de 6,55 (bases das esculturas não existem no arquivo); a cornija 3D fica logo abaixo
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
ZP, PONTA = 5.48, 2.2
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
    if n.bl_idname == "ShaderNodeTexImage": n.image = im1      # fundo liso escuro: com a pintura, a casca deslocada aparecia como cópia
    if n.bl_idname == "ShaderNodeVertexColor": mf.node_tree.nodes.remove(n)
fu.data.materials.clear(); fu.data.materials.append(mf)
for p_ in fu.data.polygons: p_.flip()

# (cornija de imitação retirada em 26/11: a cornija e os grupos de estuque originais do escaneamento entram inteiros)

# 26/11: atrás das falhas do escaneamento, dourado escuro em vez de mármore branco (faixas acima das paredes)
mfx = bpy.data.materials.new("pav2_faixa_ouro_escuro"); mfx.use_nodes = True
mfx.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.20, 0.13, 0.05, 1); mfx.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.8
# atrás dos buracos: a faixa real logo acima da cornija (folhas de acanto douradas, cordão e base creme),
# recortada da foto PA00085992-2015-002 (pasta cornija); por cima, dourado escuro
mfx = bpy.data.materials.new("pav2_faixa_cornija_foto"); mfx.use_nodes = True; _nf = mfx.node_tree; _pf = _nf.nodes["Principled BSDF"]
_tf = _nf.nodes.new("ShaderNodeTexImage"); _tf.image = bpy.data.images.load(D + "faixa-cornija.jpg"); _tf.extension = "REPEAT"
_nf.links.new(_tf.outputs[0], _pf.inputs["Base Color"]); _pf.inputs["Roughness"].default_value = 0.6
Z0F = 0.20                                                 # a faixa começa onde termina a cornija do escaneamento
HF = 0.25 * 10; LF = 0.25 * 2048 / 559                     # a faixa da foto tem 25 cm de altura; a imagem inteira, 2,5 m
for o in [o for o in bpy.data.objects if o.name.startswith("pav2_mar_faixa_")]:
    o.data.materials.clear(); o.data.materials.append(mfx)
    me = o.data; uvl = me.uv_layers.active.data
    for pol in me.polygons:
        lado_x = abs(pol.normal.x) > 0.5
        for li in pol.loop_indices:
            v = o.matrix_world @ me.vertices[me.loops[li].vertex_index].co
            uvl[li].uv = (((v.y if lado_x else v.x)) / LF, (v.z - ZF - Z0F) / HF)
# luminárias antigas penduradas dentro da abóbada saem (o Pavilhão II usa refletores no chão)
for o in list(bpy.data.objects):
    t = o.matrix_world.translation
    if o.type == "MESH" and ("luminaria" in o.name.lower() or o.name.startswith("ceiling_light")) and PX0 - 0.1 < t.x < PX1 + 0.1 and PY0 < t.y < PY1 and t.z > 2.5:
        print("tira luminária", o.name); bpy.data.objects.remove(o, do_unlink=True)

# relevo 3D da faixa acima da cornija (fotos do usuário)
exec(open(R + "/ferramentas/galeria/relevo_faixa.py", encoding="utf-8").read())

# 26/11: a casca de fundo sai (ficava 4 cm atrás do escaneamento e tapava, em escuro, o relevo e a grade nas falhas da base);
# a faixa lisa das paredes vira o degrau creme onde os grupos se apoiam (como nas fotos), atrás de tudo
if "portal_teto_apollon_fundo" in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects["portal_teto_apollon_fundo"], do_unlink=True)
_pf.inputs["Base Color"].default_value = (0.10, 0.07, 0.035, 1)   # atrás das mísulas: sombra funda (como nas fotos), não creme
for _l in list(_nf.links):
    if _l.to_socket == _pf.inputs["Base Color"]: _nf.links.remove(_l)
_nf.nodes.remove(_tf)                       # sem a imagem (a prévia e o assado usariam a foto escura da faixa)

# 26/11: sob as mísulas, o que há no Louvre (foto "Detail of the Galerie d'Apollon (25)"): friso com medalhões alternando
# flor-de-lis e "L" coroado, pingentes entre eles e a fileira de blocos embaixo; em relevo 3D, nas quatro paredes
# relevo_base.py (friso e sofito provisórios) substituído pela cornija 3D do usuário
exec(open(R + "/ferramentas/galeria/cornija_usuario.py", encoding="utf-8").read())

# (clareamento do estuque retirado: a cor medida no escaneamento já bate com a foto de Melpômene e Tália)

# pintura central em alta resolução
exec(open(R + "/ferramentas/galeria/delacroix.py", encoding="utf-8").read())

# pinturas das laterais e pontas em alta resolução
exec(open(R + "/ferramentas/galeria/pinturas.py", encoding="utf-8").read())

# faixa de losangos real: desligada (o plano medido errou e abriu buracos) — refazer pela UV da textura do teto
# exec(open(R + "/ferramentas/galeria/faixa_losangos.py", encoding="utf-8").read())

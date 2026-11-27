import os as _os
R = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), "..", "..")).replace("\\", "/")   # pasta magistratura
D = R + "/acervo/galerias/constitucional/trabalho/"   # arquivos de trabalho (REGRAS.md: onde ficam os arquivos)
# Teto do Pavilhão II: "blue ceiling" (Louvre) — 1 coluna x 3 caixotes, cortes nos eixos de simetria dos octógonos,
# moldura verdadeira nos quatro lados, emendas costuradas, tom igualado ponto a ponto ao longo de cada emenda.
# Uso: exec(open(...).read()) com bpy já carregado e a cena aberta; cria o objeto "portal_teto_azul".
import bpy, bmesh, math, numpy as np
from mathutils import Vector, kdtree
_D = D
_antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=R + "/public/modelos/obras/pavilhao-2/blue_ceiling.glb")
_ms = [o for o in bpy.data.objects if o not in _antes and o.type == "MESH"]
bpy.ops.object.select_all(action="DESELECT")
for o in _ms: o.select_set(True)
bpy.context.view_layer.objects.active = _ms[0]; bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
if len(_ms) > 1: bpy.ops.object.join()
_g = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in [o for o in bpy.data.objects if o not in _antes and o != _g]: bpy.data.objects.remove(o)
# eixos (px da vista de baixo a 200 px/m; x = X0 + px/200, z = Z1 - linha/200)
_X0, _Z1, _PX = -4.0578, -1.3681, 200.0
_CA, _CB, _RA, _RB = 354, 1333, 758, 323          # coluna: esquerda até CA, direita a partir de CB; fileira: de cima até RA, de baixo a partir de RB
XC1, XC3 = _X0 + _CA / _PX, _X0 + _CB / _PX; ZR2, ZR1 = _Z1 - _RA / _PX, _Z1 - _RB / _PX
DX, DZ = XC3 - XC1, ZR1 - ZR2
LX0, LX1, LY0, LY1, ZF = -4.998, -2.311, -9.6, -3.6, 2.85
# perfis de tom ao longo de cada emenda (imagem da vista de baixo): razão lado-escuro / lado-claro, por posição, suavizada
_im = np.fromfile(_D + "azul.raw", np.uint8).reshape(1091, 1695, 3).astype(np.float64)
def _suave(a, n=41): k = np.ones(n) / n; return np.stack([np.convolve(np.pad(a[:, c], n // 2, mode="edge"), k, "valid") for c in range(3)], 1)
_K = 45
_tL = _suave(_im[:, _CA - _K:_CA].mean(1)); _tR = _suave(_im[:, _CB:_CB + _K].mean(1))      # por linha (z)
_tT = _suave(_im[_RA - _K:_RA, :].mean(0)); _tB = _suave(_im[_RB:_RB + _K, :].mean(0))      # por coluna (x)
def _fator(meu, outro): return np.minimum(1.0, (outro + 1) / (meu + 1))                      # só escurece o lado mais claro
_fL, _fR = _fator(_tL, _tR), _fator(_tR, _tL); _fT, _fB = _fator(_tT, _tB), _fator(_tB, _tT)
def _lin(z): return int(np.clip(round((_Z1 - z) * _PX), 0, 1090))
def _col(x): return int(np.clip(round((x - _X0) * _PX), 0, 1694))
def _ss(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)
_pecas = []
for nx, (xa, xb, dx) in enumerate([(_X0 - 0.1, XC1, 0.0), (XC3, 4.53, -DX)]):
    for nz, (za, zb, dz) in enumerate([(ZR2, _Z1 + 0.1, 0.0), (-6.93, ZR1, -DZ)]):
        me = _g.data.copy(); ob = bpy.data.objects.new(f"portal_teto_azul_{nx}{nz}", me); bpy.context.scene.collection.objects.link(ob)
        bm = bmesh.new(); bm.from_mesh(me)
        for pc, pn in [((xa, 0, 0), (1, 0, 0)), ((xb, 0, 0), (1, 0, 0)), ((0, 0, za), (0, 0, 1)), ((0, 0, zb), (0, 0, 1))]:
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=pc, plane_no=pn)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if (lambda c: not (xa <= c.x <= xb and za <= c.z <= zb))(f.calc_center_median())], context="FACES")
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
        cor = bm.verts.layers.float_color.new("Col")
        for v in bm.verts:
            x, z = v.co.x, v.co.z; t = np.ones(3)
            dxs = (XC1 - x) if nx == 0 else (x - XC3); fx = (_fL if nx == 0 else _fR)[_lin(z)]
            t *= 1 + (fx - 1) * _ss(1 - dxs / 0.9)
            dzs = (z - ZR2) if nz == 0 else (ZR1 - z); fz = (_fT if nz == 0 else _fB)[_col(x)]
            t *= 1 + (fz - 1) * _ss(1 - dzs / 0.9)
            v[cor] = (*t, 1); v.co.x += dx; v.co.z += dz
        bm.to_mesh(me); bm.free(); _pecas.append(ob)
bpy.data.objects.remove(_g)
bpy.ops.object.select_all(action="DESELECT")
for o in _pecas: o.select_set(True)
bpy.context.view_layer.objects.active = _pecas[0]; bpy.ops.object.join(); teto_azul = bpy.context.object; teto_azul.name = "portal_teto_azul"
bm = bmesh.new(); bm.from_mesh(teto_azul.data)
def _costura(eixo, pos, lado_a, tol=0.035):
    borda = [v for v in bm.verts if v.is_boundary and abs(v.co[eixo] - pos) < 2e-4]
    A = [v for v in borda if lado_a(v)]; B = [v for v in borda if not lado_a(v)]
    if not A or not B: return
    kd = kdtree.KDTree(len(A))
    for i, v in enumerate(A): kd.insert(v.co, i)
    kd.balance(); n = 0
    for v in B:
        co, i, d = kd.find(v.co)
        if d < tol: m = (v.co + A[i].co) / 2; v.co = m; A[i].co = m.copy(); n += 1
    # o que sobrou (sem par): cola no ponto mais próximo da borda do outro lado, sem limite — fecha as frestas
    for v in B:
        co, i, d = kd.find(v.co)
        if d > 1e-6: v.co = A[i].co.copy()
    kd2 = kdtree.KDTree(len(B))
    for i, v in enumerate(B): kd2.insert(v.co, i)
    kd2.balance()
    for v in A:
        co, i, d = kd2.find(v.co)
        if d > 1e-6: v.co = B[i].co.copy()
    print("costura", "xyz"[eixo], len(A), len(B), n)
_costura(0, XC1, lambda v: any(f.calc_center_median().x < XC1 for f in v.link_faces))
_costura(2, ZR2, lambda v: any(f.calc_center_median().z > ZR2 for f in v.link_faces))
bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.004)
_co = np.array([v.co[:] for v in bm.verts]); xm, xM, zm, zM, ym = _co[:,0].min(), _co[:,0].max(), _co[:,2].min(), _co[:,2].max(), _co[:,1].min()
_s = (LX1 - LX0) / (xM - xm); _fLg = (LY1 - LY0) / ((zM - zm) * _s)
print("teto azul: escala", round(_s, 4), "ajuste comprimento", round(_fLg, 4), "profundidade", round((_co[:,1].max() - ym) * _s, 3))
for v in bm.verts:
    x, y, z = v.co
    v.co = Vector((LX0 + (x - xm) * _s, LY0 + (zM - z) * _s * _fLg, ZF + (y - ym) * _s))
bm.to_mesh(teto_azul.data); bm.free()
for m_ in teto_azul.data.materials:
    nt = m_.node_tree; tx = [n for n in nt.nodes if n.bl_idname == "ShaderNodeTexImage"][0]; em = [n for n in nt.nodes if n.bl_idname == "ShaderNodeEmission"][0]
    at = nt.nodes.new("ShaderNodeVertexColor"); at.layer_name = "Col"; mu = nt.nodes.new("ShaderNodeMix"); mu.data_type = "RGBA"; mu.blend_type = "MULTIPLY"; mu.inputs[0].default_value = 1
    nt.links.new(tx.outputs[0], mu.inputs[6]); nt.links.new(at.outputs[0], mu.inputs[7]); nt.links.new(mu.outputs[2], em.inputs[0])
# abre o forro do Pavilhão II
_w = bpy.data.objects["walls.001"]; bm = bmesh.new(); bm.from_mesh(_w.data)
bmesh.ops.delete(bm, geom=[f for f in bm.faces if (lambda c: -4.99 < c.x < -2.32 and -9.59 < c.y < -3.61 and 2.8 < c.z < 2.9)(_w.matrix_world @ f.calc_center_median())], context="FACES"); bm.to_mesh(_w.data); bm.free()

# fecha por cima: faixa de mármore nas quatro paredes, do forro (2,85) até a laje (3,32), e tampa de concreto — sem céu nas bordas do teto
_mm = bpy.data.objects["portal_marmore_marbury_o_0"].active_material
for _n, _loc, _esc in [("o", (LX0 - 0.01, (LY0 + LY1) / 2, 3.09), (0.02, LY1 - LY0 + 0.04, 0.50)), ("l", (LX1 + 0.01, (LY0 + LY1) / 2, 3.09), (0.02, LY1 - LY0 + 0.04, 0.50)),
                       ("s", ((LX0 + LX1) / 2, LY0 - 0.01, 3.09), (LX1 - LX0 + 0.04, 0.02, 0.50)), ("n", ((LX0 + LX1) / 2, LY1 + 0.01, 3.09), (LX1 - LX0 + 0.04, 0.02, 0.50))]:
    bpy.ops.mesh.primitive_cube_add(size=1, location=_loc); _o = bpy.context.object; _o.scale = _esc; _o.name = "portal_teto_azul_faixa_" + _n
    bpy.ops.object.transform_apply(scale=True); _o.data.materials.append(_mm)
bpy.ops.mesh.primitive_cube_add(size=1, location=((LX0 + LX1) / 2, (LY0 + LY1) / 2, 3.36)); _o = bpy.context.object
_o.scale = (LX1 - LX0 + 0.06, LY1 - LY0 + 0.06, 0.04); _o.name = "portal_teto_azul_tampa"; bpy.ops.object.transform_apply(scale=True)
_o.data.materials.append(bpy.data.materials["concrete_procedural.walls"])

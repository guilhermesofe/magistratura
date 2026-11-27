# Friso sob a cornija (medalhões flor-de-lis / "L" coroado), relevo 3D a partir da foto de frente porta-friso-medalhoes-grade-frente.jpg. Usa D, PX0, PX1, PY0, PY1, ZF, bpy.
import numpy as np
_im = bpy.data.images.load(D + "base-cornija.jpg"); _al = bpy.data.images.load(D + "base-cornija-altura.png"); _al.colorspace_settings.name = "Non-Color"
_BW, _BH = _al.size; _B = np.array(_al.pixels[:], dtype=np.float32).reshape(_BH, _BW, 4)[..., 0]
PERB = 2 * 18.4 / 63                     # 2 mísulas (63 por lateral em 18,4 m) = um medalhão de cada tipo
HB = PERB * _BH / _BW; PB, PASSOB = 0.03, 0.004
FRENTE = 0.05            # o friso fica logo abaixo da frente das mísulas escaneadas (como no original, as mísulas pousam nele)
_mb = bpy.data.materials.new("pav2_friso_medalhoes"); _mb.use_nodes = True; _nb = _mb.node_tree; _pb = _nb.nodes["Principled BSDF"]
_tb = _nb.nodes.new("ShaderNodeTexImage"); _tb.image = _im; _tb.extension = "REPEAT"; _nb.links.new(_tb.outputs[0], _pb.inputs["Base Color"])
_pb.inputs["Metallic"].default_value = 0.3; _pb.inputs["Roughness"].default_value = 0.45
def _friso(nome, eixo, fixo, a0, a1, face):
    nc = max(2, int((a1 - a0) / PASSOB)); nr = int(HB / PASSOB)
    A, Z = np.meshgrid(np.linspace(a0, a1, nc), np.linspace(0, HB, nr))
    u, v = (A / PERB) % 1.0, Z / HB
    d = _B[np.clip((v * (_BH - 1)).astype(int), 0, _BH - 1), (u * (_BW - 1)).astype(int)] * PB
    d[:, :2] = d[:, -2:] = 0
    off = fixo + face * (FRENTE + d); X, Y = (off, A) if eixo == "x" else (A, off)
    vs = np.stack([X, Y, ZF - HB + Z], -1).reshape(-1, 3)
    i = np.arange(nr - 1)[:, None] * nc + np.arange(nc - 1)[None, :]
    q = np.stack([i, i + 1, i + nc + 1, i + nc], -1).reshape(-1, 4)
    if (eixo == "x") == (face < 0): q = q[:, ::-1]
    me = bpy.data.meshes.new(nome); me.from_pydata(vs.tolist(), [], q.tolist()); me.update()
    uvl = me.uv_layers.new().data; uv = np.stack([(A / PERB).ravel(), (Z / HB).ravel()], -1)
    lv = np.empty(len(me.loops), dtype=np.int64); me.loops.foreach_get("vertex_index", lv); uvl.foreach_set("uv", uv[lv].ravel())
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob); me.materials.append(_mb)
    print("friso", nome, round(HB, 3), len(me.polygons))
_friso("portal_friso_o", "x", PX0, PY0, PY1, 1); _friso("portal_friso_l", "x", PX1, PY0, PY1, -1)
_friso("portal_friso_s", "y", PY0, PX0, PX1, 1); _friso("portal_friso_n", "y", PY1, PX0, PX1, -1)
# topo do friso: tampa horizontal da parede até a frente do friso, fechando a fresta sob as mísulas
for _n, _x0, _x1, _y0, _y1 in (("o", PX0, PX0 + FRENTE, PY0, PY1), ("l", PX1 - FRENTE, PX1, PY0, PY1), ("s", PX0, PX1, PY0, PY0 + FRENTE), ("n", PX0, PX1, PY1 - FRENTE, PY1)):
    caixa(f"portal_friso_tampa_{_n}", _x0, _x1, _y0, _y1, ZF - 0.006, ZF, _mb, uv=False)
# sofito: o lado de baixo do balanço da cornija (BAL), da parede até a borda da abóbada, com os caixotões quadrados de roseta
# da foto "cornija-completa-perfil-ovulos-sofito-medalhoes-hd", em relevo 3D (as rosetas descem)
_si = bpy.data.images.load(D + "sofito-rosetas.jpg"); _sa = bpy.data.images.load(D + "sofito-rosetas-altura.png"); _sa.colorspace_settings.name = "Non-Color"
_SW, _SH = _sa.size; _S = np.array(_sa.pixels[:], dtype=np.float32).reshape(_SH, _SW, 4)[..., 0]
PERS = 18.4 / 63
PROF = 0.07                              # profundidade dos caixotões (fotos detalhe-12)
_mso = bpy.data.materials.new("pav2_sofito_rosetas"); _mso.use_nodes = True; _nso = _mso.node_tree; _pso = _nso.nodes["Principled BSDF"]
_tso = _nso.nodes.new("ShaderNodeTexImage"); _tso.image = _si; _tso.extension = "REPEAT"; _nso.links.new(_tso.outputs[0], _pso.inputs["Base Color"])
_pso.inputs["Roughness"].default_value = 0.5; _pso.inputs["Metallic"].default_value = 0.2
def _sofito(nome, eixo, fixo, a0, a1, face):
    nc = max(2, int((a1 - a0) / PASSOB)); nr = max(2, int(BAL / PASSOB))
    A, P = np.meshgrid(np.linspace(a0, a1, nc), np.linspace(0, BAL, nr))
    u, v = (A / PERS) % 1.0, P / BAL
    d = _S[np.clip((v * (_SH - 1)).astype(int), 0, _SH - 1), (u * (_SW - 1)).astype(int)] * 0.03
    off = fixo + face * P; X, Y = (off, A) if eixo == "x" else (A, off)
    vs = np.stack([X, Y, ZF + PROF * (1 - d / 0.03) - 0.005], -1).reshape(-1, 3)   # o fundo dos caixotões sobe; rosetas e mísulas ficam embaixo
    i = np.arange(nr - 1)[:, None] * nc + np.arange(nc - 1)[None, :]
    q = np.stack([i, i + 1, i + nc + 1, i + nc], -1).reshape(-1, 4)
    if (eixo == "x") == (face > 0): q = q[:, ::-1]
    me = bpy.data.meshes.new(nome); me.from_pydata(vs.tolist(), [], q.tolist()); me.update()
    uvl = me.uv_layers.new().data; uv = np.stack([(A / PERS).ravel(), (P / BAL).ravel()], -1)
    lv = np.empty(len(me.loops), dtype=np.int64); me.loops.foreach_get("vertex_index", lv); uvl.foreach_set("uv", uv[lv].ravel())
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob); me.materials.append(_mso)
    print("sofito", nome)
_sofito("portal_sofito_o", "x", PX0, PY0, PY1, 1); _sofito("portal_sofito_l", "x", PX1, PY0, PY1, -1)
_sofito("portal_sofito_s", "y", PY0, PX0, PX1, 1); _sofito("portal_sofito_n", "y", PY1, PX0, PX1, -1)

# fecho escuro logo atrás da borda do escaneamento (lado da parede): onde as mísulas escaneadas são irregulares, mostra sombra, não o vazio
_mf = bpy.data.materials.new("pav2_fecho_sombra"); _mf.use_nodes = True; _mf.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.06, 0.04, 0.02, 1)
for _n, eixo, x, a0, a1, face in (("o", "x", PX0 + BAL, PY0, PY1, 1), ("l", "x", PX1 - BAL, PY0, PY1, -1), ("s", "y", PY0 + BAL, PX0, PX1, 1), ("n", "y", PY1 - BAL, PX0, PX1, -1)):
    f0, f1 = sorted((x - face * 0.004, x - face * 0.006))
    caixa(f"portal_fecho_{_n}", *((f0, f1, a0, a1) if eixo == "x" else (a0, a1, f0, f1)), ZF - 0.01, ZF + 0.25, _mf, uv=False)

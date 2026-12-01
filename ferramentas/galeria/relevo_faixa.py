# Relevo 3D da faixa logo acima da cornija (folhas de acanto douradas, flores, cordão e base creme), modelado a partir
# da foto PA00085992-2015-002 (pasta cornija): malha deslocada pelo mapa de altura (faixa-altura.png), com a própria foto
# como textura. Fica atrás dos grupos de estuque e preenche os buracos do escaneamento. Executado no fim do teto_apollon.py
# (usa D, PX0, PX1, PY0, PY1, ZF, mfx, HF, LF, bpy, np).
import numpy as np
_alt = bpy.data.images.load(D + "faixa-altura.png"); _alt.colorspace_settings.name = "Non-Color"
_W, _H = _alt.size; _A = np.array(_alt.pixels[:], dtype=np.float32).reshape(_H, _W, 4)[..., 0]   # linha 0 = base da imagem
_mac = bpy.data.materials.new("pav2_acanto_foto"); _mac.use_nodes = True; _na = _mac.node_tree; _pa = _na.nodes["Principled BSDF"]
_ta = _na.nodes.new("ShaderNodeTexImage"); _ta.image = bpy.data.images.load(D + "faixa-cornija.jpg"); _ta.extension = "REPEAT"
_na.links.new(_ta.outputs[0], _pa.inputs["Base Color"]); _pa.inputs["Roughness"].default_value = 0.6
HR, PR, PASSO = 0.25, 0.035, 0.005          # altura da faixa, saliência máxima das folhas, resolução da malha (m)
def _faixa(nome, eixo, fixo, a0, a1, face):
    L = a1 - a0; nc = max(2, int(L / PASSO)); nr = int(HR / PASSO)
    a = np.linspace(a0, a1, nc); z = np.linspace(0, HR, nr)
    A, Z = np.meshgrid(a, z)
    u = (A / LF) % 1.0; v = Z / HF                                  # mesma projeção da textura da faixa
    px = np.clip((u * (_W - 1)).astype(int), 0, _W - 1); py = np.clip((v * HF / HR * (_H - 1)).astype(int), 0, _H - 1)
    d = _A[py, px] * PR
    d[:, :2] = d[:, -2:] = 0; d[:2, :] = d[-2:, :] = 0              # bordas coladas na parede
    off = fixo + face * (0.014 + d)
    X, Y = (off, A) if eixo == "x" else (A, off)
    vs = np.stack([X, Y, ZF + Z0F + Z], -1).reshape(-1, 3)
    i = np.arange(nr - 1)[:, None] * nc + np.arange(nc - 1)[None, :]
    q = np.stack([i, i + 1, i + nc + 1, i + nc], -1).reshape(-1, 4)
    if (eixo == "x") == (face < 0): q = q[:, ::-1]
    me = bpy.data.meshes.new(nome); me.from_pydata(vs.tolist(), [], q.tolist()); me.update()
    uvl = me.uv_layers.new().data; uv = np.stack([(A / LF).ravel(), (Z / HF).ravel()], -1)
    lv = np.empty(len(me.loops), dtype=np.int64); me.loops.foreach_get("vertex_index", lv)
    uvl.foreach_set("uv", uv[lv].ravel())
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob); me.materials.append(_mac)
    print("relevo", nome, len(me.polygons))
_faixa("portal_faixa_relevo_o", "x", PX0, PY0, PY1, 1)
_faixa("portal_faixa_relevo_l", "x", PX1, PY0, PY1, -1)
_faixa("portal_faixa_relevo_s", "y", PY0, PX0, PX1, 1)
_faixa("portal_faixa_relevo_n", "y", PY1, PX0, PX1, -1)

# 26/11: acima do acanto, o fundo atrás dos grupos de estuque: grade dourada de losangos com flor-de-lis (como na foto do vão de
# TAURUS, redesenhada nítida), também em relevo 3D. Vai do topo do acanto até 0,35 m acima, cobrindo o resto dos buracos.
_mg = bpy.data.materials.new("pav2_grade_flordelis"); _mg.use_nodes = True; _ng = _mg.node_tree; _pg = _ng.nodes["Principled BSDF"]
_tg = _ng.nodes.new("ShaderNodeTexImage"); _tg.image = bpy.data.images.load(D + "gradeA-cor.jpg"); _tg.extension = "REPEAT"
_ng.links.new(_tg.outputs[0], _pg.inputs["Base Color"]); _pg.inputs["Metallic"].default_value = 0.4; _pg.inputs["Roughness"].default_value = 0.45
_ga = bpy.data.images.load(D + "gradeA-altura.png"); _ga.colorspace_settings.name = "Non-Color"
_GW, _GH = _ga.size; _G = np.array(_ga.pixels[:], dtype=np.float32).reshape(_GH, _GW, 4)[..., 0]
TGU, TGV = 0.036, 0.036 * 708 / 476   # 27/11: motivos de ~9 mm, tão miúdos quanto no original (de longe vira textura; só de muito perto se vê a flor-de-lis)
ZG0, HG, PG = Z0F + HR, 0.35, 0.0015
def _grade(nome, eixo, fixo, a0, a1, face):
    nc = max(2, int((a1 - a0) / PASSO)); nr = int(HG / PASSO)
    A, Z = np.meshgrid(np.linspace(a0, a1, nc), np.linspace(0, HG, nr))
    u, v = (A / TGU) % 1.0, (Z / TGV) % 1.0
    d = _G[(v * (_GH - 1)).astype(int), (u * (_GW - 1)).astype(int)] * PG
    d[:, :2] = d[:, -2:] = 0; d[-2:, :] = 0
    off = fixo + face * (0.014 + d); X, Y = (off, A) if eixo == "x" else (A, off)
    vs = np.stack([X, Y, ZF + ZG0 + Z], -1).reshape(-1, 3)
    i = np.arange(nr - 1)[:, None] * nc + np.arange(nc - 1)[None, :]
    q = np.stack([i, i + 1, i + nc + 1, i + nc], -1).reshape(-1, 4)
    if (eixo == "x") == (face < 0): q = q[:, ::-1]
    me = bpy.data.meshes.new(nome); me.from_pydata(vs.tolist(), [], q.tolist()); me.update()
    uvl = me.uv_layers.new().data; uv = np.stack([(A / TGU).ravel(), (Z / TGV).ravel()], -1)
    lv = np.empty(len(me.loops), dtype=np.int64); me.loops.foreach_get("vertex_index", lv); uvl.foreach_set("uv", uv[lv].ravel())
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob); me.materials.append(_mg)
    print("grade", nome, len(me.polygons))
_grade("portal_grade_o", "x", PX0, PY0, PY1, 1); _grade("portal_grade_l", "x", PX1, PY0, PY1, -1)
_grade("portal_grade_s", "y", PY0, PX0, PX1, 1); _grade("portal_grade_n", "y", PY1, PX0, PX1, -1)

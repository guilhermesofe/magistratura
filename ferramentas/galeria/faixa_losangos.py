# Faixa de losangos (treliça dourada com aberturas creme, interrompida por pares de arcos), no alto das laterais, sob a moldura
# de cima: as faces do escaneamento nessa faixa recebem a textura real recortada da foto PA00085992-2015-002 (5184 px), repetida
# igual em toda a galeria (regra: uma só fonte). Só as faces no plano da faixa (as consoles que avançam ficam como estão).
# Medido no modelo (raycast nas vistas laterais): z de 3,66 a 3,745, plano a ~0,45 m da parede. Usa D, bpy, g, PX0, PX1, PY0, PY1.
import numpy as np
Z0, Z1 = 3.660, 3.745
_alt = Z1 - Z0
_img = bpy.data.images.load(D + "faixa-losangos-cor.jpg"); _MW, _MH = _img.size
MOD = _alt * _MW / _MH                                   # comprimento de um módulo (par de arcos a par de arcos)
_cx = (PX0 + PX1) / 2
_mf = g.data.materials[0].copy(); _mf.name = "faixa_losangos_real"
for n in _mf.node_tree.nodes:
    if n.bl_idname == "ShaderNodeTexImage": n.image = _img; n.extension = "REPEAT"
    if n.bl_idname == "ShaderNodeVertexColor": _mf.node_tree.nodes.remove(n)
g.data.materials.append(_mf); _ix = len(g.data.materials) - 1
_mw = g.matrix_world; _uvl = g.data.uv_layers.active.data; nf = 0
_vs = [_mw @ v.co for v in g.data.vertices]
# plano da faixa em cada lateral: mediana do |x - centro| dos vértices na altura da faixa, longe das pontas
_lat = [abs(p.x - _cx) for p in _vs if Z0 < p.z < Z1 and PY0 + 2.5 < p.y < PY1 - 2.5]
_dist = float(np.median(_lat)) if _lat else 0.45
for pol in g.data.polygons:
    if pol.material_index != 0: continue
    ps = [_vs[i] for i in pol.vertices]
    if not all(Z0 - 0.003 < p.z < Z1 + 0.003 and PY0 + 2.2 < p.y < PY1 - 2.2 for p in ps): continue
    if not all(abs(abs(p.x - _cx) - _dist) < 0.025 for p in ps): continue     # no plano da faixa (não as consoles)
    pol.material_index = _ix; nf += 1
    for li, vi in zip(pol.loop_indices, pol.vertices):
        p = _vs[vi]; _uvl[li].uv = (p.y / MOD, (p.z - Z0) / _alt)
print("faixa de losangos: faces", nf, "módulo", round(MOD, 3), "plano a", round(_dist, 3))

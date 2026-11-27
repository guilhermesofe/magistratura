# Pintura central (Delacroix, Apolo vencedor da serpente Píton, 1850-51): as faces da tela e da moldura em volta recebem a
# imagem composta delacroix-composto.jpg — vista ortogonal de baixo do próprio escaneamento (1 mm/px) com as capturas em alta
# resolução da pasta cornija coladas só dentro da tela (máscara com borda suave, cor igualada, emenda entre as capturas esfumada).
# Como fora da tela a imagem é o próprio escaneamento, não há corte visível. Usa D, bpy, math, PX0, PX1, g. Fim do teto_apollon.py.
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
_X0, _Y0, _CW, _CH, _K = map(float, open(D + "delacroix-composto.txt").read().split())
_cam = bpy.data.cameras.new("_orto_del"); _cam.type = "ORTHO"; _cam.ortho_scale = 7.0
_co = bpy.data.objects.new("_orto_del", _cam); bpy.context.scene.collection.objects.link(_co)
_co.location = ((PX0 + PX1) / 2, -2.95, 0.5); _co.rotation_euler = (math.pi, 0, math.pi / 2)
_sc = bpy.context.scene; _rx, _ry = _sc.render.resolution_x, _sc.render.resolution_y
_sc.render.resolution_x = _sc.render.resolution_y = 7000; bpy.context.view_layer.update()
_mi = bpy.data.images.load(D + "delacroix-mascara-larga.png"); _MW, _MH = _mi.size
_MK = np.array(_mi.pixels[:], dtype=np.float32).reshape(_MH, _MW, 4)[::-1, :, 0] > 0.5      # máscara da tela (+ um pouco da moldura), vista de 2800 px
_mw = g.matrix_world; _uv = {}; _px = {}
for v in g.data.vertices:
    p = world_to_camera_view(_sc, _co, _mw @ v.co); _px[v.index] = (int(p.x * 2800), int((1 - p.y) * 2800)); _uv[v.index] = ((p.x * 7000 - _X0) / _CW, 1 - ((1 - p.y) * 7000 - _Y0) / _CH)
_sc.render.resolution_x, _sc.render.resolution_y = _rx, _ry; bpy.data.objects.remove(_co)
_md = g.data.materials[0].copy(); _md.name = "delacroix_composto"
for n in _md.node_tree.nodes:
    if n.bl_idname == "ShaderNodeTexImage": n.image = bpy.data.images.load(D + "delacroix-composto.jpg"); n.extension = "EXTEND"
g.data.materials.append(_md); _ix = len(g.data.materials) - 1
_uvl = g.data.uv_layers.active.data; M = 0.02; nf = 0
for pol in g.data.polygons:
    uvs = [_uv[g.data.loops[li].vertex_index] for li in pol.loop_indices]
    vs = [g.data.loops[li].vertex_index for li in pol.loop_indices]
    if pol.normal.z < -0.7 and all(0 <= _px[i][0] < _MW and 0 <= _px[i][1] < _MH and _MK[_px[i][1], _px[i][0]] for i in vs) and all(M < a < 1 - M and M < b < 1 - M for a, b in uvs):   # só o que olha para baixo (a vista é de baixo)
        pol.material_index = _ix; nf += 1
        for li, uv in zip(pol.loop_indices, uvs): _uvl[li].uv = uv
print("delacroix faces", nf)

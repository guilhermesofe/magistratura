# Pinturas em alta resolução (fotos da pasta cornija), encaixadas por SIFT numa vista ortogonal do escaneamento (vistas_teto.py)
# e coladas com borda suave e cor igualada (comp-<nome>.jpg, máscara mask-<nome>.png). As faces visíveis da vista, dentro da
# máscara, recebem a imagem composta projetada pela mesma câmera. Usa D, bpy, g. Executado no fim do teto_apollon.py.
import json, numpy as np
from mathutils import Vector, Euler
from bpy_extras.object_utils import world_to_camera_view
_V = {v["nome"]: v for v in json.load(open(D + "vistas/vistas.json"))}
_sc = bpy.context.scene; _rx, _ry = _sc.render.resolution_x, _sc.render.resolution_y
_sc.render.resolution_x = _sc.render.resolution_y = 3000
for _job in json.load(open(D + "pinturas.json")):
    v = _V[_job["vista"]]; nome = _job["nome"]
    cam = bpy.data.cameras.new("_p_" + nome); cam.type = "ORTHO"; cam.ortho_scale = v["escala"]
    co = bpy.data.objects.new("_p_" + nome, cam); bpy.context.scene.collection.objects.link(co)
    co.location = Vector(v["loc"]); co.rotation_euler = Euler(v["rot"]); bpy.context.view_layer.update()
    olhar = co.matrix_world.to_3x3() @ Vector((0, 0, -1))
    mi = bpy.data.images.load(D + f"mask-{nome}.png"); MW, MH = mi.size
    MK = np.array(mi.pixels[:], dtype=np.float32).reshape(MH, MW, 4)[::-1, :, 0] > 0.5
    mw = g.matrix_world; uv = {}; px = {}
    for vv in g.data.vertices:
        p = world_to_camera_view(_sc, co, mw @ vv.co); uv[vv.index] = (p.x, p.y); px[vv.index] = (int(p.x * MW), int((1 - p.y) * MH))
    bpy.data.objects.remove(co)
    m_ = g.data.materials[0].copy(); m_.name = "pintura_" + nome
    for n in m_.node_tree.nodes:
        if n.bl_idname == "ShaderNodeTexImage": n.image = bpy.data.images.load(D + f"comp-{nome}.jpg"); n.extension = "EXTEND"
    g.data.materials.append(m_); ix = len(g.data.materials) - 1
    uvl = g.data.uv_layers.active.data; nf = 0; n3 = mw.to_3x3()
    for pol in g.data.polygons:
        if pol.material_index != 0: continue
        if (n3 @ pol.normal).normalized().dot(-olhar) < 0.55: continue          # só faces bem de frente para a câmera da vista
        vs = [g.data.loops[li].vertex_index for li in pol.loop_indices]
        if all(0 <= px[i][0] < MW and 0 <= px[i][1] < MH and MK[px[i][1], px[i][0]] for i in vs):
            pol.material_index = ix; nf += 1
            for li, i in zip(pol.loop_indices, vs): uvl[li].uv = uv[i]
    print("pintura", nome, nf)
_sc.render.resolution_x, _sc.render.resolution_y = _rx, _ry

# Refletor LED em U em QUALQUER lugar (chão, parede, teto, rampa): a base assenta na superfície, o conjunto vira para o
# alvo e a tela bascula até apontar para ele. Uso dentro do Blender (5.3):
#   import sys; sys.path.append("ferramentas/galeria/refletores"); from refletor_lib import colocar
#   colocar(ponto=(x,y,z), normal=(0,0,1), alvo=(x,y,z), formato="deitado", cor="branco", tamanho="5cm", luz_w=1.5)
# normal = para onde a superfície está virada (chão (0,0,1), teto (0,0,−1), parede: a normal dela, para o lado da sala).
# formato: "deitado" (braços nas laterais curtas, luz mais larga) ou "em-pe" (braços nas laterais compridas, luz mais estreita).
import bpy, math, os
from mathutils import Vector, Matrix
R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..")).replace("\\", "/")
ELEV_MODELO = math.radians(35)          # inclinação da tela no arquivo (para +X local)
_cache = {}

def _modelo(formato, cor, tamanho):
    chave = (formato, cor, tamanho)
    if chave not in _cache:
        antes = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=f"{R}/public/modelos/iluminacao/refletor-led/refletor-led-u-{cor}-{tamanho}-{formato}.glb")
        novos = [o for o in bpy.data.objects if o not in antes]
        su = [o for o in novos if o.name.startswith("refletor_suporte")][0]; co = [o for o in novos if o.name.startswith("refletor_corpo")][0]
        co.parent = None; H = co.matrix_world.translation.copy()
        for o in novos:
            if o not in (su, co): bpy.data.objects.remove(o, do_unlink=True)
        for o in (su, co): o.hide_render = True; o.hide_viewport = True
        _cache[chave] = (su, co, H)
    return _cache[chave]

def colocar(ponto, normal, alvo, formato="deitado", cor="branco", tamanho="5cm", luz_w=1.5, nome="refletor", colecao=None):
    su0, co0, H = _modelo(formato, cor, tamanho)
    P, n, T = Vector(ponto), Vector(normal).normalized(), Vector(alvo)
    d = T - P; dx = d - n * d.dot(n)
    if dx.length < 1e-6: dx = n.orthogonal()
    X = dx.normalized(); Y = n.cross(X); Z = n                  # Y = eixo da báscula, perpendicular à direção do alvo
    B = Matrix((X, Y, Z)).transposed().to_4x4(); B.translation = P
    col = colecao or bpy.context.scene.collection
    su = su0.copy(); su.name = nome + "_suporte"; col.objects.link(su); su.matrix_world = B
    co = co0.copy(); co.name = nome + "_corpo"; col.objects.link(co)
    Hm = B @ H; v = T - Hm
    e = math.atan2(v.dot(Z), v.dot(X))                          # inclinação pedida acima do plano da base (0..180°)
    co.matrix_world = B @ Matrix.Translation(H) @ Matrix.Rotation(-(e - ELEV_MODELO), 4, "Y")
    for o in (su, co): o.hide_render = False; o.hide_viewport = False
    luz = None
    if luz_w:
        dirm = (co.matrix_world.to_3x3() @ Matrix.Rotation(0, 3, "Y") @ Vector((math.cos(ELEV_MODELO), 0, math.sin(ELEV_MODELO)))).normalized()
        L = bpy.data.lights.new("luz_" + nome, "SPOT"); L.energy = luz_w; L.spot_size = math.radians(100 if formato == "deitado" else 60)
        L.spot_blend = 0.6; L.color = (1.0, 0.88, 0.72); L.shadow_soft_size = 0.02
        luz = bpy.data.objects.new("luz_" + nome, L); col.objects.link(luz)
        luz.location = Hm + dirm * 0.01; luz.rotation_euler = (-dirm).to_track_quat("Z", "Y").to_euler()
    return su, co, luz, math.degrees(e)

def limpar_modelos():
    for su, co, _ in _cache.values():
        for o in (su, co): bpy.data.objects.remove(o, do_unlink=True)
    _cache.clear()

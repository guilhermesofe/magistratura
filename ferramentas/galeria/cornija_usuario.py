# Cornija feita pelo usuário (acervo/.../fontes/cornija_90/cornija_conjunto_v3.blend), na escala do teto (0,4433), logo abaixo do
# escaneamento (topo do modelo, z = 0,58, em ZF), nas quatro paredes, como o usuário indicou:
#   cada parede = quina (da parede anterior) + N módulos de 1 m + remate de ponta + quina; entre duas quinas, N + 1,81 m.
# Inclui o núcleo de concreto (14) e o miolo dos consolos (15): o volume fica fechado por dentro e por cima.
# No arquivo: parede em y = 0, sala em -y, comprimento em +x; módulos de x = 0 a N; remate de N a N+0,25; quina de N+0,25 a N+1,03
# (canto interno em x = N+1,03, a parede seguinte corre em -y). As quinas foram feitas para N = 4: deslocam-se N-4.
# Usa R, bpy, math, PX0, PX1, PY0, PY1, ZF. Executado no fim do teto_apollon.py.
import math
from mathutils import Matrix, Vector
# sem espremer: uma escala só para tudo (módulo, remate e quina), com número inteiro de módulos em cada parede.
# Laterais (18,38 m entre quinas) = 45 módulos + 1,81; pontas = 6 + 1,81 → ESC = 0,3926 (a sala foi ajustada para as pontas
# caberem exatas, ver BAL no teto_apollon.py)
N_LAT, N_PONTA = 49, 6
ESC = ((PY1 - PY0) - 2 * 0.0135) / (N_LAT + 1.81)
import os
LEVE = os.environ.get("CORNIJA_PESADA") is None     # padrão: versão leve (cornija_leve.py); CORNIJA_PESADA=1 usa a original
if LEVE:
    # versão leve: uma malha por peça (módulo de 1 m, remate, quina), com mapa de normais assado da original;
    # os módulos são cópias ligadas (mesma malha) — no glTF viram instâncias
    with bpy.data.libraries.load(D + "cornija_leve.blend", link=False) as (_de, _para):
        _para.objects = [n for n in _de.objects if n.startswith("CORNIJA_LEVE_")]
    _peca = {o.name.split("_")[-1]: [o] for o in _para.objects if o is not None}
    # quina e remate: versão original (pesada), só 4 de cada na sala, para os cantos ficarem perfeitos
    _arq = R + "/acervo/galerias/constitucional/fontes/cornija_90/cornija_conjunto_v3.blend"
    with bpy.data.libraries.load(_arq, link=False) as (_de2, _para2):
        _para2.collections = [c for c in _de2.collections if c in ("Remate_final", "Peca_de_quina")]
    for c in _para2.collections:
        t = "rem" if c.name == "Remate_final" else "qui"
        _peca[t] = list(c.objects)
        for o in c.objects:
            if o.animation_data: o.animation_data_clear()
else:
    _arq = R + "/acervo/galerias/constitucional/fontes/cornija_90/cornija_conjunto_v3.blend"
    _cols = {"Modulo_repetivel_1m": "mod", "Remate_final": "rem", "Peca_de_quina": "qui"}
    with bpy.data.libraries.load(_arq, link=False) as (_de, _para):
        _para.collections = [c for c in _de.collections if c in _cols]
    _peca = {}
    for c in _para.collections:
        _peca[_cols[c.name]] = list(c.objects)
        for o in c.objects:
            if o.animation_data: o.animation_data_clear()
def _parede(nome, comp, mat):
    n = N_LAT if comp > 6 else N_PONTA
    # junção perfeita: as quinas ficam em escala uniforme, com o canto exatamente no canto da sala (casam com a parede vizinha)
    sx = (comp - 1.56 * ESC) / ((n + 0.25) * ESC)      # = 1,000 (conferido no log)
    S = mat @ Matrix.Translation((0.78 * ESC, 0, 0)) @ Matrix.Diagonal((ESC * sx, ESC, ESC, 1.0))
    SQ = mat @ Matrix.Translation((comp, 0, 0)) @ Matrix.Diagonal((ESC, ESC, ESC, 1.0)) @ Matrix.Translation((-(n + 1.03), 0, 0))
    tot = 0
    for tipo, objs in _peca.items():
        for o in objs:
            desl = Matrix.Translation((n - 4, 0, 0)) if tipo in ("rem", "qui") else Matrix()
            if LEVE and tipo == "mod":
                reps = range(n)
                for k in reps:
                    c = bpy.data.objects.new(f"portal_cornija_{nome}_{tipo}_{k:02d}", o.data); bpy.context.scene.collection.objects.link(c)
                    c.matrix_world = (SQ if tipo == "qui" else S) @ desl @ Matrix.Translation((k, 0, 0)) @ o.matrix_world
                    tot += len(o.data.polygons)
                continue
            for m in o.modifiers:
                if m.type == "ARRAY": m.count = n
            bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)) if o.users_scene else o.data.copy()
            c = bpy.data.objects.new(f"portal_cornija_{nome}_{o.name}", me); bpy.context.scene.collection.objects.link(c)
            c.matrix_world = (SQ if tipo == "qui" else S) @ desl @ o.matrix_world; tot += len(me.polygons)
    print("cornija usuário", "leve" if LEVE else "pesada", nome, n, "módulos, esticão", round((sx - 1) * 100, 2), "%", tot, "faces")
if not LEVE:
    for objs in _peca.values():                      # as peças-fonte entram na cena só para avaliar os arrays
        for o in objs:
            if not o.users_scene: bpy.context.scene.collection.objects.link(o)
ZT0 = ZF - 0.58 * ESC + 0.022   # 2,2 cm acima: os óvulos cobrem a última faixa do escaneamento que sobrava sobre eles
_R = lambda g: Matrix.Rotation(math.radians(g), 4, "Z")
# sentido horário visto de cima (sala sempre à direita de quem anda): norte → leste → sul → oeste
# o retângulo da cornija fica 1,35 cm para dentro (à frente das placas de mármore); as quatro paredes usam os mesmos cantos,
# então a quina de uma parede casa exatamente com a seguinte
_E = 0.0135; _x0, _x1, _y0, _y1 = PX0 + _E, PX1 - _E, PY0 + _E, PY1 - _E
_parede("n", _x1 - _x0, Matrix.Translation((_x0, _y1, ZT0)) @ _R(0))
_parede("l", _y1 - _y0, Matrix.Translation((_x1, _y1, ZT0)) @ _R(-90))
_parede("s", _x1 - _x0, Matrix.Translation((_x1, _y0, ZT0)) @ _R(180))
_parede("o", _y1 - _y0, Matrix.Translation((_x0, _y0, ZT0)) @ _R(90))
for objs in _peca.values():
    for o in objs:
        if o.name in bpy.data.objects and o.users_scene: bpy.data.objects.remove(o)

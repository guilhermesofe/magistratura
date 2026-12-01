# Refletores brancos de 5 cm no MESMO lugar dos originais da Galerie d'Apollon (Pavilhão II), com luz fraca.
# Rodar no PC, no .blend em que os furos já foram tampados (Blender 5.3):
#   blender -b <trabalho>/galeria-vX.blend -P ferramentas/galeria/refletores/refletores_originais.py
# Salva <nome>-refletores.blend ao lado (não sobrescreve).
#
# Onde ficam os originais (foto public/modelos/obras/pavilhao-2/cornija/Medalhão_junho_Galeria_de_Apolo_Gervaise_Jacques.jpg):
# apoiados na beirada em cima da cornija, na frente da base marfim, virados para cima. Em cada medalhão do mês há 3:
#   - um sob o lado de fora do medalhão (−0,79 diâmetro do centro),
#   - um logo depois da plaquinha do mês (+0,31 diâmetro),
#   - um entre as esculturas dos cativos (+1,32 diâmetro), para o lado em que estão os cativos.
# Diâmetro do medalhão no modelo ≈ 0,43 m (medido no modelo de 01/12).
# Refletor: public/modelos/iluminacao/refletor-led/refletor-led-u-branco-5cm-{deitado|em-pe}.glb (ver LEIAME.md lá):
# base do U inteira sobre a beirada, braços retos nas laterais, tela de LED em báscula no eixo dos parafusos.
#
# MEDALHOES: (lado, y do centro do medalhão, sentido dos cativos +1/−1). Valores estimados na nuvem pelos furos que
# ficavam embaixo de cada medalhão (o 1º, oeste y=1,56, é o de junho, conferido com a foto). CONFIRA no 3D e ajuste.
import bpy, os, math
from mathutils import Vector, Matrix
R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..")).replace("\\", "/")
ENERGIA_W = float(os.environ.get("REFLETOR_W", "1.5"))     # fraca, para não atrapalhar; suba aos poucos se precisar
# Para onde vai a luz (a tela bascula na dobradiça; base e braços ficam parados). O usuário decide:
#   MIRA=abobada  → cada refletor aponta para o centro da abóbada logo acima da sala (padrão)
#   MIRA=oposto   → aponta para a parede de frente, 1 m acima da cornija
#   MIRA=<graus>  → todos com a mesma inclinação (ex.: MIRA=40)
#   MIRA=x,y,z    → todos para o mesmo ponto
MIRA = os.environ.get("MIRA", "abobada")
ELEV_MODELO = math.radians(35)                             # inclinação da tela no arquivo do refletor
DIAM = 0.43
MEDALHOES = [
    ("o", 1.56, +1), ("o", -1.43, +1), ("o", -4.88, +1), ("o", -7.77, +1), ("o", 4.17, +1), ("o", -10.38, +1),
    ("l", -4.89, -1), ("l", -1.45, -1), ("l", -10.57, -1), ("l", -7.64, -1), ("l", 4.48, -1), ("l", 1.58, -1),
]
PAREDE = {"o": (-5.153, +1), "l": (-2.32, -1)}            # plano do escaneamento e lado da sala (+x no oeste, −x no leste)
OFFSETS = (-0.79, +0.31, +1.32)

# remove refletores de rodadas anteriores (os escondidos de aplicar_no_blend.py e desta mesma)
for o in list(bpy.data.objects):
    if o.name.startswith(("portal_refletor_cornija", "luz_portal_refletor_cornija", "refletor_cornija")):
        bpy.data.objects.remove(o, do_unlink=True)

import sys; sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from refletor_lib import colocar, limpar_modelos           # refletor padrão do projeto (ver public/galerias/REGRAS.md)
FORMATO = os.environ.get("FORMATO", "deitado")          # deitado = luz mais larga; em-pe = luz mais estreita
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get(); sc = bpy.context.scene

def ray(o, d):
    ok, loc, n, i, ob, m = sc.ray_cast(dg, o, d)
    return (loc, n, ob) if ok else (None, None, None)

def beirada(xp, s, y):
    """Procura, da parede para a sala, o primeiro ponto com apoio horizontal entre 2,80 e 3,10 e 6 cm livres em cima."""
    for k in range(0, 40):                      # até 20 cm para dentro da sala
        x = xp + s * (0.03 + k * 0.005)
        loc, n, ob = ray(Vector((x, y, 3.25)), Vector((0, 0, -1)))
        # desce pelas camadas até achar um apoio horizontal na faixa da cornija
        while loc is not None and loc.z > 3.10:
            loc, n, ob = ray(loc - Vector((0, 0, 0.001)), Vector((0, 0, -1)))
        if loc is None or not (2.80 <= loc.z <= 3.10) or n.z < 0.7: continue
        cima, _, _ = ray(loc + Vector((0, 0, 0.002)), Vector((0, 0, 1)))
        if cima is not None and cima.z - loc.z < 0.06: continue
        # a frente (lado da sala) precisa ter pelo menos 2 cm de apoio
        loc2, n2, _ = ray(Vector((x + s * 0.02, y, loc.z + 0.03)), Vector((0, 0, -1)))
        if loc2 is None or abs(loc2.z - loc.z) > 0.01: continue
        return x + s * 0.01, loc.z
    return None

def mira_elev(pos, s, y):
    """Inclinação (rad) da tela acima do horizonte, na direção da sala, para o alvo escolhido."""
    if MIRA.replace(".", "", 1).isdigit(): return math.radians(float(MIRA))
    if MIRA == "abobada":
        cx = -3.7365
        alto, _, _ = ray(Vector((cx, y, 2.6)), Vector((0, 0, 1)))
        alvo = Vector((cx, y, alto.z if alto else 4.4))
    elif MIRA == "oposto":
        outro = -2.32 if s > 0 else -5.153
        alvo = Vector((outro, y, 2.879 + 1.0))
    else:
        alvo = Vector(tuple(float(v) for v in MIRA.split(",")))
    d = alvo - pos; hor = d.x * s
    return max(math.radians(5), min(math.radians(85), math.atan2(d.z, max(hor, 1e-3))))

def alvo_de(pos, s, y):
    if MIRA == "abobada":
        cx = -3.7365; alto, _, _ = ray(Vector((cx, y, 2.6)), Vector((0, 0, 1)))
        return Vector((cx, y, alto.z if alto else 4.4))
    if MIRA == "oposto": return Vector((-2.32 if s > 0 else -5.153, y, 2.879 + 1.0))
    if MIRA.replace(".", "", 1).isdigit():
        e = math.radians(float(MIRA)); return pos + Vector((s * math.cos(e), 0, math.sin(e)))
    return Vector(tuple(float(v) for v in MIRA.split(",")))

novos = []; faltou = []
for lado, ym, sent in MEDALHOES:
    xp, s = PAREDE[lado]
    for k, off in enumerate(OFFSETS):
        y0 = ym + sent * off * DIAM; achou = None
        for dy in [0, 0.03, -0.03, 0.06, -0.06, 0.1, -0.1]:
            r = beirada(xp, s, y0 + dy)
            if r: achou = (r[0], y0 + dy, r[1]); break
        if not achou: faltou.append((lado, round(ym, 2), k)); continue
        x, y, z = achou; pos = Vector((x, y, z + 0.001))
        nome = f"portal_refletor_cornija_{lado}_{ym:+.2f}_{k}"
        su, co, luz, e = colocar(pos, (0, 0, 1), alvo_de(pos, s, y), FORMATO, "branco", "5cm", ENERGIA_W, nome)
        novos.append(co); print(f"{nome}: báscula {e:.0f}°")
limpar_modelos()
print(f"refletores: {len(novos)} | sem apoio livre: {faltou}")
if bpy.data.filepath:
    saida = bpy.data.filepath[:-6] + "-refletores.blend"
    bpy.ops.wm.save_as_mainfile(filepath=saida); print("salvo", saida)

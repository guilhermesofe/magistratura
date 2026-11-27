# Vistas do teto (só o escaneamento, textura original, sem luz) para encaixar fotos das pinturas por SIFT.
# Gera vistas ortogonais: de baixo (a cada 3,5 m) e oblíquas para cada lado da abóbada (pinturas das laterais) e as pontas.
# Salva PNG + vistas.json (posição/rotação/escala de cada câmera) em <saida>.
# uso: blender -b --factory-startup <v4.blend> -P vistas_teto.py -- <pasta_saida>
import bpy, sys, math, json
from mathutils import Vector
sai = sys.argv[sys.argv.index("--") + 1]
cena = bpy.context.scene
g = bpy.data.objects["portal_teto_apollon"]
for o in bpy.data.objects:
    if o.type == "MESH" and o != g: o.hide_render = True
for p in g.data.polygons: p.material_index = 0
cena.render.engine = "BLENDER_WORKBENCH"; cena.display.shading.light = "FLAT"; cena.display.shading.color_type = "TEXTURE"
cena.view_settings.view_transform = "Standard"; cena.render.film_transparent = True
cena.render.resolution_x = cena.render.resolution_y = 3000
cam = bpy.data.cameras.new("v"); cam.type = "ORTHO"; co = bpy.data.objects.new("v", cam); cena.collection.objects.link(co); cena.camera = co
bb = [g.matrix_world @ Vector(c) for c in g.bound_box]
x0, x1 = min(c.x for c in bb), max(c.x for c in bb); y0, y1 = min(c.y for c in bb), max(c.y for c in bb); cx = (x0 + x1) / 2
vistas = []
def tira(nome, loc, alvo, escala):
    co.location = Vector(loc); co.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); cam.ortho_scale = escala
    cena.render.filepath = f"{sai}/{nome}.png"; bpy.ops.render.render(write_still=True)
    vistas.append({"nome": nome, "loc": list(loc), "rot": list(co.rotation_euler), "escala": escala})
y = y0 + 1.75
while y < y1:
    tira(f"baixo_{y:+.1f}", (cx, y, 0.5), (cx, y + 0.001, 5.0), 4.0); y += 3.0
for lado, sx in (("leste", 1), ("oeste", -1)):
    y = y0 + 1.75
    while y < y1:
        tira(f"lado_{lado}_{y:+.1f}", (cx - sx * 1.2, y, 1.6), (cx + sx * 1.4, y, 3.8), 4.0); y += 3.0
for ponta, ya, yb in (("sul", y0 + 3.0, y0), ("norte", y1 - 3.0, y1)):
    tira(f"ponta_{ponta}", (cx, ya, 2.0), (cx, yb, 3.6), 4.0)
json.dump(vistas, open(f"{sai}/vistas.json", "w"), indent=1)

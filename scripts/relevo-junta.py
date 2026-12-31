#!/usr/bin/env python3
# Põe no relevo do pagamento as duas pontas de folhagem do relevo da escola, para os dois fazerem par (usuário, 31/12).
# uso: python3 -I scripts/relevo-junta.py pagamento.glb relevo-escola.glb SAIDA.glb
import bpy, bmesh, sys, mathutils
bpy.ops.wm.read_factory_settings(use_empty=True)


def abre(f):
    antes = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=f)
    return [o for o in set(bpy.context.scene.objects) - antes if o.type == "MESH"]


pag = abre(sys.argv[1])
esc = abre(sys.argv[2])
limites = lambda os_: [(min(v.co[i] for o in os_ for v in o.data.vertices), max(v.co[i] for o in os_ for v in o.data.vertices)) for i in range(3)]
(px0, px1), _, (pz0, pz1) = limites(pag)
_, _, (ez0, ez1) = limites(esc)
PRATELEIRA, MIOLO = ez0 + 0.078, 0.9      # no relevo da escola: onde acaba a prateleira e começam as pontas
# o miolo do pagamento toma o lugar exato do miolo da escola
topo, pe, meio = ez1 - 0.02, PRATELEIRA - 0.004, MIOLO + 0.095
sx, sz = 2 * meio / (px1 - px0), (topo - pe) / (pz1 - pz0)
for o in pag:
    o.data.transform(mathutils.Matrix.Translation((0, 0, pe)) @ mathutils.Matrix.Diagonal((sx, 1, sz, 1)) @ mathutils.Matrix.Translation((-(px0 + px1) / 2, 0, -pz0)))
# da escola ficam as duas pontas de folhagem e a prateleira
for n, o in enumerate(esc):
    bm = bmesh.new(); bm.from_mesh(o.data)
    fora = [f for f in bm.faces if abs(f.calc_center_median().x) < MIOLO and f.calc_center_median().z > PRATELEIRA]
    bmesh.ops.delete(bm, geom=fora, context="FACES")
    bm.to_mesh(o.data); bm.free()
    o.name = f"sculpture.pagamento.ponta{n}"
    for m in o.data.materials:
        for no in m.node_tree.nodes:
            if no.type == "TEX_IMAGE" and no.image.size[0] > 2048:
                no.image.scale(2048, 2048); no.image.pack()
bpy.ops.export_scene.gltf(filepath=sys.argv[3], export_format="GLB", export_image_format="JPEG", export_jpeg_quality=90, export_animations=False)
(x0, x1), (y0, y1), (z0, z1) = limites([o for o in bpy.context.scene.objects if o.type == "MESH"])
print("OK", round(x1 - x0, 3), round(y1 - y0, 3), round(z1 - z0, 3), [o.name for o in bpy.context.scene.objects])

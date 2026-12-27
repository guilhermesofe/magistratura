"""Esfera "concreto" (usuário, 27/12): os blocos de concreto dele (FisherAssociates, CC-BY 4.0), só a forma. A foto deles era manchada e esticada: o concreto é o "Concrete Wall 009" (Poly Haven, CC0, também dele).
uso: python3 scripts/blocos.py ferramentas/galeria/conceitos public/galerias/salas/blocos.glb [pasta do concrete_wall_009, com diff e disp]"""
import sys, bpy
D, SAIDA = sys.argv[1:3]; FOTO = sys.argv[3] if len(sys.argv) > 3 else None; bpy.ops.wm.read_factory_settings(use_empty=True)
for arq, nome in (("bloco-de-concreto", "bloco"), ("bloco-de-concreto-topo", "topo")):
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{D}/{arq}.glb"); novos = set(bpy.data.objects) - antes; o = next(x for x in novos if x.type == "MESH"); d = o.data
    d.materials.clear(); o.parent = None
    for x in novos - {o}: bpy.data.objects.remove(x)
    o.matrix_world.identity()
    for p in d.vertices: x, y, z = p.co; p.co = (x, z, -y) # o arquivo tem a altura em z; o importador tinha virado
    v = [p.co.copy() for p in d.vertices]; eixo = [max(p[i] for p in v) - min(p[i] for p in v) for i in range(3)]; L = eixo.index(max(eixo)); H = 2 # comprido em L; altura em z
    base = min(p.z for p in v); m = 1 / 30 # 1 = a largura do bloco
    for p in d.vertices: x, y, z = p.co; p.co = ((y if L == 1 else x) * m, (-x if L == 1 else y) * m, (z - base) * m)
    d.update(); uv = d.uv_layers[0].data # cada face recebe um painel de concreto inteiro (3 de largura por 1 de altura), sem esticar
    for p in d.polygons:
        n = [abs(c) for c in p.normal]; e = n.index(max(n)); p.use_smooth = False; lado = 1 if p.normal[e] > 0 else 0
        for l in p.loop_indices: c = d.vertices[d.loops[l].vertex_index].co; a, b = [(c.y + 0.5, c.z), (c.x + 1, c.z), (c.x + 1, c.y + 0.5)][e]; uv[l].uv = ((a + [0.3, 0.05, 0.7][e] + lado * 0.27) / 3, 0.02 + b * 0.96)
    o.name = d.name = nome; print(nome, [round(max(p.co[i] for p in d.vertices) - min(p.co[i] for p in d.vertices), 3) for i in range(3)], min(p.co.z for p in d.vertices))
bpy.ops.export_scene.gltf(filepath=SAIDA, export_format="GLB", export_materials="NONE", export_yup=True)
if FOTO: # um painel só, sem as juntas da parede; cinza neutro, e o relevo dos poros
    import numpy as np; from pathlib import Path; from PIL import Image
    q = (24, 696, 2020, 1356); p = Path(SAIDA).parent; a = np.asarray(Image.open(f"{FOTO}/concrete_wall_009_diff_2k.jpg").convert("RGB").crop(q), np.float32); c = a.mean(2, keepdims=True); m = c.mean(); c = m * 1.02 + (c - m) * 1.45 + (a - a.mean((0, 1))) * 0.35
    Image.fromarray((c + np.array([1, 0.5, -2.5])).clip(0, 255).astype("u1")).resize((1536, 512), 1).save(p / "concreto.webp", quality=88)
    r = np.asarray(Image.open(f"{FOTO}/concrete_wall_009_disp_2k.png").crop(q), np.float32); r = r if r.ndim == 2 else r[..., 0]; lo, hi = np.percentile(r, [0.3, 99.7]); Image.fromarray(((r - lo) / (hi - lo) * 255).clip(0, 255).astype("u1")).resize((1536, 512), 1).save(p / "concreto-relevo.webp", quality=88)

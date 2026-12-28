# AS 12 BORBOLETAS do usuário (12_animated_butterflies.glb, bestgamekits, CC BY): todas têm a mesma malha; muda a asa pintada.
#   python3 scripts/borboletas.py 12_animated_butterflies.glb PASTA   → PASTA/borboleta.* (depois: node scripts/bichos.mjs PASTA/borboleta 744) e bichos/asas/*.webp
import bpy, sys, json, os, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, binary_dilation
arq, pasta = sys.argv[1:]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=arq); cena = bpy.context.scene
ASAS = {'safira': 107, 'branca': 121, 'laranjinha': 140, 'tartaruga': 153, 'almirante': 166, 'dourada': 179, 'olhos': 192, 'creme': 205, 'limao': 219, 'cauda': 233, 'pavao': 247, 'aurora': 85}
def pose(n, f):
    cena.frame_set(int(f)); o = bpy.data.objects[f'Object_{n}']; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); d = e.to_mesh(); v = np.empty(len(d.vertices) * 3, 'f4'); d.vertices.foreach_get('co', v); M = np.array(o.matrix_world); e.to_mesh_clear(); return (v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]).astype(float)
P = np.stack([pose(107, f) for f in range(0, 97, 3)]); d = bpy.data.objects['Object_107'].data; vi = np.array([l.vertex_index for l in d.loops]); uv = np.array([l.uv for l in d.uv_layers.active.data]); d.calc_loop_triangles(); tri = np.array([t.loops for t in d.loop_triangles])
corpo = np.unique(vi[uv[:, 0] > 0.62]); parado = np.ptp(P, 0).max(1) < 1e-3; print('corpo', len(corpo), 'imóveis', (parado[corpo]).sum())
c = np.where(parado)[0]; Z = P[0][c] - P[0][c].mean(0)
def casa(A, B): # leva A até B: giro, tamanho e lugar
    a, b = A.mean(0), B.mean(0); U, s, V = np.linalg.svd((A - a).T @ (B - b)); D = np.diag([1, 1, np.sign(np.linalg.det(U @ V))]); R = U @ D @ V; k = (s * np.diag(D)).sum() / ((A - a) ** 2).sum(); return lambda X: (X - a) @ R * k + b
voo = []
for f in range(24): X = pose(85, f); T = casa(X[c], P[0][c]); voo.append(T(X)); print('ajuste', f, np.abs(T(X)[c] - P[0][c]).max().round(4), end=' ')
Q = np.concatenate([np.stack(voo), P[:-1]]); trechos = {'voa': [0, 24], 'pousa': [24, len(P) - 1]}
corpo_ = P[0][c]; E, _, W = np.linalg.svd(corpo_ - corpo_.mean(0)); x = W[0].copy(); x[2] = 0; x /= np.linalg.norm(x); ponta = corpo_[np.argmax(np.abs((corpo_ - corpo_.mean(0)) @ x))]; x *= np.sign((ponta - corpo_.mean(0)) @ x) # a cabeça é do lado das antenas
y = np.array([0, 0, 1.0]); z = np.cross(x, y); Q = np.stack([Q @ x, Q @ y, Q @ z], -1); r = Q[24]; comp = np.ptp(r[:, 0]); chao = r[:, 1].min(); Q = (Q - [(r[:, 0].max() + r[:, 0].min()) / 2, chao, np.median(Q[24][c, 2])]) / comp
novo, vs, us, T = {}, [], [], [] # um vértice para cada par ponto/foto
for t in tri:
    q = []
    for l in t:
        k = (vi[l], *np.round(uv[l], 4))
        if k not in novo: novo[k] = len(vs); vs.append(vi[l]); us.append((uv[l][0], 1 - uv[l][1]))
        q.append(novo[k])
    T.append(q)
Q[:, vs].astype('f4').tofile(f'{pasta}/borboleta.pos'); np.array(us, 'f4').tofile(f'{pasta}/borboleta.uv'); np.array(T, 'u4').tofile(f'{pasta}/borboleta.tri'); json.dump({'n': len(vs), 'trechos': trechos}, open(f'{pasta}/borboleta.json', 'w')); print('vértices', len(vs))
sai = 'public/galerias/salas/bichos/asas'; os.makedirs(sai, exist_ok=True)
for nome, n in ASAS.items(): # a asa pintada: o fundo azul-claro sai, e a cor da asa sangra para fora (sem beirada azul)
    m = bpy.data.objects[f'Object_{n}'].data.materials[0]; im = next(q for q in m.node_tree.nodes if q.type == 'TEX_IMAGE').image; b = np.array(im.pixels[:]).reshape(im.size[1], im.size[0], 4)[::-1] * 255; ceu = binary_dilation(b[..., 3] < 128, iterations=4) # o recorte vem na própria foto
    ix = distance_transform_edt(ceu, return_distances=False, return_indices=True); a = b[ix[0], ix[1], :3]
    Image.fromarray(np.dstack([a, np.where(ceu, 0, 255)]).astype('u1'), 'RGBA').resize((640, 640), Image.LANCZOS).save(f'{sai}/{nome}.webp', quality=84, exact=True)
Image.open(f'{sai}/safira.webp').save(f'{pasta}/borboleta.webp', quality=20)

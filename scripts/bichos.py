# BICHOS dos jardins e das salas (pássaros, corujas e borboletas do usuário): tira de cada modelo a malha em cada quadro da animação.
#   python3 scripts/bichos.py ARQUIVO.glb|.blend NOME PASTA FRENTE trecho=clipe:de:ate:passo [...] [so=OBJETO]
#   depois: node scripts/bichos.mjs PASTA/NOME TRIANGULOS   → public/galerias/salas/bichos/NOME.bicho
# FRENTE: para onde o bicho olha no Blender (+x -x +y -y). Sai com 1 de comprimento, cabeça em +x, costas em +y e os pés em y = 0.
import bpy, sys, json, numpy as np
from PIL import Image
arq, nome, pasta, frente, *resto = sys.argv[1:]
parado = 'parado' in resto; resto = [r for r in resto if r != 'parado'] # planta, vaso ou estátua: um quadro só, 1 de ALTURA, no meio do pé
media = 'media' in resto; resto = [r for r in resto if r != 'media']
T0 = next((int(r[5:]) for r in resto if r.startswith('foto=')), 1024); resto = [r for r in resto if not r.startswith('foto=')]
so = next((r[3:] for r in resto if r.startswith('so=')), None); trechos = [r for r in resto if not r.startswith(('so=', 'dec=')) and r != 'dodo'] # dodo: o modelo vem com os olhos soltos e sem passo; os dois são feitos aqui
bpy.ops.wm.open_mainfile(filepath=arq) if arq.endswith('.blend') else (bpy.ops.wm.read_factory_settings(use_empty=True), bpy.ops.import_scene.gltf(filepath=arq)); cena = bpy.context.scene
objs = [o for o in bpy.data.objects if o.type == 'MESH' and o.name != 'Icosphere' and (not so or o.name in so.split(','))]
dec = next((float(r[4:]) for r in resto if r.startswith('dec=')), 0) # estátua escaneada: menos triângulos, sem abrir as emendas
if dec:
    for o in objs:
        import bmesh; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=max(o.dimensions) / max(o.matrix_world.to_scale()) * 1e-5); b.to_mesh(o.data); b.free()
        bpy.context.view_layer.objects.active = o; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = dec; bpy.ops.object.modifier_apply(modifier='d')
def foto(m): # a cor do material: foto ou cor lisa
    b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None) if m and m.node_tree else None
    if not b: return Image.new('RGBA', (8, 8), (90, 80, 70, 255))
    s = b.inputs['Base Color']; f = [n for n in [l.from_node for l in s.links]]
    while f and f[0].type != 'TEX_IMAGE': f = [l.from_node for n in f for i in n.inputs for l in i.links if i.type == 'RGBA']
    if f and f[0].image.size[0]: # estátua (dec=) não tem recorte
        i = f[0].image; a = (np.array(i.pixels[:]).reshape(i.size[1], i.size[0], 4)[::-1] * 255).astype('u1')
        if dec or not b.inputs['Alpha'].links: a[..., 3] = 255
        if a[..., 3].min() < 128: # a cor da folha sangra para dentro do recorte: sem borda branca de longe
            from scipy.ndimage import distance_transform_edt; ix = distance_transform_edt(a[..., 3] < 128, return_distances=False, return_indices=True); a[..., :3] = a[ix[0], ix[1], :3]
        return Image.fromarray(a, 'RGBA')
    c = [int(255 * max(0, x) ** (1 / 2.2)) for x in s.default_value[:3]]; return Image.new('RGBA', (8, 8), (*c, 255))
mats = []; [mats.append(s.material) for o in objs for s in o.material_slots if s.material not in mats]
fs = [foto(m) for m in mats]; lado = int(np.ceil(np.sqrt(len(fs)))); T = T0 // lado; atlas = Image.new('RGBA', (T * lado, T * lado))
for k, f in enumerate(fs): atlas.paste(Image.merge('RGBA', [*f.convert('RGB').resize((T, T), Image.LANCZOS).split(), f.getchannel('A').resize((T, T), Image.LANCZOS)]), (k % lado * T, k // lado * T))
atlas.save(f'{pasta}/{nome}.webp', quality=90, exact=True)
def usa(c):
    a = next(a for a in bpy.data.actions if c in a.name)
    for o in bpy.data.objects:
        if o.animation_data and o.animation_data.action:
            o.animation_data.action = a
            if len(a.slots): o.animation_data.action_slot = a.slots[0]
def pose(f):
    cena.frame_set(int(f)); dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in objs:
        m = o.evaluated_get(dg); d = m.to_mesh(); v = np.empty(len(d.vertices) * 3, 'f4'); d.vertices.foreach_get('co', v); M = np.array(o.matrix_world); P.append(v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]); m.to_mesh_clear()
    return np.concatenate(P)
quadros, conta = [], {}
for t in trechos:
    n, r = t.split('='); c, a, b, p = r.rsplit(':', 3)
    if c: usa(c)
    fr = np.arange(float(a), float(b), float(p)); conta[n] = [len(quadros), len(fr)]; quadros += [pose(f) for f in fr]
Q = np.stack(quadros)
if media: k, m = conta['anda']; conta['pousa'] = [len(Q), 1]; Q = np.concatenate([Q, Q[k:k + m].mean(0, keepdims=True)]) # só veio andando: parado é o meio do passo, com as pernas debaixo do corpo
def passo(P, n): # n quadros de caminhada da ave: o pé plantado anda para trás na velocidade do chão, o outro sobe e dobra; o corpo ginga, e a cabeça fica parada no ar e avança a cada passo
    R = []; L = np.ptp(P[0][:, 1]); h = 0.125 * L; chao = P[0][:, 2].min(); alto = P[0][:, 2].max(); AP = 0.6; macio = lambda x: x * x * (3 - 2 * x); quadril = chao + 0.23 * L; pes_ = P[0][P[0][:, 2] < chao + 0.05 * L]; meio = (pes_[:, 0].min() + pes_[:, 0].max()) / 2
    w = macio(np.clip((quadril - P[0][:, 2]) / (0.14 * L), 0, 1)); frente = P[0][:, 1]
    for f in range(n):
        u0 = f / n; t = 2 * np.pi * u0; p = P[f % len(P)] * (1 - w[:, None]) + P[0] * w[:, None]
        for lado_, fase in ((1, 0), (-1, 0.5)):
            k = (P[0][:, 0] - meio) * lado_ > 0; u = (u0 + fase) % 1
            if u < AP: tras, sobe, dobra = h * (2 * u / AP - 1), 0, 0.5 * macio(max(0, (u / AP - 0.8) / 0.2))
            else: s_ = (u - AP) / (1 - AP); tras, sobe, dobra = h * np.cos(np.pi * s_), 0.085 * L * np.sin(np.pi * s_), 0.5 * (1 - macio(min(1, s_ / 0.3))) + 0.75 * np.sin(np.pi * min(1, s_ / 0.85))
            pe = np.clip((chao + 0.07 * L - p[k, 2]) / (0.03 * L), 0, 1); y0 = p[k][pe > 0.5][:, 1].min() + 0.05 * L if u < AP else np.median(p[k][pe > 0.5][:, 1]); y, z = p[k, 1] - y0, p[k, 2] - chao; c, s1 = np.cos(dobra), np.sin(dobra)
            p[k, 1] += pe * (y * c - y - z * s1) + tras * w[k]; p[k, 2] += pe * (y * s1 + z * c - z) + sobe * w[k] # a ponta dos dedos fica, o calcanhar levanta
            baixo = p[k, 2].min(); p[k, 2] += np.where(w[k] > 0.5, max(0, chao + sobe * 0.5 - baixo), 0)
        g = 0.06 * np.sin(t); x, z = p[:, 0] - meio, p[:, 2].copy(); p[:, 0] = meio + x + (z - quadril) * g * (1 - w); p[:, 2] = z - x * g * (1 - w) + 0.012 * L * np.abs(np.cos(t)) * (1 - w)
        q = (2 * u0 + 0.1) % 1; vai = 1 - 2 * q / 0.65 if q < 0.65 else -np.cos(np.pi * (q - 0.65) / 0.35); cab = macio(np.clip((p[:, 2] - (chao + 0.68 * L)) / (0.2 * L), 0, 1)); p[:, 1] -= 0.045 * L * vai * cab; R.append(p)
    return R
if 'dodo' in resto: a, k = conta['pousa']; conta['anda'] = [len(Q), 24]; Q = np.concatenate([Q, np.stack(passo(Q[a:a + 24], 24))])
# índice e uv (um vértice para cada par vértice/uv)
vi, uv, tri = [], [], []; base = 0; novo = {}
for o in objs:
    d = o.data; d.calc_loop_triangles(); L = d.uv_layers.active.data if d.uv_layers else None
    for lt in d.loop_triangles:
        mt = o.material_slots[lt.material_index].material if o.material_slots else None; k = mats.index(mt) if mt in mats else 0; q = []
        us = [tuple(L[l].uv) if L else (0, 0) for l in lt.loops]; du = [np.floor(min(u[e] for u in us) + 1e-4) for e in (0, 1)]
        for l, u in zip(lt.loops, us):
            w = ((k % lado + min(1, u[0] - du[0])) / lado, (k // lado + 1 - min(1, u[1] - du[1])) / lado); c = (base + d.loops[l].vertex_index, round(w[0], 4), round(w[1], 4))
            if c not in novo: novo[c] = len(vi); vi.append(c[0]); uv.append(w)
            q.append(novo[c])
        tri.append(q)
    base += len(d.vertices)
if 'dodo' in resto: # olhos: uma conta escura no meio da mancha marrom de cada lado da cabeça
    A = np.array(atlas); A[T:, T:] = (18, 14, 12, 255); Image.fromarray(A).save(f'{pasta}/{nome}.webp', quality=90, exact=True); U = np.array(uv); V = np.array(vi); p0 = Q[0][V]; cor = A[(U[:, 1] * (len(A) - 1)).astype(int), (U[:, 0] * (len(A) - 1)).astype(int)].astype(int)
    cab = p0[:, 2] > 2.4; c = np.where(cab & (p0[:, 0] > 0.45) & (cor[:, 0] - cor[:, 2] > 14) & (p0[:, 1] > p0[cab, 1].min() + 1.3))[0]; olho = p0[c].mean(0); eixo = (p0[cab, 0].min() + p0[cab, 0].max()) / 2; print('olho', olho.round(2), 'eixo', eixo)
    for s in (1, -1):
        m = olho if s > 0 else olho * [-1, 1, 1] + [2 * eixo, 0, 0]; alvo = V[np.argmin(((p0 - m) ** 2).sum(1))]
        e = [(np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)) for a in np.linspace(0, np.pi, 7) for b in np.linspace(0, 2 * np.pi, 10, endpoint=False)]; b0 = Q.shape[1]
        Q = np.concatenate([Q, Q[:, [alvo]] - [0.05 * s, 0, 0] + np.array(e, 'f4')[None] * 0.17], 1); n0 = len(vi); vi += [b0 + i for i in range(len(e))]; uv += [(0.9, 0.9)] * len(e)
        for i in range(6):
            for j in range(10): a, b, d, f = i * 10 + j, i * 10 + (j + 1) % 10, i * 10 + 10 + j, i * 10 + 10 + (j + 1) % 10; tri += [[n0 + a, n0 + d, n0 + f], [n0 + a, n0 + f, n0 + b]]
Q = Q[:, vi]; r0 = Q[(conta.get('pousa') or conta.get('voa') or conta['anda'])[0]] # referência: pousado
ax = {'+x': (0, 1), '-x': (0, -1), '+y': (1, 1), '-y': (1, -1)}[frente]
def gira(p): f = p[..., ax[0]] * ax[1]; s = {'+x': p[..., 1], '-x': -p[..., 1], '+y': -p[..., 0], '-y': p[..., 0]}[frente]; return np.stack([f, p[..., 2], -s], -1)
Q = gira(Q); r0 = gira(r0); comp = np.ptp(r0[:, 0]); chao = r0[:, 1].min(); mx = (r0[:, 0].max() + r0[:, 0].min()) / 2; mz = np.median(r0[:, 2])
if parado: comp = np.ptp(r0[:, 1]); mz = (r0[:, 2].max() + r0[:, 2].min()) / 2
for n, (a, k) in conta.items(): # mostra o passeio de cada trecho
    c = np.median(Q[a:a + k], 1); print(n, k, 'passeio', (np.ptp(c, 0) / comp).round(3))
Q = (Q - [mx, chao, mz]) / comp
if 'apoio' in conta: # cachorro deitado: a pele das juntas se refaz sem pregas e sem perder volume ("delta mush": alisa e devolve o relevo de cada ponto, medido em pé), e o corpo cede com o peso até encostar no chão
    from scipy.sparse import coo_matrix, diags; r = (r0 - [mx, chao, mz]) / comp; _, w = np.unique(np.round(r * 2e4).astype(int), axis=0, return_inverse=True); w = w.ravel(); m = w.max() + 1; T_ = w[np.array(tri)]; i = np.r_[T_[:, 0], T_[:, 1], T_[:, 2]]; j = np.r_[T_[:, 1], T_[:, 2], T_[:, 0]]
    A = coo_matrix((np.ones(len(i) * 2), (np.r_[i, j], np.r_[j, i])), (m, m)).tocsr(); A.data[:] = 1; viz = np.where(np.diff(A.indptr) > 0, A.indices[np.minimum(A.indptr[:-1], len(A.indices) - 1)], 0); A = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A; pr = np.zeros(m, int); pr[w] = np.arange(len(w)); rr = r[pr]
    def liso(P):
        for _ in range(24): P = P + 0.5 * (A @ P - P)
        return P
    def eixos(P): # normal e tangente de cada ponto da pele alisada
        n = np.zeros_like(P); c = np.cross(P[T_[:, 1]] - P[T_[:, 0]], P[T_[:, 2]] - P[T_[:, 0]]); [np.add.at(n, T_[:, q], c) for q in range(3)]; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; t = P[viz] - P; t -= n * (t * n).sum(1, keepdims=True); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-12; return np.stack([n, t, np.cross(n, t)], 1)
    L0 = liso(rr); relevo = np.einsum('nij,nj->ni', eixos(L0), rr - L0); alt = r[:, 1].max(); suave = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1)); tronco = suave((rr[:, 1] - 0.42 * alt) / (0.12 * alt)) * suave((rr[:, 0] + 0.44) / 0.1) * suave((0.27 - rr[:, 0]) / 0.1)
    for n in [x for x in ('coca', 'apoio', 'esfinge', 'delado', 'barriga', 'rosca') if x in conta]:
        a, k = conta[n]
        for g in range(k):
            X = Q[a + g][pr]; L = liso(X); D = L + np.einsum('nij,ni->nj', eixos(L), relevo); f = np.linalg.norm(D - X, axis=1); X = np.where((f < 0.08)[:, None], D, X)
            forca = 1.0 if n == 'barriga' else g / (k - 1) if n == 'delado' else 0
            if forca: # o vão entre a anca e o ombro
                e = np.linspace(X[tronco > 0.5][:, 0].min(), X[tronco > 0.5][:, 0].max(), 26); q = np.clip(np.digitize(X[:, 0], e) - 1, 0, 24); vao = np.array([X[(q == b) & (tronco > 0.5)][:, 1].min() if ((q == b) & (tronco > 0.5)).any() else 0.0 for b in range(25)]); vao = np.convolve(np.pad(np.clip(vao - 0.004, 0, 0.09), 2, 'edge'), np.ones(5) / 5, 'valid'); h = np.interp(X[:, 0], (e[1:] + e[:-1]) / 2, vao); X[:, 1] -= forca * h * tronco * (1 - suave((X[:, 1] - h) / 0.2))
            if n == 'delado' and g: # de lado, a barriga relaxada preenche a cintura: sem afundar entre o ombro e a anca
                e = np.linspace(X[tronco > 0.5][:, 0].min(), X[tronco > 0.5][:, 0].max(), 26); q = np.clip(np.digitize(X[:, 0], e) - 1, 0, 24); topo = np.array([X[(q == b) & (tronco > 0.5)][:, 1].max() if ((q == b) & (tronco > 0.5)).any() else 0.0 for b in range(25)]); casco = np.minimum(np.maximum.accumulate(topo), np.maximum.accumulate(topo[::-1])[::-1]); sobe = np.convolve(np.pad(np.clip(casco - topo, 0, 0.07) * 0.6, 2, 'edge'), np.ones(5) / 5, 'valid'); m1 = (e[1:] + e[:-1]) / 2; X[:, 1] += forca * tronco * np.interp(X[:, 0], m1, sobe) * np.clip(X[:, 1] / np.maximum(np.interp(X[:, 0], m1, topo), 1e-3), 0, 1)
            Q[a + g] = X[w]
for n, (a, k) in conta.items(): # deitado ou sentado, a pele encosta no chão, nunca passa dele
    if n in ('senta', 'leao', 'convite', 'esticado', 'coca', 'apoio', 'esfinge', 'delado', 'barriga', 'rosca', 'lava', 'patinha', 'empe', 'pao', 'sentapao', 'arco'): y = Q[a:a + k, :, 1]; Q[a:a + k, :, 1] = np.where(y < 0.02, 0.004 + 0.016 * np.exp((y - 0.02) / 0.016), y)
print(nome, 'vértices', len(vi), 'tri', len(tri), 'quadros', len(Q), 'caixa', Q.min((0, 1)).round(2), Q.max((0, 1)).round(2))
Q.astype('f4').tofile(f'{pasta}/{nome}.pos'); np.array(uv, 'f4').tofile(f'{pasta}/{nome}.uv'); np.array(tri, 'u4').tofile(f'{pasta}/{nome}.tri'); json.dump({'n': len(vi), 'trechos': conta}, open(f'{pasta}/{nome}.json', 'w'))

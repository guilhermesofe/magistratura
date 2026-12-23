# Figuras dos elementos (Natural History Museum Vienna, CC-BY-NC-4.0), enviadas pelo usuário para as salas de Constitucional.
# 1ª parte: só alinha a peça com a parede (frente em +z) e fecha as bordas até a parede. NADA é cortado: a peça vai inteira (pedido do usuário).
# uso: python3 -I scripts/figuras-elementos.py arquivo.glb pasta-de-saida   (depois: node scripts/figuras-elementos.mjs pasta nome)
import json, struct, sys, io, os
import numpy as np
from PIL import Image
b = open(sys.argv[1], 'rb').read(); L = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + L]); d = b[28 + L:]; S = sys.argv[2]; os.makedirs(S, exist_ok=True)
def ler(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}[a['componentType']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0); p = v.get('byteStride', 0); k = np.dtype(t).itemsize * n
    if p and p != k: return np.stack([np.frombuffer(d, t, n, o + q * p) for q in range(a['count'])]).astype(float)
    return np.frombuffer(d, t, a['count'] * n, o).reshape(-1, n).astype(float)
P, N, U, I = [], [], [], []; base = 0
def anda(i, M):
    global base
    n = j['nodes'][i]; m = np.eye(4)
    if 'matrix' in n: m = np.array(n['matrix']).reshape(4, 4).T
    else:
        if 'scale' in n: m = np.diag([*n['scale'], 1.])
        if 'rotation' in n:
            x, y, z, w = n['rotation']; R = np.eye(4); R[:3, :3] = [[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]; m = R @ m
        if 'translation' in n: T = np.eye(4); T[:3, 3] = n['translation']; m = T @ m
    M = M @ m
    if 'mesh' in n:
        for p in j['meshes'][n['mesh']]['primitives']:
            a = p['attributes']; v = ler(a['POSITION']) @ M[:3, :3].T + M[:3, 3]; P.append(v); q = np.linalg.inv(M[:3, :3]).T; N.append(ler(a['NORMAL']) @ q.T); U.append(ler(a['TEXCOORD_0'])); I.append(ler(p['indices']).astype(int).reshape(-1, 3) + base); base += len(v)
    for c in n.get('children', []): anda(c, M)
for i in j['scenes'][j.get('scene', 0)]['nodes']: anda(i, np.eye(4))
P, N, U, I = map(np.concatenate, (P, N, U, I)); P /= 1000 # mm → m
c = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); ar = np.linalg.norm(c, axis=1) + 1e-12; n = c / ar[:, None]
# a tábua: o giro em que cabe mais área plana virada para a frente
k = (np.abs(n[:, 1]) < .15); g = np.degrees(np.arctan2(n[k, 0], n[k, 2])); h, e = np.histogram(g, 360, (-90, 90), weights=ar[k]); h = np.convolve(h, np.ones(5), 'same'); g0 = e[h.argmax()] + .25
for faixa in (3, 1.5): s = np.abs(g - g0) < faixa; g0 = np.average(g[s], weights=ar[k][s])
a = -np.radians(g0); R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); P, N, n = P @ R.T, N @ R.T, n @ R.T; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
f = n[:, 2] > .985; pl = P[I].mean(1); hz, ez = np.histogram(pl[f, 2], 400, weights=ar[f]); hz = np.convolve(hz, np.ones(5), 'same'); y0 = np.percentile(P[:, 1], .05)
zm = ez[hz.argmax()]; q = np.argsort(pl[f, 2]); ac = np.cumsum(ar[f][q]); zp = pl[f, 2][q][np.searchsorted(ac, .015 * ac[-1])] - .004 # a parede: atrás de toda a tábua
P -= [0, y0, zp]; zm -= zp
s = (P[:, 1] < .2) & (P[:, 2] > zm + .06); cx = (np.percentile(P[s, 0], 1) + np.percentile(P[s, 0], 99)) / 2; P[:, 0] -= cx; pl = P[I].mean(1) # o meio: o pé da figura
im = Image.open(io.BytesIO(d[j['bufferViews'][j['images'][0]['bufferView']].get('byteOffset', 0):][:j['bufferViews'][j['images'][0]['bufferView']]['byteLength']])).convert('RGB'); T = np.asarray(im)
# o gesso da tábua: a cor mais clara das partes planas (o fundo atrás da peça sai igual)
t = (n[:, 2] > .97) & (pl[:, 2] < zm + .05); uv = U[I[t, 0]] % 1; cor = T[(uv[:, 1] * (T.shape[0] - 1)).astype(int), (uv[:, 0] * (T.shape[1] - 1)).astype(int)].astype(float); lu = cor.mean(1); cor = np.median(cor[lu > np.percentile(lu, 88)], 0)
bx = P[I[t]][:, :, 0]; x0, x1 = min(np.percentile(bx, .05), -.4) - .02, max(np.percentile(bx, 99.95), .4) + .02
# só saem migalhas soltas
_, q = np.unique((P * 5000).round().astype(int), axis=0, return_inverse=True); q = q.ravel(); pai = np.arange(q.max() + 1); Q = q[I]
while True:
    m = pai[Q].min(1); novo = pai.copy()
    for k in range(3): np.minimum.at(novo, Q[:, k], m)
    novo = novo[novo]
    if (novo == pai).all(): break
    pai = novo
r = pai[Q[:, 0]]; area = np.bincount(r, minlength=len(pai)); fica = area[r] > 150; I, Q = I[fica], Q[fica]
# bordas abertas: cada uma ganha uma lateral que vai até a parede (de lado, a peça é maciça)
A = np.concatenate([Q[:, [0, 1]], Q[:, [1, 2]], Q[:, [2, 0]]]); V2 = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]); ch = np.sort(A, 1); _, ix, ct = np.unique(ch[:, 0] * (q.max() + 1) + ch[:, 1], return_index=True, return_counts=True); B = V2[ix[ct == 1]]; B = B[(P[B][:, :, 2] > .003).any(1)]
a0, a1 = P[B[:, 0]], P[B[:, 1]]; nl = np.stack([a1[:, 1] - a0[:, 1], a0[:, 0] - a1[:, 0], np.zeros(len(B))], 1); nl /= np.linalg.norm(nl, axis=1, keepdims=True) + 1e-9
b0, b1 = a0 * [1, 1, 0] - [0, 0, .01], a1 * [1, 1, 0] - [0, 0, .01]; k = len(P); m = len(B); u0, u1 = U[B[:, 0]], U[B[:, 1]]
P = np.concatenate([P, a0, a1, b0, b1]); N = np.concatenate([N, nl, nl, nl, nl]); U = np.concatenate([U, u0, u1, u0, u1]); e = np.arange(m) + k; I = np.concatenate([I, np.stack([e, e + 2 * m, e + m], 1), np.stack([e + m, e + 2 * m, e + 3 * m], 1)])
u, inv = np.unique(I, return_inverse=True); V = np.concatenate([P[u], N[u], U[u]], 1).astype(np.float32); V.tofile(S + '/v.bin'); inv.astype(np.uint32).tofile(S + '/i.bin'); im.save(S + '/cor.webp', quality=82)
json.dump(j['asset'].get('extras', {}), open(S + '/autor.json', 'w')); json.dump({'x0': round(float(x0), 3), 'x1': round(float(x1), 3), 'gesso': '#%02x%02x%02x' % tuple(int(v) for v in cor)}, open(S + '/medidas.json', 'w'))
print(os.path.basename(sys.argv[1])[9:-4], 'giro', round(g0, 1), 'x', round(x0, 2), round(x1, 2), 'topo', P[:, 1].max().round(2), 'tábua z', round(zm, 3), 'frente', P[:, 2].max().round(2), 'gesso', cor, 'bordas', m, len(I))

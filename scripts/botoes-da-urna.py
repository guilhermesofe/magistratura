"""Diz a que botão pertence cada ponto da urna de rosas (public/galerias/salas/bichos/urna-rosas.bicho): as rosas são UMA peça só na malha,
e a divisa por distância cortava rosas ao meio. Aqui o corte segue o vale do relevo e a sombra entre os botões.
python3 scripts/botoes-da-urna.py   → src/rosasDaUrna.ts"""
import base64, heapq, io, json, struct, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
b = open('public/galerias/salas/bichos/urna-rosas.bicho', 'rb').read(); L = struct.unpack('<I', b[:4])[0]; h = json.loads(b[4:4 + L]); o = 4 + L; n, q, nt = h['n'], h['q'], h['tri']
V = np.frombuffer(b, '<i2', n * q * 4, o).reshape(q, n, 4)[0, :, :3] / 8192.; R_ = b[o + n * q * 8:]; U = np.frombuffer(R_, '<u2', n * 2).reshape(n, 2) / 65535; I = np.frombuffer(R_, '<u2', nt * 3, n * 4).reshape(-1, 3); foto = R_[n * 4 + nt * 6:]
T = np.asarray(Image.open(io.BytesIO(foto[foto.find(b'RIFF'):])).convert('RGB')) / 255.; H, W = T.shape[:2]; uc = U[I].mean(1); col = T[np.clip((uc[:, 1] * H).astype(int), 0, H - 1), np.clip((uc[:, 0] * W).astype(int), 0, W - 1)]
pet = ((col[:, 0] - col[:, 1]) / (col.max(1) + 1e-4) > 0.6) & (V[I][:, :, 1].mean(1) > 0.62)
_, w = np.unique(V.round(3), axis=0, return_inverse=True); w = w.ravel(); N = w.max() + 1; alto = np.where(V[:, 1] > 0.62)[0]
R = np.sqrt(V[:, 0] ** 2 + (V[:, 1] - 0.7) ** 2 + V[:, 2] ** 2); tree = cKDTree(V[alto]); S = np.zeros(n); S[alto] = [R[alto[x]].mean() for x in tree.query_ball_point(V[alto], 0.028)]
lum = np.zeros(N); cnt = np.zeros(N)
for e in range(3): np.add.at(lum, w[I[pet, e]], col[pet].max(1)); np.add.at(cnt, w[I[pet, e]], 1)
lum /= np.maximum(cnt, 1); hw = np.zeros(N); hw[w[alto]] = S[alto]; hw[w[alto]] += 0.06 * lum[w[alto]]; S[alto] = hw[w[alto]]
top = [k for k, x in zip(alto, tree.query_ball_point(V[alto], 0.05)) if S[k] >= S[alto[x]].max() - 1e-9]; c = []
for k in sorted(top, key=lambda k: -S[k]):
    if all(((V[k] - V[j]) ** 2).sum() > 0.085 ** 2 for j in c): c.append(k)
adj = [set() for _ in range(N)]; ya = np.zeros(N); ya[w] = V[:, 1]
for a, bb, cc in w[I]: adj[a] |= {bb, cc}; adj[bb] |= {a, cc}; adj[cc] |= {a, bb}
lab = -np.ones(N, int); fila = []
for i, k in enumerate(c): lab[w[k]] = i; heapq.heappush(fila, (-hw[w[k]], w[k]))
while fila:
    _, a = heapq.heappop(fila)
    for bb in adj[a]:
        if lab[bb] < 0 and ya[bb] > 0.62: lab[bb] = lab[a]; heapq.heappush(fila, (-hw[bb], bb))
de = np.full(n, 255); de[alto] = np.where(lab[w[alto]] < 0, 255, lab[w[alto]]); solto = alto[de[alto] == 255]
if len(solto): de[solto] = cKDTree(V[c]).query(V[solto])[1]
viz = [set() for _ in c]; pontos = cKDTree(V[alto]).query_pairs(0.025)
for i, j in pontos:
    a, bb = de[alto[i]], de[alto[j]]
    if a != bb: viz[a].add(int(bb)); viz[bb].add(int(a))
open('src/rosasDaUrna.ts', 'w').write('// GERADO por scripts/botoes-da-urna.py: o botão de cada ponto da urna de rosas (255 = nenhum) e os botões que se encostam\n'
    f'export const BOTAO_DE_CADA = "{base64.b64encode(de.astype("u1").tobytes()).decode()}";\nexport const VIZINHOS: number[][] = {json.dumps([sorted(v) for v in viz], separators=(",", ":"))};\n')
print('botões', len(c), 'pontos', n)

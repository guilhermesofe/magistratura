# OS OLHOS DO DODÔ (usuário, 27/12: "o dodô está com olho fechado"): no modelo, os dois globos caíram para dentro da boca. Aqui cada um volta à sua cavidade, em todos os quadros.
# Conserta também a pele (emendas e rabo). Rodar depois de bichos.py/bichos.mjs:  python3 scripts/olhos-dodo.py
import struct, json, numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
CAMINHO = 'public/galerias/salas/bichos/dodo.bicho'; b = bytearray(open(CAMINHO, 'rb').read()); h = struct.unpack('<I', b[:4])[0]; J = json.loads(b[4:4 + h]); n, q = J['n'], J['q']; o = 4 + h
D = np.frombuffer(bytes(b[o:o + n * q * 8]), '<i2').reshape(q, n, 4).copy(); I = np.frombuffer(bytes(b[o + n * q * 8 + n * 4:]), '<u2', J['tri'] * 3).reshape(-1, 3); P = D[:, :, :3] / 8192
u = (D[:, :, 3].astype(int) + 32768); e = np.stack([u >> 8, u & 255], -1) / 255 * 2 - 1; N = np.dstack([e, 1 - np.abs(e).sum(-1)]); m = N[:, :, 2] < 0
dobra = lambda a: np.stack([(1 - np.abs(a[..., 1])) * np.where(a[..., 0] < 0, -1, 1), (1 - np.abs(a[..., 0])) * np.where(a[..., 1] < 0, -1, 1)], -1)
N[m, :2] = dobra(N[m, :2]); N /= np.linalg.norm(N, axis=-1, keepdims=True)
_, w = np.unique(D[0, :, :3], axis=0, return_inverse=True); w = w.ravel(); F = w[I]; k = w.max() + 1; _, c = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (k, k))); c = c[w]
globos = [v for v in (np.where(c == i)[0] for i in range(c.max() + 1)) if 20 < len(v) < 100 and 0.85 < P[0, v, 1].mean() < 0.94]
assert len(globos) == 2, 'os olhos já estão no lugar'
fora = np.ones(n, bool); fora[np.concatenate(globos)] = False
for v in globos:
    C = (P[0, v].min(0) + P[0, v].max(0)) / 2; r = 0.76 * (P[0, v].max(0) - P[0, v].min(0)).mean() / 2; s = np.sign(C[2] - 0.01); alvo = np.array([0.306, 0.966, C[2]])
    perto = fora & (np.hypot(P[0, :, 0] - alvo[0], P[0, :, 1] - alvo[1]) < 0.022) & ((P[0, :, 2] - 0.01) * s > 0.02); alvo[2] = np.median(P[0, perto, 2]) - s * r * 0.85
    cab = fora & (np.linalg.norm(P[0] - alvo, axis=1) < 0.06); A = P[0, cab]; a0 = A.mean(0); forma = (P[0, v] - C) * 0.76 + alvo; n0 = N[0, v]; print('olho', alvo.round(3), 'raio', r.round(3), 'pontos da cabeça', cab.sum())
    for f in range(q): # a cabeça mexe: o olho vai junto, duro
        B = P[f, cab]; b0 = B.mean(0); U, _, Vt = np.linalg.svd((A - a0).T @ (B - b0)); R = Vt.T @ np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))]) @ U.T
        D[f, v, :3] = np.round(((forma - a0) @ R.T + b0) * 8192); g = n0 @ R.T; g /= np.abs(g).sum(1, keepdims=True); x = np.where(g[:, 2:] < 0, dobra(g[:, :2]), g[:, :2]); D[f, v, 3] = np.round((x[:, 0] * .5 + .5) * 255) * 256 + np.round((x[:, 1] * .5 + .5) * 255) - 32768
b[o:o + n * q * 8] = D.astype('<i2').tobytes()
# A PELE: o fundo cinza da foto vazava nas emendas (riscos brancos no bico e no pescoço): a cor de cada retalho se estende para fora. E o rabinho fica branco, como nas fotos do usuário.
import io; from PIL import Image; from scipy.ndimage import distance_transform_edt, gaussian_filter, maximum_filter
f0 = o + n * q * 8 + n * 4 + (J['tri'] * 6 + 3) // 4 * 4; T = np.array(Image.open(io.BytesIO(bytes(b[f0:]))).convert('RGB')).astype(float); L = T.shape[0]
uv = np.frombuffer(bytes(b[o + n * q * 8:o + n * q * 8 + n * 4]), '<u2').reshape(n, 2) / 65535 * L; tem = np.zeros((L, L), bool); rabo = np.zeros((L, L)); p0 = D[0, :, :3] / 8192
branco = np.clip((-0.36 - p0[:, 0]) / 0.06, 0, 1) * np.clip((p0[:, 1] - 0.42) / 0.06, 0, 1)
for t in I:
    a = uv[t]; x0, y0 = np.floor(a.min(0)).astype(int).clip(0, L - 1); x1, y1 = np.ceil(a.max(0)).astype(int).clip(0, L - 1); X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); e1, e2 = a[1] - a[0], a[2] - a[0]; d = e1[0] * e2[1] - e1[1] * e2[0]
    if abs(d) < 1e-9: continue
    s = ((X + .5 - a[0, 0]) * e2[1] - (Y + .5 - a[0, 1]) * e2[0]) / d; v = (e1[0] * (Y + .5 - a[0, 1]) - e1[1] * (X + .5 - a[0, 0])) / d; m = (s >= 0) & (v >= 0) & (s + v <= 1); tem[Y[m], X[m]] = True; w3 = branco[t]; rabo[Y[m], X[m]] = (w3[0] + s * (w3[1] - w3[0]) + v * (w3[2] - w3[0]))[m]
cinza = T.mean(-1); fundo = (np.abs(T - T[L // 4, 2]).max(-1) < 5) & (gaussian_filter(cinza ** 2, 2) - gaussian_filter(cinza, 2) ** 2 < 2)
d = distance_transform_edt(tem); bom = tem & ~fundo & (d >= np.minimum(2.5, 0.75 * maximum_filter(d, 7))) # só o miolo de cada retalho, até dos mais finos: a borda já vem suja do fundo
i = distance_transform_edt(~bom, return_distances=False, return_indices=True); T = T[i[0], i[1]]
rabo = rabo[i[0], i[1]][..., None]
T = T * (1 - rabo) + np.clip(T * 1.38 + [6, 4, 0], 0, 246) * rabo; foto = io.BytesIO(); Image.fromarray(T.round().astype('uint8')).save(foto, 'WEBP', quality=88)
open(CAMINHO, 'wb').write(bytes(b[:f0]) + foto.getvalue())

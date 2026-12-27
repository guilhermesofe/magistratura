# PELO DO LABRADOR (guia e texturas do usuário, 27/12): pinta a foto do modelo com pelo de verdade, fio a fio, na direção certa em cada parte.
#   python3 scripts/pelo.py labrador.blend SAIDA.blend      (antes do poses.py / bichos.py; converter com foto=2048)
# Retalhos do pelo (scripts/pelo/*.webp) são colados no CORPO em 3D, virados para o lado em que o pelo cresce: o tamanho do fio é igual em todo lugar, nada estica.
# Tom: orelhas, testa e lombo dourados; peito, barriga e trás das coxas creme. Nariz, boca, olhos, unhas e almofadas ficam como eram.
import bpy, sys, os, numpy as np; AQUI = os.path.dirname(os.path.abspath(__file__))
from PIL import Image
from scipy.ndimage import gaussian_filter, distance_transform_edt
from scipy.spatial import cKDTree
arq, sai = sys.argv[1:3]; bpy.ops.wm.open_mainfile(filepath=arq); o = bpy.data.objects['Object_0']; me = o.data; me.calc_loop_triangles(); T = 2048; rng = np.random.default_rng(7)
img = bpy.data.images['Image_0']; velho = np.array(img.pixels[:], 'f4').reshape(img.size[1], img.size[0], 4)[::-1].copy()
n = len(me.vertices); M = np.array(o.matrix_world); P = np.empty(n * 3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]; L = np.ptp(P[:, 1]); P /= L # comprimento 1; a cabeça aponta para -y
tri = np.array([t.vertices[:] for t in me.loop_triangles]); lo = np.array([t.loops[:] for t in me.loop_triangles]); uv = np.empty(len(me.loops) * 2); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
_, igual = np.unique(np.round(P, 5), axis=0, return_inverse=True); igual = igual.ravel(); k = igual.max() + 1
fn = np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]]); N = np.zeros((k, 3)); [np.add.at(N, igual[tri[:, c]], fn) for c in range(3)]; N = N[igual]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
e = igual[np.vstack([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]])]; G = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (k, k)); G = ((G + G.T) > 0).astype(float).tocsr(); _, peca = connected_components(G); corpo = (peca == np.bincount(peca).argmax())[igual]
# para onde o pelo cresce, por osso
nomes = {g.index: g.name for g in o.vertex_groups}; peso = {}
for v in me.vertices:
    for g in v.groups: peso.setdefault(nomes[g.group], np.zeros(n))[v.index] += g.weight
soma = lambda *t: sum((w for m, w in peso.items() if any(x in m for x in t)), np.zeros(n))
orelha, rabo, cabeca, pescoco = soma('Ear'), soma('Tail'), soma('Head', 'Neck_Top'), soma('Neck_01', 'Neck2', 'Neck3', 'Neck_Top'); perna = soma('Leg', 'l_Hind', 'r_Hind') - soma('BackLeg') * 0.5; pe = soma('Ankle', 'Ball'); orelha, perna, pe = (np.clip(x, 0, 1) for x in (orelha, perna, pe))
lado = np.abs(N[:, 0]); F = np.zeros((n, 3)); F[:, 1] = 1; F[:, 2] = -0.58 * lado * (1 - np.clip(cabeca, 0, 1)) # lombo reto para trás; costela 30° para baixo
peito = np.clip(-N[:, 1] * 1.4 - 0.2, 0, 1) * (1 - np.clip(cabeca + orelha, 0, 1)); mist = lambda F, w, d: F * (1 - w[:, None]) + w[:, None] * np.array(d)
F = mist(F, peito, (0, 0.1, -1)); F = mist(F, perna, (0, 0.12, -1)); F = mist(F, np.clip(pe * 1.2 - 0.3, 0, 1) * np.clip(N[:, 2] * 2, 0, 1), (0, -1, -0.4)); F = mist(F, orelha, (0, 0.1, -1))
if rabo.max() > 0: q = P[rabo > 0.5]; d = q[q[:, 1] > np.quantile(q[:, 1], 0.9)].mean(0) - q[q[:, 1] < np.quantile(q[:, 1], 0.1)].mean(0); F = mist(F, np.clip(rabo, 0, 1), d / np.linalg.norm(d))
def solda(X): s = np.zeros((k, X.shape[1])); np.add.at(s, igual, X); return s / np.bincount(igual, minlength=k)[:, None]
grau = np.asarray(G.sum(1)); f = solda(F); nn = solda(N)
for _ in range(12): f = 0.4 * f + 0.6 * (G @ f) / np.maximum(grau, 1); f -= nn * (f * nn).sum(1, keepdims=True); f /= np.linalg.norm(f, axis=1, keepdims=True) + 1e-9
F = f[igual]
# o tom de cada lugar: 1 dourado, 0 claro, -1 creme
dorso = np.clip(N[:, 2] * 1.5 - 0.35, 0, 1) * (1 - np.clip(perna, 0, 1)); ventre = np.clip(-N[:, 2] * 1.6 - 0.1, 0, 1); nadega = np.clip(N[:, 1] * 1.5 - 0.5, 0, 1) * soma('Hind', 'Back') * (1 - rabo); dentro = np.clip(-N[:, 0] * np.sign(P[:, 0] - np.median(P[:, 0])) * 1.5, 0, 1) * perna
tom = 0.55 * dorso + 1.15 * orelha + 0.3 * np.clip(rabo, 0, 1) - 0.8 * ventre * (1 - orelha) - 0.55 * peito - 0.7 * np.clip(nadega, 0, 1) - 0.45 * dentro - 0.15 * pe - 0.15 * np.clip(cabeca, 0, 1) * (1 - orelha); t = solda(tom[:, None])
for _ in range(10): t = 0.4 * t + 0.6 * (G @ t) / np.maximum(grau, 1)
tom = t[igual, 0]
# cada ponto da foto sabe onde está no corpo
mapa = np.zeros((T, T, 11), 'f4'); tem = np.zeros((T, T), bool); V = np.concatenate([P, N, F, tom[:, None], orelha[:, None]], 1).astype('f4')
for a, b in zip(tri, lo):
    if not corpo[a[0]]: continue
    q = uv[b] * T; q = np.c_[q[:, 0] - 0.5, T - q[:, 1] - 0.5]; x0, y0 = np.maximum(np.floor(q.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(q.max(0)).astype(int) + 2, T); D = (q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (q[1, 1] - q[0, 1])
    if abs(D) < 1e-9 or x1 <= x0 or y1 <= y0: continue
    X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); w1 = ((X - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (Y - q[0, 1])) / D; w2 = ((q[1, 0] - q[0, 0]) * (Y - q[0, 1]) - (X - q[0, 0]) * (q[1, 1] - q[0, 1])) / D; w = np.stack([1 - w1 - w2, w1, w2], -1); d = w.min(-1) > -0.02
    mapa[Y[d], X[d]] = w[d] @ V[a]; tem[Y[d], X[d]] = True
iy, ix = np.nonzero(tem); Q = mapa[iy, ix]; pos, nor, flu = Q[:, :3], Q[:, 3:6], Q[:, 6:9]; nor = nor / (np.linalg.norm(nor, axis=1, keepdims=True) + 1e-9); print('pontos', len(iy))
# retalhos: o miolo das fotos, onde o fio desce reto; só o desenho do fio (a luz de fundo sai)
def fios(nome, x0, x1): a = np.asarray(Image.open(f'{AQUI}/pelo/{nome}.webp'), 'f4') / 255; f = np.stack([gaussian_filter(a[..., c], 26) for c in range(3)], -1); return (a / np.maximum(f, 0.05))[:, x0:x1]
fotos = [fios('claro', 700, 1240), fios('dourado', 700, 1240), fios('creme', 760, 1280)]
esc = 4200; raio = 0.045; arv = cKDTree(pos); det = np.ones((len(iy), 3), 'f4'); falta = np.ones(len(iy), bool); sem = rng.permutation(len(iy)); num = 0
def cola(i):
    c = np.array(arv.query_ball_point(pos[i], raio)); c = c[nor[c] @ nor[i] > 0.35]; d = pos[c] - pos[i]; g = flu[i] - nor[i] * (flu[i] @ nor[i]); g /= np.linalg.norm(g) + 1e-9; s = np.cross(g, nor[i]); a, b = d @ s, d @ g
    m = fotos[1 if Q[i, 9] > 0.45 else 2 if Q[i, 9] < -0.35 else 0]; h, w = m.shape[:2]; r = raio * esc; cx, cy = rng.uniform(r + 1, w - r - 1), rng.uniform(r + 1, h - r - 1); esp = 1 if rng.random() < 0.5 else -1
    cor = m[np.clip((cy + b * esc).astype(int), 0, h - 1), np.clip((cx + esp * a * esc).astype(int), 0, w - 1)]; borda = np.hypot(a / raio, b / raio) + 0.35 * (cor.mean(1) - 1); al = np.clip((0.95 - borda) / 0.45, 0, 1)[:, None]; det[c] = det[c] * (1 - al) + cor * al; falta[c[al[:, 0] > 0.6]] = False
for i in sem[:2600]: cola(i); num += 1
for i in sem: # o que sobrou sem pelo
    if falta[i]: cola(i); num += 1; falta[i] = False
print('retalhos', num); lin = lambda *c: np.array(c, 'f4') / 255
ouro_, claro_, creme_ = lin(190, 134, 80), lin(210, 166, 114), lin(229, 200, 160); tt = Q[:, 9:10]; base = np.where(tt > 0, claro_ + (ouro_ - claro_) * np.clip(tt, 0, 1), claro_ + (creme_ - claro_) * np.clip(-tt * 1.15, 0, 1))
ve = np.asarray(Image.fromarray((np.clip(velho[..., :3], 0, 1) * 255).astype('u1')).resize((T, T), Image.LANCZOS), 'f4') / 255; lum = ve.mean(-1); amplo = gaussian_filter(np.where(tem, lum, 0), 40) / np.maximum(gaussian_filter(tem.astype('f4'), 40), 1e-3); fino = gaussian_filter(lum, 1.6)
dobra = np.clip(fino / np.maximum(amplo, 0.05), 0.55, 1.25) ** 0.45 # rugas e dobras do modelo, de leve
pelo = (mapa[..., 10] > 0.5) | (lum > 0.28) & (ve[..., 0] - ve[..., 2] > 0.09) & (ve[..., 0] - ve[..., 1] < 0.2); masc = np.clip(gaussian_filter((gaussian_filter(pelo.astype('f4'), 2.5) > 0.6).astype('f4'), 3) * 1.6 - 0.5, 0, 1)
novo = ve.copy(); m = masc[iy, ix][:, None]; cor = np.clip(base * (1 + 0.7 * (det - 1)) * dobra[iy, ix][:, None], 0, 1); novo[iy, ix] = ve[iy, ix] * (1 - m) + cor * m
longe, pt = distance_transform_edt(~tem, return_indices=True); b = (longe > 0) & (longe < 7); novo[b] = novo[pt[0][b], pt[1][b]] # sangra para fora da emenda
fim = np.ones((T, T, 4), 'f4'); fim[..., :3] = novo; Image.fromarray((novo * 255).astype('u1')).save(sai.replace('.blend', '.png'))
if tuple(img.size) != (T, T): img.scale(T, T)
img.pixels.foreach_set(fim[::-1].ravel()); img.update(); img.pack(); bpy.ops.wm.save_as_mainfile(filepath=sai)

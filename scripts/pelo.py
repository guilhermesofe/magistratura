# PELO DO LABRADOR (guia e texturas do usuário, 27/12): pinta a foto do modelo com pelo de verdade, fio a fio, na direção certa em cada parte.
#   python3 scripts/pelo.py labrador.blend SAIDA.blend      (antes do poses.py / bichos.py; converter com foto=2048)
# Retalhos do pelo (scripts/pelo/*.webp) são colados no CORPO em 3D, virados para o lado em que o pelo cresce: o tamanho do fio é igual em todo lugar, nada estica.
# Tom: orelhas, testa e lombo dourados; peito, barriga e trás das coxas creme. Boca, olhos, unhas e almofadas ficam como eram.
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
# O NARIZ (fotos e couro do usuário, 27/12): couro preto em gominhos só na ponta, narinas em vírgula (furo redondo e o rasgo que foge para o lado), a risquinha no meio; entre o nariz e a boca volta o pelo claro
macio = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
dono = np.where(corpo)[0]; ponta = P[dono[P[dono, 1].argmin()]]; meio = np.median(P[dono, 0]); rec, alt, la = pos[:, 1] - ponta[1], pos[:, 2] - ponta[2], np.abs(pos[:, 0] - meio); print('ponta', ponta, 'meio', meio, 'pontos no nariz', int((rec < 0.03).sum()))
foc = macio(0.075, 0.05, rec) * macio(-0.075, -0.06, alt) * (cor.mean(1) >= 0) # o focinho inteiro ganha pelo; o nariz vem por cima
clarinho = np.clip((lin(224, 194, 152)) * (1 + 0.55 * (det - 1)), 0, 1); novo[iy, ix] = novo[iy, ix] * (1 - (1 - m) * foc[:, None]) + clarinho * (1 - m) * foc[:, None]
av, af = ve[iy, ix, 0], ve[iy, ix, 1]; ceu = (av > 1.42 * af) & (av < 0.45) & (rec < 0.06) & (alt < -0.02); novo[iy[ceu], ix[ceu]] = lin(26, 15, 15) # o avesso do lábio, no meio, é escuro
c_h = np.where(alt > -0.009, 0.0155, 0.0165); larg = 0.0195 * np.where(alt < -0.009, 1 - 0.28 * np.clip((-0.009 - alt) / 0.0165, 0, 1) ** 1.5, 1); fora = ((la / larg) ** 2.5 + (np.abs(alt + 0.009) / c_h) ** 2.5) ** 0.4; nz = macio(1.05, 0.95, fora) * macio(0.034, 0.026, rec)
couro = np.asarray(Image.open(f'{AQUI}/pelo/couro.webp').convert('L'), 'f4') / 255; couro = couro / np.maximum(gaussian_filter(couro, 40), 0.03); lado_ = nor[:, 1] < -0.55; u_ = pos[:, 0] * 9000; v_ = np.where(lado_, pos[:, 2], pos[:, 1]) * 9000; gomo = couro[v_.astype(int) % 1024, u_.astype(int) % 1024]
furo = np.hypot((la - 0.0082) / 0.0040, (alt + 0.0085) / 0.0046); tt_ = np.clip((la - 0.009) / 0.0095, 0, 1); rasgo = np.abs(alt - (-0.0118 - 0.0022 * tt_ + 0.0035 * tt_ ** 3)) / (0.0017 * (1 - 0.6 * tt_)) + 9 * ((la < 0.0085) | (la > 0.0188)); buraco = np.minimum(furo, rasgo); sulco = np.exp(-(la / 0.0007) ** 2) * macio(0.0, -0.008, alt)
tinta = 0.25 * gomo ** 1.2 * (0.8 + 0.5 * macio(-0.012, 0.004, alt)) * (1 + 0.5 * np.exp(-((buraco - 1.7) / 0.45) ** 2) * (alt > -0.009)); tinta = tinta * (0.1 + 0.9 * macio(0.85, 1.35, buraco)) * (1 - 0.6 * sulco) + 0.004
nzc = tinta[:, None] * np.array([1.06, 0.98, 0.97]); novo[iy, ix] = novo[iy, ix] * (1 - nz[:, None]) + nzc * nz[:, None]
risca = np.exp(-(la / 0.0009) ** 2) * macio(-0.018, -0.023, alt) * macio(0.05, 0.035, rec) * (1 - nz); novo[iy, ix] *= (1 - 0.72 * risca)[:, None]
longe, pt = distance_transform_edt(~tem, return_indices=True); b = (longe > 0) & (longe < 7); novo[b] = novo[pt[0][b], pt[1][b]] # sangra para fora da emenda
fim = np.ones((T, T, 4), 'f4'); fim[..., :3] = novo; Image.fromarray((novo * 255).astype('u1')).save(sai.replace('.blend', '.png'))
if tuple(img.size) != (T, T): img.scale(T, T)
img.pixels.foreach_set(fim[::-1].ravel()); img.update(); img.pack(); bpy.ops.wm.save_as_mainfile(filepath=sai)

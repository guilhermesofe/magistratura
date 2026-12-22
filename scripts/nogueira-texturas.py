"""Texturas das salas de Direito Administrativo, tiradas dos renders do usuário.
uso: python3 scripts/nogueira-texturas.py PLENARIO.jpg CREPUSCULO.jpg ARQUIVO.jpg SAIDA/"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
plen, crep, arq, out = sys.argv[1:5]
rng = np.random.default_rng(7)

def persp(im, quad, w, h):
    """recorta o quadrilátero (cse, csd, cid, cie) e endireita para w x h"""
    dst = [(0, 0), (w, 0), (w, h), (0, h)]; A = []; b = []
    for (x, y), (X, Y) in zip(dst, quad):
        A += [[x, y, 1, 0, 0, 0, -X * x, -X * y], [0, 0, 0, x, y, 1, -Y * x, -Y * y]]; b += [X, Y]
    return im.transform((w, h), Image.PERSPECTIVE, np.linalg.solve(np.array(A, float), np.array(b, float)), Image.BICUBIC)

K = Image.open(plen).size[0] / 2000  # as medidas abaixo valem para a imagem com 2000 px de largura
def recorte(im, x0, y0, x1, y1): return im.crop([round(v * K) for v in (x0, y0, x1, y1)])
def na_parede(im, x0, x1, topo, base, w, h, fuga=(1000, 885)):
    """trecho da parede esquerda, de frente: topo e base são as inclinações das linhas que vão ao ponto de fuga"""
    y = lambda x, m: fuga[1] - (fuga[0] - x) * m
    return persp(im, [(x * K, v * K) for x, v in ((x0, y(x0, topo)), (x1, y(x1, topo)), (x1, y(x1, base)), (x0, y(x0, base)))], w, h)

def sem_luz(a, s):  # tira o degradê da iluminação, deixa só o veio
    m = np.stack([nd.gaussian_filter(a[..., k], s, mode="nearest") for k in range(3)], -1)
    return a / np.maximum(m, 1) * a.mean((0, 1))

# madeira: painel da parede esquerda (veio em pé), mais o painel de frente do bloco
P = Image.open(plen).convert("RGB"); esq = np.asarray(na_parede(P, 294, 482, .745, -.055, 512, 1024), float)
B = np.asarray(recorte(Image.open(arq).convert("RGB"), 1084, 550, 1446, 914).resize((512, 1024), Image.LANCZOS), float)
m = np.concatenate([sem_luz(esq, (70, 26)), sem_luz(B, (70, 26))], 1)
m = m / m.mean((0, 1)) 
m = (1 + (m - 1) * .5) * np.array([128, 88, 62])  # nogueira, com o veio mais discreto
f = np.linspace(0, 1, 64)[None, :, None]; m[:, 480:544] = m[:, 480:544] * .6 + nd.gaussian_filter(m[:, 480:544], (0, 14, 0)) * .4
fino = nd.gaussian_filter(rng.standard_normal((1024, 1024)), (22, .7)); fino /= fino.std()
m *= (1 + .035 * fino)[..., None]
Image.fromarray(np.clip(m, 0, 255).astype("uint8")).save(out + "/madeira.jpg", quality=88)

# friso entalhado (parede esquerda do primeiro plano); guarda o relevo em tons
fr = na_parede(P, 242, 417, 1.002, .908, 1024, 112)  # de um medalhão ao outro: repete a cada vão
a = np.asarray(fr, float); g = a.mean(2); g = g / nd.gaussian_filter(g, (60, 90)); g = (g - g.mean()) / g.std()
f = np.linspace(0, 1, 40)[None]; g[:, -40:] = g[:, -40:] * (1 - f) + g[:, :40][:, ::-1] * f  # emenda
c = np.clip(1 + .30 * g, .25, 2.1)[..., None] * np.array([116, 77, 55])
Image.fromarray(np.clip(c, 0, 255).astype("uint8")).resize((1024, 128)).filter(ImageFilter.UnsharpMask(2, 60, 2)).save(out + "/friso.jpg", quality=90)

# capitel coríntio, de frente (o do bloco da sala do arquivo)
cp = recorte(Image.open(arq).convert("RGB"), 991, 507, 1065, 571).resize((512, 440), Image.LANCZOS).filter(ImageFilter.UnsharpMask(4, 60, 1))
a = np.asarray(cp, float); a = np.concatenate([a[:, 506:253:-1], a[:, 254:507]], 1)  # metade direita espelhada (a esquerda pegava a luz de trás)
Image.fromarray(np.clip(a / a.mean((0, 1)) * np.array([112, 74, 53]), 0, 255).astype("uint8")).save(out + "/capitel.jpg", quality=90)

# espinha de peixe (tacos de carvalho), repete sem emenda
N, W, n, mm, q = 1024, .1, 5, 14, 2
r2 = 2 ** .5; tu, tv = mm * W * r2, n * W * r2 * q  # tamanho do azulejo em metros
u, v = np.meshgrid(np.arange(N) / N * tu, np.arange(N) / N * tv)
a_, b_ = (u + v) / r2, (u - v) / r2; i, j = np.floor(a_ / W).astype(int), np.floor(b_ / W).astype(int)
k = (i - j) % (2 * n); hz = k < n
i0 = np.where(hz, i - k, i); j0 = np.where(hz, j, j - (2 * n - 1 - k))
s, d = (i0 + j0) % (2 * mm), (i0 - j0) % (2 * n * q); ident = s * 97 + d * 7919 + hz * 13
comp = np.where(hz, a_ - i0 * W, b_ - j0 * W); larg = np.where(hz, b_ - j * W, a_ - i * W)
tab = rng.random((200003, 3)); t = tab[ident % 200003]
cores = np.array([[172, 117, 70], [157, 104, 60], [184, 129, 80], [145, 93, 53], [165, 111, 67]], float)
base = cores[(t[..., 0] * 5).astype(int)] * (.93 + .14 * t[..., 1:2])
gr = nd.gaussian_filter(rng.standard_normal((512, 2048)), (1.0, 40), mode="wrap"); gr /= gr.std()
gy = ((larg / W * 90 + t[..., 1] * 400) % 512).astype(int); gx = ((comp / (n * W) * 700 + t[..., 2] * 2000) % 2048).astype(int)
base *= (1 + .07 * gr[gy, gx])[..., None]
borda = np.minimum(np.minimum(larg, W - larg), np.minimum(comp, n * W - comp)); base *= np.clip(.45 + borda / .004 * .55, .45, 1)[..., None]
Image.fromarray(np.clip(base, 0, 255).astype("uint8")).save(out + "/espinha.jpg", quality=88)
print("azulejo do piso (m):", tu, tv)

# crepúsculo: as cores saem das vidraças do render; nuvens e mata feitas aqui
C = np.asarray(Image.open(crep).convert("RGB"), float)
ys = [702, 728, 778, 800, 822, 845, 858, 868]; cor = np.array([np.median(C[round((y - 3) * K):round((y + 3) * K), round(1012 * K):round(1030 * K)], (0, 1)) for y in ys])
H, L = 1024, 2048; yy = np.linspace(702, 868, 760); ceu = np.stack([np.interp(yy, ys, cor[:, k]) for k in range(3)], -1)
ceu = np.concatenate([ceu, np.repeat(ceu[-1:], H - 760, 0)])[:, None] * np.ones((1, L, 1))
nu = nd.gaussian_filter(rng.standard_normal((H, L)), (9, 90), mode=("nearest", "wrap")); nu /= nu.std(); nu = np.clip(nu - .3, 0, 2)
ceu = ceu * (1 - .10 * nu[..., None]) + np.array([255, 190, 150]) * (.09 * nu[..., None]) * np.linspace(.4, 1, H)[:, None, None]
def linha(al, esc, seed):
    r = np.random.default_rng(seed); z = sum(nd.gaussian_filter1d(r.standard_normal(L), s, mode="wrap") * s ** .5 * p for s, p in ((90, 1.6), (22, 1), (5, .8), (1.6, .5))); return al + z / z.std() * esc
Y = np.arange(H)[:, None]
for al, esc, sd, tom in ((752, 7, 1, (92, 96, 122)), (775, 9, 2, (52, 58, 68)), (800, 16, 3, (40, 46, 44))):
    mk = np.clip((Y - linha(al, esc, sd)[None]) / 2, 0, 1)[..., None]; ceu = ceu * (1 - mk) + np.array(tom) * mk * (1 + .12 * rng.standard_normal((H, L, 1))) 
for cx, rr, al in ((330, 120, 690), (1750, 135, 680), (1130, 60, 760), (640, 70, 750)):  # copas
    x = np.arange(L)[None]; r = np.random.default_rng(cx); rui = nd.gaussian_filter(r.standard_normal((H, L)), 7); rui /= rui.std(); fo = nd.gaussian_filter(r.standard_normal((H, L)), 1.6); fo /= fo.std()
    mk = np.clip((1 - np.hypot((x - cx) / rr, (Y - al - 40) / (rr * .8)) + .13 * rui + .07 * fo) * 14, 0, 1)[..., None]; ceu = ceu * (1 - mk) + np.array([38, 44, 38]) * (1 + .25 * fo[..., None]) * mk
Image.fromarray(np.clip(ceu, 0, 255).astype("uint8")).save(out + "/crepusculo.jpg", quality=88)
# folhagem do jardim
fo = sum(nd.gaussian_filter(rng.standard_normal((256, 256)), s, mode="wrap") * s for s in (1, 2.5, 6)); fo = (fo - fo.mean()) / fo.std()
Image.fromarray(np.clip(np.array([74, 100, 50]) * (1 + .22 * fo)[..., None], 0, 255).astype("uint8")).save(out + "/folhas.jpg", quality=85)

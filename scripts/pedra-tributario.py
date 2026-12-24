"""Materiais da SALA 1 DE TRIBUTÁRIO (A Fortaleza das Limitações): cor e relevo, a partir dos materiais ENVIADOS PELO USUÁRIO sempre que existem.
A cor de cada foto é respeitada (nada de "lavar" e repintar: foi o erro de 24/12, o corten ficou laranja aceso).
  python3 scripts/pedra-tributario.py PASTA_DAS_FONTES      (pip install numpy pillow scipy)
PASTA_DAS_FONTES: slate.jpg (slate.glb do usuário), travertino.png e travertino-normal.png (imagens 0 e 2 de travertine_bathroom_showroom.glb),
pirineo.png (imagem 0 de beige_pirineo_sawn.glb), brutalista.jpg e brutalista-normal.png (imagens 0 e 3 de brutalist_interior.glb) a pasta enviados (cor "_diff_2k.jpg" e altura "_disp_2k.png" dos .zip do Poly Haven mandados pelo usuário) e as pastas corten, ardosia, concreto e tabuas
baixadas com scripts/blenderkit.py (códigos em public/modelos/CREDITOS.txt).
  X.jpg = cor | X-relevo.jpg = R,G inclinação da superfície, B aspereza (128 = a do material)"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as borra, zoom
F = sys.argv[1] + "/"; OUT = "public/galerias/salas/tributario/"; rng = np.random.default_rng(7)
abre = lambda a, n: np.asarray(Image.open(F + a).convert("RGB").resize((n, n), Image.LANCZOS)).astype(np.float32) / 255
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
srgb = lambda a: np.where(a <= .0031308, a * 12.92, 1.055 * np.clip(a, 1e-6, None) ** (1 / 2.4) - .055)
def salva(nome, a, q=82): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype("uint8")).save(OUT + nome + ".jpg", quality=q, optimize=True, progressive=True)
def media(a): return a / a.mean((0, 1), keepdims=True) * .5
def relevo(nome, n, asp, forca=1.): salva(nome + "-relevo", np.dstack([(n[..., 0] - .5) * forca + .5, (n[..., 1] - .5) * forca + .5, np.clip(.5 + (asp - asp.mean()), .1, .9)]), 85)
def inclina(h, k): return np.dstack([.5 - (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k, .5 + (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k])
N = 2048
def repete(a, n=N, m=40):
    """espalha pedaços (borda macia) até cobrir n x n sem emenda"""
    h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; b = (np.minimum(np.minimum(x, w - 1 - x) / w, np.minimum(y, h - 1 - y) / h) * 4).clip(1e-3, 1)
    out = np.zeros((n, n, 3), np.float32); s = np.zeros((n, n, 1), np.float32)
    lug = [(i * n // 6 + (j % 2) * n // 12, j * n // 6) for i in range(6) for j in range(6)] + [tuple(rng.integers(0, n, 2)) for _ in range(m - 36)]
    for px, py in lug:
        c = a[:, ::-1] if rng.random() < .5 else a; c = c[::-1] if rng.random() < .5 else c
        r = zoom(rng.random((6, 6)), (h / 6, w / 6), order=1)[:h, :w]; p = ((b * (.5 + r)) ** 5)[..., None].astype(np.float32); ix = np.ix_((np.arange(h) + py) % n, (np.arange(w) + px) % n); out[ix] += c * p; s[ix] += p
    return out / s
cinzento = lambda a: a @ np.array([.2126, .7152, .0722], np.float32)
def tom(a, k): c = cinzento(a)[..., None]; return c + (a - c) * k          # k < 1: menos saturado
def leva(a, hexa, quanto, claro=.5):
    """leva a cor média da foto até hexa (quanto: 0 a 1), guardando as manchas; claro: claridade média gravada (o código desfaz)"""
    alvo = lin(np.array([int(hexa[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)); m = a.mean((0, 1)); alvo = alvo * claro / alvo.max(); m = m * claro / m.max(); return a / a.mean((0, 1)) * (m * (1 - quanto) + alvo * quanto)
plana = lambda a, r=90: a / np.maximum(borra(a, (r, r, 0), mode="reflect"), 1e-4)
# ARDÓSIA: SÓ a pedra do usuário: o grão fino e deitado, em placas lisas, com ondas muito suaves de clivagem
t = Image.open(F + "slate.jpg"); g = lin(np.asarray(t.crop((2050, 900, 3850, 2700)).resize((1200, 1200), Image.LANCZOS)).astype(np.float32) / 255); g = repete(tom(plana(g), .35))
nuvem = borra(rng.random((N, N)), (26, 150), mode="wrap"); nuvem = (nuvem - nuvem.mean()) / nuvem.std()
salva("ardosia", srgb(media(g ** 1.35 * (1 + .07 * nuvem)[..., None])), 86)
gl = cinzento(g); h1 = gl - borra(gl, 6, mode="wrap"); nr = abre("ardosia/foto2.png", N); nr = nr - nr.mean((0, 1)); n = inclina(h1, .5); n[..., :2] += nr[..., :2] * .16; relevo("ardosia", n, (gl - gl.mean()) * .5)
# BASALTO dos expositores: a rocha lascada, com pouco contraste
cinza = lin(abre("ardosia/foto0.png", N))[..., 0]; amb = abre("ardosia/foto4.png", N)[..., 0]
salva("rocha", srgb(media(np.repeat(cinza[..., None] ** .55, 3, 2)))[::2, ::2]); relevo("rocha", abre("ardosia/foto2.png", N)[::2, ::2], amb[::2, ::2] * .2)
# do Poly Haven (enviados pelo usuário): cor e altura (16 bits)
alto = lambda a, n: np.asarray(Image.open(F + "enviados/" + a + "_disp_2k.png").convert("I").resize((n, n), Image.BICUBIC)).astype(np.float32) / 65535
def polido(nome, a, forca, q=84):
    c = lin(abre(f"enviados/{a}_diff_2k.jpg", N)); g = cinzento(c / c.mean()); h = alto(a, N); salva(nome, srgb(media(c ** 1.3)), q); relevo(nome, inclina(h - borra(h, 40, mode="wrap"), forca), (g - g.mean()) * -.3)
polido("forma", "concrete_wall_009", 9); polido("escovado", "brushed_concrete_04", 5)
# CORTEN: as manchas da ferrugem do usuário (rusty_metal_05). A metade de baixo (riscada) vira a de cima, espelhada; os restos de tinta clara são tapados pela ferrugem em volta
def sem_riscos(a): o = np.roll(a, 960, 0)[:, ::-1]; y = np.arange(N); k = np.clip(np.minimum(y - 1000, 2030 - y) / 60, 0, 1).astype(np.float32).reshape(-1, *[1] * (a.ndim - 1)); return a * (1 - k) + o * k
c = sem_riscos(lin(abre("enviados/rusty_metal_05_diff_2k.jpg", N))); h = sem_riscos(alto("rusty_metal_05", N)); g = cinzento(c)
f = borra(np.clip((c[..., 0] / (c[..., 2] + .01) - 1.8) / 2, 0, 1) * np.clip((.34 - g) / .14, 0, 1), 1.5)[..., None]; fundo = borra(c * f, (30, 30, 0), mode="wrap") / (borra(f, (30, 30, 0), mode="wrap") + 1e-3)
r = c * f + fundo * (1 - f); r = np.clip(r / r.mean((0, 1)), .2, 2.2) ** .42                    # inteira, ela vira camuflagem: entra como mancha sobre a chapa lisa (corten do BlenderKit)
c = leva(tom(lin(abre("corten/foto0.png", N)), .8), "7E3A26", .6); c = c.mean((0, 1)) + (c - c.mean((0, 1))) * .6; c = c * r / r.mean((0, 1))
salva("corten", srgb(np.clip(c, 0, 1)), 86); g = cinzento(c); n = inclina(borra(h, 1) - borra(h, 30, mode="wrap"), 5); n[..., :2] += (abre("corten/foto2.png", N)[..., :2] - .5) * .9; relevo("corten", n, (g - g.mean()) * -.6)
# TRAVERTINO do usuário (Travertine Cross Cut), com o relevo dele, puxado para #C8B9A6
c = lin(abre("travertino.png", N)); c = leva(tom(c, .8), "C8B9A6", .75, .55); salva("travertino", srgb(np.clip(c.mean((0, 1)) + (c - c.mean((0, 1))) * 1.25, 0, 1)), 86); relevo("travertino", abre("travertino-normal.png", N), cinzento(c) * -.4, 1.3)
# CALCÁRIO do piso: o Pirineo serrado do usuário
c = repete(plana(lin(abre("pirineo.png", 1200)), 120)); k = cinzento(lin(abre("travertino.png", N))); k = borra(k, 14, mode="wrap") / k.mean(); c = leva(c * (k ** .6)[..., None], "A89C8A", .6)
salva("calcario", srgb(np.clip(c, 0, 1)), 84); gl = cinzento(c); relevo("calcario", inclina(gl - borra(gl, 8, mode="wrap"), .25), (gl - gl.mean()) * -.3)
# CONCRETO: as manchas e o desgaste do "Brutalist Interior" do usuário (24 placas, sem as juntas) + o grão fino e as tábuas de fôrma. 2048 px = 4,8 m
def placas(arq, linear):
    t = Image.open(F + arq).convert("RGB"); l, a = t.width / 6, t.height / 4; out = []
    for i in range(6):
        for j in range(4): c = np.asarray(t.crop((int(i * l + 22), int(j * a + 22), int((i + 1) * l - 22), int((j + 1) * a - 22))).resize((620, 980), Image.BICUBIC)).astype(np.float32) / 255; out.append(lin(c) if linear else c)
    return out
def mosaico(ps, sem):
    r = np.random.default_rng(sem); h, w = ps[0].shape[:2]; y, x = np.mgrid[0:h, 0:w]; b = (np.minimum(np.minimum(x, w - 1 - x) / w, np.minimum(y, h - 1 - y) / h) * 4).clip(1e-3, 1); out = np.zeros((N, N, 3), np.float32); s = np.zeros((N, N, 1), np.float32)
    for i in range(6):
        for j in range(5): c = ps[r.integers(24)]; m = zoom(r.random((7, 5)), (h / 7, w / 5), order=1)[:h, :w]; p = ((b * (.4 + m)) ** 4)[..., None].astype(np.float32); ix = np.ix_((np.arange(h) + j * N // 5 + (i % 2) * N // 10) % N, (np.arange(w) + i * N // 6) % N); out[ix] += c * p; s[ix] += p
    return out / s
dobra = lambda a: np.tile(a, (2, 2, 1)); m = mosaico([c / c.mean() for c in placas("brutalista.jpg", True)], 4)
b = np.tile(lin(abre("tabuas/foto0.png", 512)), (4, 4, 1)); k = dobra(lin(abre("concreto/foto0.png", 1024))); asp = dobra(abre("concreto/foto1.png", 1024))[..., 0]; gm = cinzento(m)
salva("concreto", srgb(media(m ** 1.5 * (b / b.mean()) ** .35 * (k / k.mean()))), 85)
n = mosaico(placas("brutalista-normal.png", False), 4)[..., :2]; nt = np.tile(abre("tabuas/foto2.png", 512), (4, 4, 1))[..., :2]; nk = dobra(abre("concreto/foto2.png", 1024))[..., :2]
relevo("concreto", .5 + (n - n.mean((0, 1))) * 1.05 + (nt - .5) * .6 + (nk - .5) * .6, asp * .3 - gm * .2)
# (a vista das janelas, desfiladeiro.jpg, vem de scripts/canion-tributario.html)

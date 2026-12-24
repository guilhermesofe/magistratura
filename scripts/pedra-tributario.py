"""Materiais da SALA 1 DE TRIBUTÁRIO (A Fortaleza das Limitações): cor e relevo, a partir dos materiais ENVIADOS PELO USUÁRIO sempre que existem.
A cor de cada foto é respeitada (nada de "lavar" e repintar: foi o erro de 24/12, o corten ficou laranja aceso).
  python3 scripts/pedra-tributario.py PASTA_DAS_FONTES      (pip install numpy pillow scipy)
PASTA_DAS_FONTES: slate.jpg (slate.glb do usuário), travertino.png e travertino-normal.png (imagens 0 e 2 de travertine_bathroom_showroom.glb),
pirineo.png (imagem 0 de beige_pirineo_sawn.glb) a pasta enviados (cor "_diff_2k.jpg" e altura "_disp_2k.png" dos .zip do Poly Haven mandados pelo usuário) e a pasta ardosia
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
# ROCHA (só a vista do cânion usa, scripts/canion-tributario.html): a rocha lascada, com pouco contraste
cinza = lin(abre("ardosia/foto0.png", N))[..., 0]; amb = abre("ardosia/foto4.png", N)[..., 0]
salva("rocha", srgb(media(np.repeat(cinza[..., None] ** .55, 3, 2)))[::2, ::2]); relevo("rocha", abre("ardosia/foto2.png", N)[::2, ::2], amb[::2, ::2] * .2)
# do Poly Haven (enviados pelo usuário): cor e altura (16 bits)
alto = lambda a, n: np.asarray(Image.open(F + "enviados/" + a + "_disp_2k.png").convert("I").resize((n, n), Image.BICUBIC)).astype(np.float32) / 65535
def polido(nome, a, forca, q=84):
    c = lin(abre(f"enviados/{a}_diff_2k.jpg", N)); g = cinzento(c / c.mean()); h = alto(a, N); salva(nome, srgb(media(c ** 1.3)), q); relevo(nome, inclina(h - borra(h, 40, mode="wrap"), forca), (g - g.mean()) * -.3)
polido("forma", "concrete_wall_009", 9); polido("escovado", "brushed_concrete_04", 5); polido("seixo", "gravel_concrete_04", 5)
# CORTEN: o "Rust Coarse 01" do usuário, com a cor da própria foto; só se igualam os clarões largos, para as placas casarem
c = lin(abre("enviados/rust_coarse_01_diff_2k.jpg", N)); m = c.mean((0, 1)); print("corten, cor média", m); c = c / (borra(c, (260, 260, 0), mode="wrap") / m) ** .5; c = c * .4 / c.mean((0, 1)).max(); h = alto("rust_coarse_01", N); g = cinzento(c); g = g / g.mean()
salva("corten", srgb(np.clip(c, 0, 1)), 86); relevo("corten", inclina(borra(h, .7) - borra(h, 40, mode="wrap"), 9), (g - 1) * -.25)
# LATÃO: só a pátina do Metal042A (ambientCG, enviado pelo usuário), com o contraste acentuado; a cor é a do ouro()
g = cinzento(lin(abre("enviados/metal042a.jpg", 1024))); g = g / g.mean(); g = np.clip(1 + (g - 1) * 7, .3, 1.7) * .4; salva("latao", srgb(np.repeat(g[..., None], 3, 2)), 86)
# TRAVERTINO do usuário (Travertine Cross Cut), com o relevo dele, puxado para #C8B9A6
c = lin(abre("travertino.png", N)); c = leva(tom(c, .8), "C8B9A6", .75, .55); salva("travertino", srgb(np.clip(c.mean((0, 1)) + (c - c.mean((0, 1))) * 1.25, 0, 1)), 86); relevo("travertino", abre("travertino-normal.png", N), cinzento(c) * -.4, 1.3)
# CALCÁRIO do piso: o Pirineo serrado do usuário
c = repete(plana(lin(abre("pirineo.png", 1200)), 120)); k = cinzento(lin(abre("travertino.png", N))); k = borra(k, 14, mode="wrap") / k.mean(); c = leva(c * (k ** .6)[..., None], "A89C8A", .6)
salva("calcario", srgb(np.clip(c, 0, 1)), 84); gl = cinzento(c); relevo("calcario", inclina(gl - borra(gl, 8, mode="wrap"), .25), (gl - gl.mean()) * -.3)
# (a vista das janelas, desfiladeiro.jpg, vem de scripts/canion-tributario.html)
# FRISO DOS PEDESTAIS: concreto do vaso enviado pelo usuário (ferramentas/galeria/pedestais/vaso-concreto-hexagonal.glb). friso/faceNc.png e faceNp.png = cada face do vaso vista de frente (0,6 x 0,9 m, 1200 x 1800),
# cor e profundidade (R + G/255, de 0,3 a 0,8 m). Seis trechos inteiros, lado a lado, viram uma faixa de 3 x 0,35 m que se repete; a mancha grande (chuva, musgo) é igualada, o grão e as sombras são os da foto.
import cv2
FW, FH, E = 4096, 512, 40; cor = np.zeros((FH, FW, 3)); alt = np.zeros((FH, FW)); peso = np.zeros((FH, FW)); lar = FW / 6
for k, (i, y0, y1) in enumerate([(0, 1000, 1630), (4, 180, 750), (2, 1080, 1640), (5, 180, 760), (1, 1210, 1640), (2, 180, 770)]):
    c = (cv2.imread(f"{F}friso/face{i}c.png")[..., ::-1] / 255.) ** 2.2; q = cv2.imread(f"{F}friso/face{i}p.png")[..., ::-1].astype(float); h = -(q[..., 0] + q[..., 1] / 255) / 255 * .5
    a, b = c[y0:y1, 120:1090], h[y0:y1, 120:1090]; b = b - cv2.GaussianBlur(b, (0, 0), 90); m = cv2.GaussianBlur(a, (0, 0), 90); a = a / m; l = a.mean(2, keepdims=True); a = 1 + (l - 1) * .27 / l.std() + (a - l) * .5
    w = int(round(lar)) + E; a = cv2.resize(a, (w, FH), interpolation=cv2.INTER_AREA); b = cv2.resize(b, (w, FH), interpolation=cv2.INTER_AREA); r = np.clip(np.minimum(np.arange(w) + 1, w - np.arange(w)) / E, 0, 1)
    x = (np.arange(w) + int(round(k * lar))) % FW; cor[:, x] += a * r[None, :, None]; alt[:, x] += b * r; peso[:, x] += r
cor /= peso[..., None]; alt /= peso; cor = cor * np.array([1.03, 1., .95]); cor = np.clip(cor / cor.mean() * .5, 0, 1)
g = cor.mean(2); fino = g - cv2.GaussianBlur(g, (0, 0), 3); H_ = alt + fino * .0016; mpp = 3 / FW
dx = (np.roll(H_, -1, 1) - np.roll(H_, 1, 1)) / (2 * mpp); dy = np.gradient(H_, axis=0) / (.35 / FH)
salva("friso", srgb(cor), 86); relevo("friso", np.dstack([.5 - dx * .4, .5 + dy * .4, np.ones_like(dx)]), (g - g.mean()) * -.2)
# LISO: a moldura dos pedestais é o concreto escovado, menor para carregar depressa
for x in ("", "-relevo"): Image.open(OUT + "escovado" + x + ".jpg").resize((1024, 1024), Image.LANCZOS).save(OUT + "liso" + x + ".jpg", quality=80, optimize=True, progressive=True)

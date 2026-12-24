"""Materiais da SALA 1 DE TRIBUTÁRIO (A Fortaleza das Limitações): cor (média linear 0,5; a cor final vem do código) e relevo.
  python3 scripts/pedra-tributario.py PASTA_DAS_FONTES      (pip install numpy pillow scipy)
PASTA_DAS_FONTES: slate.jpg (textura do slate.glb enviado pelo usuário) e as pastas corten, ardosia, concreto e tabuas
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
# ARDÓSIA: o grão é o da pedra do usuário (sem a mancha de luz da foto); as lascas grandes vêm do relevo da rocha, bem achatado
t = Image.open(F + "slate.jpg"); g = np.asarray(t.crop((2050, 900, 3850, 2700)).resize((900, 900), Image.LANCZOS)).astype(np.float32) / 255
g = lin(g); g = g / np.maximum(borra(g, (90, 90, 0)), 1e-4); g = repete(g)
rocha = abre("ardosia/foto3.png", N)[..., 0]; nr = abre("ardosia/foto2.png", N); amb = abre("ardosia/foto4.png", N)[..., 0]
gl = g.mean(-1); hg = gl - borra(gl, 3, mode="wrap"); ng = inclina(hg, .35)
cinza = lin(abre("ardosia/foto0.png", N))[..., 0]; claro = cinza / np.maximum(borra(cinza, 60, mode="wrap"), 1e-4)
cor = media(g ** 1.25 * (.55 + .45 * np.clip(claro, 0, 2.2))[..., None] * (.82 + .36 * borra(rng.random((N, N)), 120, mode="wrap")[..., None] * 1))
salva("ardosia", srgb(cor)); n = np.dstack([.5 + (nr[..., 0] - nr[..., 0].mean()) * .62, .5 + (nr[..., 1] - nr[..., 1].mean()) * .62]) + (ng - .5); relevo("ardosia", n, amb * .25)
# ROCHA (basalto dos expositores): a mesma rocha, inteira
salva("rocha", srgb(media(np.repeat(cinza[..., None], 3, 2)))[::2, ::2]); relevo("rocha", nr[::2, ::2], amb[::2, ::2] * .2)
c = lin(abre("corten/foto0.png", N)); salva("corten", srgb(np.clip(media(c), 0, 1))); relevo("corten", abre("corten/foto2.png", 1024), abre("corten/foto1.png", 1024)[..., 0] * .8, 1.4)
# CONCRETO de fôrma: a cor manchada do concreto + as tábuas
b = np.tile(lin(abre("tabuas/foto0.png", 1024)), (2, 2, 1)); k = lin(abre("concreto/foto0.png", N)); m = abre("concreto/foto1.png", N)[..., 0]
salva("concreto", srgb(media((b / b.mean()) ** 1.5 * (k / k.mean()) * (.7 + .6 * m / m.mean() * .5)[..., None]))[::2, ::2])
nt = np.tile(abre("tabuas/foto2.png", 1024), (2, 2, 1)); nk = abre("concreto/foto2.png", N); relevo("concreto", (nt[..., :2] - .5 + (nk[..., :2] - .5) * .5 + .5)[::2, ::2], m[::2, ::2] * .4)
# DESFILADEIRO de basalto com névoa dourada: paredões em camadas, do longe para o perto
W, H = 3072, 1536; y, x = np.mgrid[0:H, 0:W].astype(np.float32); u = x / W - .5; v = 1 - y / H  # v: 0 no pé, 1 no alto
sol = np.exp(-((u - .03) ** 2 / .03 + (v - .62) ** 2 / .10)); ceu = np.array([.80, .84, .86]) * (.72 + .28 * v)[..., None] + np.array([1.0, .80, .52]) * (sol * .55)[..., None]
img = np.clip(ceu, 0, 1.4); foto = lin(abre("ardosia/foto1.png", N)); foto = foto / foto.mean()
def ruido(n, sem, o=5):
    r = np.random.default_rng(sem + 99); s = np.zeros(n, np.float32)
    for k in range(o): p = r.random(5 * 2 ** k + 3); s += np.interp(np.linspace(0, len(p) - 1, n), np.arange(len(p)), p) * .55 ** k
    return (s - s.min()) / (s.max() - s.min())
for i, (abert, alt, esc, nev) in enumerate([(.05, .60, .30, .80), (.10, .72, .42, .58), (.165, .86, .62, .34), (.25, 1.02, .95, .12)]):
    for lado in (-1, 1):
        d = (u * lado - abert - .015 * i)  # distância da beira do vão para dentro do paredão
        beira = ruido(H, 31 * i + lado + 5, 6)[:, None] * .06; perfil = ruido(W, 17 * i + lado + 3, 6)[None] * .16
        degrau = np.floor(np.clip((d + .02) * 14, 0, 5)) / 5 * .10
        topo = alt * (.62 + 2.4 * np.clip(d, 0, .16)) + perfil - .08 + degrau
        dentro = (d + (1 - v) * .12 - beira) ; mas = np.clip(dentro * W / 5, 0, 1) * np.clip((topo - v) * H / 5, 0, 1)
        fx = ((x * (1.6 / esc) * .55 + 500 * i + 900 * lado) % N).astype(int); fy = ((y * (1.0 / esc) * .5 + 300 * i) % N).astype(int)
        r = foto[fy, fx]; col = .72 + .5 * ruido(W, 91 * i + lado, 9)[None] # colunas de basalto
        luzl = np.clip(.45 + 3.2 * np.exp(-np.clip(dentro, 0, 1) * 26), 0, 2.2) # a beira que olha para o sol clareia
        pedra = (r ** 1.15).mean(-1, keepdims=True) * np.array([.115, .108, .098]) * (col * luzl)[..., None] + r * .012
        verde = np.clip((topo - v) * 14, 0, 1); pedra = pedra * (.75 + .25 * verde)[..., None] + np.array([.05, .06, .02]) * (1 - verde)[..., None] * .8
        nm = np.clip(nev + (1 - nev) * (np.exp(-v * 3.4) * .75 + .1 * ruido(H, 7 * i + 1, 4)[:, None]), 0, 1); ouro = np.array([.95, .80, .58]) * (.55 + .5 * sol)[..., None] + np.array([.12, .15, .17]) * (v * .6)[..., None]
        p = pedra * (1 - nm)[..., None] + ouro * nm[..., None]; img = img * (1 - mas)[..., None] + p * mas[..., None]
    img = borra(img, (1.6 - .4 * i, 1.6 - .4 * i, 0)) if i < 3 else img
# (não usado: a vista agora vem do cânion do usuário, scripts/canion-tributario.html)
# salva("desfiladeiro", srgb(np.clip(img, 0, 1)), 84)

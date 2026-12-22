"""Pedras das salas de Constitucional, com FOTO + RELEVO + BRILHO dos materiais enviados pelo usuário
em public/modelos/superfícies/marmores:  python3 scripts/pedra-civica.py   (pip install numpy pillow)
Cada pedra vira um "bloco de pedreira" que repete sem emenda; as placas, as juntas e o chanfro são feitos em src/pedraCivica.ts.
  X.jpg = cor | X-relevo.jpg = R,G inclinação da superfície, B aspereza (escuro = polido)
travertino (paredes) = fire_pit | crema (piso, bordas, cubo, blocos e arcos) = Crema Marfil do BlenderKit, escolhido pelo usuário
noce (sala noturna) = travertine_bathroom_showroom. O travertino bege desse mesmo arquivo foi RECUSADO pelo usuário."""
import io, json, struct
import numpy as np
from PIL import Image, ImageFilter
M = "public/modelos/superfícies/marmores/"; rng = np.random.default_rng(5)
def foto(arq, i):
    b = open(M + arq + ".glb", "rb").read(); l = struct.unpack("<I", b[12:16])[0]; g = json.loads(b[20:20 + l]); v = g["bufferViews"][g["images"][i]["bufferView"]]
    return Image.open(io.BytesIO(b[28 + l + v.get("byteOffset", 0):][:v["byteLength"]])).convert("RGB")
def num(im, w, h): return np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32)
def plana(im, w, h, media, contraste=1., cor=1.):
    """tira a mancha de luz da foto e põe a cor média pedida, sem perder os veios. cor: quanto fica da cor própria dos veios"""
    a = num(im, w, h); big = np.asarray(im.resize((w, h)).filter(ImageFilter.GaussianBlur(w // 4))).astype(np.float32)
    r = a / np.maximum(big, 1); cinza = r.mean(-1, keepdims=True); r = cinza + (r - cinza) * cor
    return (1 + (r / r.mean((0, 1)) - 1) * contraste) * np.array(media, np.float32)
def pedreira(camadas, N, n=26):
    """espalha pedaços da pedra (com a borda macia) num quadrado N x N que repete sem emenda e sem desenho repetido"""
    h, w = camadas[0].shape[:2]; y, x = np.mgrid[0:h, 0:w]; borda = np.minimum(np.minimum(x, w - 1 - x) / (w * .22), np.minimum(y, h - 1 - y) / (h * .22)).clip(1e-3, 1)
    soma = np.zeros((N, N, 1), np.float32); out = [np.zeros((N, N, 3), np.float32) for _ in camadas]
    lugares = [((k % 4 + .5 * (k // 4 % 2)) * N // 4, (k // 4) * N // 6) for k in range(24)] + [tuple(rng.integers(0, N, 2)) for _ in range(n - 24)]
    for a, b in lugares:
        gira = rng.random() < .5; ruido = np.asarray(Image.fromarray(rng.random((6, 10)).astype(np.float32)).resize((w, h), Image.BICUBIC))
        p = ((borda * (.55 + .9 * ruido)) ** 6)[..., None].astype(np.float32); ix = np.ix_((np.arange(h) + int(b)) % N, (np.arange(w) + int(a)) % N); soma[ix] += p
        for o, c in zip(out, camadas):
            q = c
            if gira: # meia-volta: a inclinação do relevo também vira
                q = c[::-1, ::-1]; q = np.dstack([255 - q[..., 0], 255 - q[..., 1], q[..., 2]]) if c is not camadas[0] else q
            o[ix] += q * p
    return [o / soma for o in out]
def salvar(nome, cor, relevo, q=84):
    for n, a, qq in ((nome, cor, q), (nome + "-relevo", relevo, 86)):
        Image.fromarray(np.clip(a, 0, 255).astype("uint8")).save(f"public/galerias/salas/civica/{n}.jpg", quality=qq, optimize=True, progressive=True)
def relevo(normal, aspera, w, h):
    n = num(normal, w, h); return np.dstack([n[..., 0], n[..., 1], aspera])
# travertino: 3 m; os furinhos (mapa de sombra da pedra) ficam foscos, a face fica lisa
poros = num(foto("fire_pit", 3), 1024, 512)[..., 0]
salvar("travertino", *pedreira([plana(foto("fire_pit", 0), 1024, 512, (231, 224, 210), 1.1), relevo(foto("fire_pit", 2), 150 + (255 - poros) * .4, 1024, 512)], 2048), 80)
# Crema Marfil: já repete sozinho; o brilho vem do mapa de aspereza dele (os veios são mais foscos)
b = num(Image.open(M + "crema_marfil_brilho.jpg").convert("L"), 2048, 2048); alt = b - b.mean(); gx = np.roll(alt, -1, 1) - np.roll(alt, 1, 1); gy = np.roll(alt, -1, 0) - np.roll(alt, 1, 0)
salvar("crema", plana(Image.open(M + "crema_marfil.jpg").convert("RGB"), 2048, 2048, (234, 223, 204), 1.15, .8), np.dstack([128 + gx * .5, 128 - gy * .5, 128 + alt * 3.2]))
salvar("noce", *pedreira([plana(foto("travertine_bathroom_showroom", 3), 1024, 512, (112, 92, 72), .9, .7), relevo(foto("travertine_bathroom_showroom", 5), np.full((512, 1024), 128, np.float32), 1024, 512)], 1024))

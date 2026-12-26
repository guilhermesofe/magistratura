"""Ardósia lascada das Salas 9 e 10 de Tributário, a partir do "Weathered Slate Rock" (KID, BlenderKit).
  python3 scripts/blenderkit.py baixar 07c707b1-cf7b-4ec7-a877-5b3a9ad06ba8 PASTA resolution_4K ; python3 scripts/ardosia-lascada.py PASTA
Sai lascada.jpg (cor em torno do cinza médio) e lascada-relevo.jpg (R,G = relevo; B = aspereza)."""
import sys
import numpy as np
from PIL import Image, ImageFilter
P, T = sys.argv[1], "public/galerias/salas/tributario/"
def abre(n, modo): return np.asarray(Image.open(f"{P}/foto{n}.png").convert(modo).resize((2048, 2048), Image.LANCZOS)).astype("f")
def borra(a, r):  # a pedra emenda nas bordas: borra com a vizinha
    m = 4 * r; q = np.pad(a, m, mode="wrap"); return np.asarray(Image.fromarray(np.clip(q, 0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(r))).astype("f")[m:-m, m:-m]
cor, nor, asp = abre(0, "RGB"), abre(2, "RGB"), abre(3, "L")
cinza = cor.mean(2); liso = cinza / np.maximum(borra(cinza, 60), 1)  # tira as manchas grandes, que se repetiriam
quina = ((nor[..., 0] - 127.5) * 0.5 + (nor[..., 1] - 127.5) * 0.8) / 127.5  # a lasca virada para cima e para a luz clareia
v = np.clip(1 + (liso - 1) * 0.75 + quina * 0.42, 0.3, 2.1)[..., None] * (1 + (cor / np.maximum(cinza[..., None], 1) - 1) * 0.6)
v = v / v.mean((0, 1)) * 127.5; Image.fromarray(np.clip(v, 0, 255).astype("uint8")).save(T + "lascada.jpg", quality=80)
r = np.stack([nor[..., 0], nor[..., 1], np.clip(127.5 + (asp - asp.mean()) * 0.8, 0, 255)], 2); r[..., :2] = 127.5 + (r[..., :2] - r[..., :2].mean((0, 1))) * 0.8
Image.fromarray(np.clip(r, 0, 255).astype("uint8")).save(T + "lascada-relevo.jpg", quality=80); print("cor", v.std(), "relevo", r.std((0, 1)))

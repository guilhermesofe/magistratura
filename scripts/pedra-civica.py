"""Gera as pedras das salas de Constitucional (repetem sem emenda, 2,4 m por repetição):
travertino.jpg (paredes, blocos de 1,2 x 0,6 m) e marmore.jpg (piso, placas de 1,2 m).  python3 scripts/pedra-civica.py"""
import numpy as np
from PIL import Image
N = 1024; rng = np.random.default_rng(7); fy = np.fft.fftfreq(N)[:, None] * N; fx = np.fft.fftfreq(N)[None, :] * N
def ruido(ax, ay, p):  # ruído periódico; ax, ay esticam o grão
    k = np.sqrt((fx * ax) ** 2 + (fy * ay) ** 2); k[0, 0] = 1
    r = np.real(np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * k ** -p * (k > 0.9))); return (r - r.mean()) / r.std()
def salvar(a, nome, q): Image.fromarray(np.clip(a, 0, 255).astype("uint8")).save(f"public/galerias/salas/civica/{nome}.jpg", quality=q, optimize=True)
y, x = np.mgrid[0:N, 0:N]
# travertino: veios deitados, poros alongados, cada bloco com um tom
faixa = ruido(5, .8, 1.5); fino = ruido(9, 1, .9); poro = ruido(3.2, 1, .55); tom = np.zeros((N, N)); junta = np.zeros((N, N))
for l in range(4):
    for c in range(2):
        x0 = c * 512 + (256 if l % 2 else 0); m = (y // 256 == l) & (((x - x0) % N) < 512); tom[m] = rng.uniform(-1, 1)
        d = np.minimum((x - x0) % 512, 511 - (x - x0) % 512); junta = np.maximum(junta, np.where(m, np.clip(1.6 - d, 0, 1), 0))
junta = np.maximum(junta, np.clip(1.6 - np.minimum(y % 256, 255 - y % 256), 0, 1))
v = 1 + .022 * faixa + .016 * fino + .018 * tom - .13 * np.clip(poro - 2.1, 0, 1) - .2 * junta
q = np.clip(faixa * .5 + tom * .4, -1.5, 1.5)
salvar(np.stack([229 * v + 1.5 * q, 221 * v, 206 * v - 2.5 * q], -1), "travertino", 82)
# mármore claro do piso: nuvens e veios suaves; junta fina entre placas
n1 = ruido(1, 1.3, 1.9); veio = np.exp(-np.abs(ruido(1, 1, 1.75) + .5 * n1) / .14); d = np.minimum(np.minimum(x % 512, 511 - x % 512), np.minimum(y % 512, 511 - y % 512))
v = 1 + .02 * n1 - .03 * veio - .13 * np.clip(1.6 - d, 0, 1)
salvar(np.stack([236 * v, 230 * v, 219 * v - 1.5 * n1], -1), "marmore", 84)

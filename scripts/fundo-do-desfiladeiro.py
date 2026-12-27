"""TRIBUTÁRIO, Sala 1: o fundo do vale (desfiladeiro-fundo.jpg), que continua a volta do desfiladeiro.jpg sem emenda.
A foto da volta é aberta 1,3 vez (z=1.3) e olha para rumo=180; esta conta põe a foto tirada de cima (scripts/canion-tributario.html com &fundo=3072) na mesma abertura.
uso: python3 -I scripts/fundo-do-desfiladeiro.py FUNDO.png"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
Z, RUMO, B, N = 1.3, np.pi, .5, 2048; f = (np.asarray(Image.open(sys.argv[1]).convert("RGB")) / 255.) ** 2.2; m = len(f)
c = (np.arange(N) + .5) / N * 2 - 1; x, y = np.meshgrid(c, -c); rho = np.hypot(x, y).clip(1e-3, 1.02); az = np.arctan2(x, y); a = -az * Z + RUMO; t = -B / rho * Z
X, Y = np.sin(a) / -t * B, np.cos(a) / -t * B; g = [((1 - Y) / 2 * m - .5).clip(0, m - 1), ((1 + X) / 2 * m - .5).clip(0, m - 1)]
Image.fromarray((np.dstack([map_coordinates(f[..., k], g, order=1) for k in range(3)]) ** (1 / 2.2) * 255).round().astype("u1")).save("public/galerias/salas/tributario/desfiladeiro-fundo.jpg", quality=84, optimize=True)

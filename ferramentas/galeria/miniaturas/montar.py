"""junta os quadros gravados num WebP animado, em volta perfeita: os últimos quadros se fundem com os que vêm antes do primeiro. uso: montar.py <pasta dos quadros> <saída> simbolo…"""
import sys
from PIL import Image
L, COL, N, EXTRA, T = 256, 10, 80, 10, 136
for s in sys.argv[3:]:
    g = Image.open(f"{sys.argv[1]}/{s}.jpg").convert("RGB"); q = [g.crop((i % COL * L, i // COL * L, i % COL * L + L, i // COL * L + L)).resize((T, T), Image.LANCZOS) for i in range(N + EXTRA)]; antes, f = q[:EXTRA], q[EXTRA:]
    for k in range(EXTRA): f[N - EXTRA + k] = Image.blend(f[N - EXTRA + k], antes[k], (k + 1) / (EXTRA + 1))
    f[0].save(f"{sys.argv[2]}/{s}.webp", save_all=True, append_images=f[1:], duration=100, loop=0, quality=62, method=4, minimize_size=False)

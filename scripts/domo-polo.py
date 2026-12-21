# Suaviza o zênite (fim de baixo) das fotos de céu 4:1: borra cada linha na horizontal com largura que cresce como 1/cos(elevação),
# o que equivale a um borrão de tamanho constante no céu; perto do polo vira a média da linha (sem riscos puxados para um ponto).
import sys, numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
a = np.asarray(Image.open(src).convert("RGB")).astype(np.float64)
H, W, _ = a.shape
out = a.copy()
for y in range(H):
    e = np.radians(90.0 * (y + 0.5) / H)          # 0 em cima (horizonte) a 90° embaixo (zênite)
    c = max(np.cos(e), 1e-4)
    t = min(1.0, max(0.0, (np.degrees(e) - 66.0) / 18.0)); t = t * t * (3 - 2 * t)  # entra aos poucos de 66° a 84° (sem anéis)
    r = int(W * (12.0 / 360.0) / c / 2 * t)        # meia largura do borrão, em px (até 12° de céu)
    if r < 2: continue
    if r >= W // 2: out[y] = a[y].mean(axis=0); continue
    row = np.concatenate([a[y, -r:], a[y], a[y, :r + 1]])
    cs = np.cumsum(np.vstack([np.zeros((1, 3)), row]), axis=0)
    out[y] = (cs[2 * r + 1: 2 * r + 1 + W] - cs[:W]) / (2 * r + 1)
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(dst, quality=92)

"""Fotos do jardim do Administrativo: pedrisco do caminho (dry_river_pebbles, Poly Haven, CC0) e a roseira-fina com a flor pintada de rosa-chá.
python3 -I scripts/jardim-fotos.py PASTA_DO_BICHO   (a pasta onde bichos.py deixou roseira-fina.*; depois: node scripts/bichos.mjs PASTA/roseira-cha 5000)"""
import sys, os, shutil, numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"; P = sys.argv[1] + "/"
a = np.asarray(Image.open(R + "ferramentas/galeria/polyhaven/dry_river_pebbles-cor.webp").convert("RGB").resize((1024, 1024), Image.LANCZOS)).astype(float) / 255; l = a ** 2.2; g = l.mean(-1, keepdims=True); l = g + (l - g) * 0.8; l *= np.array([0.42, 0.36, 0.27]) / l.mean((0, 1)); m = l.mean((0, 1)); l = m + (np.maximum(l, 0.1) - m) * 0.62 # pedra clara, sem buracos pretos
Image.fromarray((np.clip(l, 0, 1) ** (1 / 2.2) * 255).astype("u1")).save(R + "public/galerias/salas/nogueira/pedrisco.webp", quality=84)
for e in ("pos", "uv", "tri", "json"): shutil.copy(P + "roseira-fina." + e, P + "roseira-cha." + e)
q = np.asarray(Image.open(P + "roseira-fina.webp").convert("RGBA")).astype(float); c = q[:1024, :1024, :3]; v = np.clip(c.max(-1, keepdims=True) / 255 * 1.45, 0, 1) ** 0.75; verm = c[..., :1] > c[..., 1:2] * 1.6
c[:] = np.where(verm, 255 * v * np.array([1, 0.55, 0.56]) ** (1.75 - 0.75 * v), c); Image.fromarray(q.astype("u1")).save(P + "roseira-cha.webp", quality=88, exact=True)

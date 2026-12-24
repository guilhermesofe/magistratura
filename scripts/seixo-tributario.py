"""Seixos de rio do fundo do tanque (Sala 2 de Tributário). Material grátis do BlenderKit, "River Bed Pebbles" (Vaishakh Vinod):
  python3 scripts/blenderkit.py baixar 5d092c79-7eae-4d17-b9f5-f46a3c4d45be PASTA resolution_2K ; python3 scripts/seixo-tributario.py PASTA"""
import sys
import numpy as np
from PIL import Image
P, T = sys.argv[1], "public/galerias/salas/tributario/"
Image.open(f"{P}/foto0.png").convert("RGB").resize((1024, 1024), Image.LANCZOS).save(T + "seixo.jpg", quality=86, progressive=True)
n = np.asarray(Image.open(f"{P}/foto2.png").convert("RGB").resize((1024, 1024), Image.LANCZOS)).astype(np.float32) / 127.5 - 1
i = np.clip(n[..., :2] / np.maximum(n[..., 2:], .3), -1, 1)
Image.fromarray((np.dstack([i, np.zeros_like(i[..., :1])]) * 127.5 + 127.5).clip(0, 255).astype("uint8")).save(T + "seixo-relevo.jpg", quality=84, progressive=True)

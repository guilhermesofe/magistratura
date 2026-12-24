"""Céu das fendas do teto da Sala 1 de Tributário: a metade de cima de um céu 360° (.exr) virada em disco (centro = alto, borda = 84° do alto; o sol fica no fundo da sala).
  python3 scripts/blenderkit.py baixar 0d3b4f5d-9770-4124-9579-48da7469164a PASTA resolution_2K ; python3 scripts/ceu-tributario.py PASTA/arquivo.exr     (pip install OpenEXR opencv-python-headless)"""
import sys
import cv2, numpy as np, OpenEXR
ch = OpenEXR.File(sys.argv[1]).channels(); a = (ch["RGB"] if "RGB" in ch else ch["RGBA"]).pixels[..., :3].astype(np.float32); H, W = a.shape[:2]; N, SOL = 1536, .75
y, x = np.mgrid[0:N, 0:N].astype(np.float32); x = (x + .5) / N * 2 - 1; y = (y + .5) / N * 2 - 1; teta = np.minimum(np.hypot(x, y), 1.2) * np.radians(84)
az = np.arctan2(x, -y) / (2 * np.pi)                                   # em cima da imagem = -z (fundo da sala)
c = cv2.remap(np.hstack([a, a[:, :8]]), (((SOL + az) % 1) * W).astype(np.float32), (teta / np.pi * H).astype(np.float32), cv2.INTER_LINEAR)
c = c / np.median(c) * .5; c = c / (1 + c * .42)
cv2.imwrite("public/galerias/salas/tributario/ceu.jpg", (np.clip(c, 0, 1) ** (1 / 2.2) * 255).astype("uint8")[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 88, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])

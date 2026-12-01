# Monta um medalhão do mês em alta: base = foto de frente (Medalhão_<mês>_...jpg); cada outra foto que mostra parte dele
# é encaixada por SIFT + homografia e, onde ela tem mais resolução que a base, substitui (borda suave, cor casada).
# Uso: python medalhao_juntar.py base.jpg saida.jpg tam_saida foto1 [foto2 ...]
import sys, cv2, numpy as np

base_p, out_p, N = sys.argv[1], sys.argv[2], int(sys.argv[3])
base = cv2.imdecode(np.fromfile(base_p, np.uint8), cv2.IMREAD_COLOR)
esc = N / max(base.shape[:2])
H0, W0 = int(base.shape[0] * esc), int(base.shape[1] * esc)
tela = cv2.resize(base, (W0, H0), interpolation=cv2.INTER_CUBIC).astype(np.float32)
dens = np.full((H0, W0), 1 / esc, np.float32)          # pixels de foto por pixel de saída
sift = cv2.SIFT_create(8000)
gb = cv2.cvtColor(tela.astype(np.uint8), cv2.COLOR_BGR2GRAY)
import os
_mk = None
if os.environ.get("MASK"):                               # "cx,cy,r" na saída: só casa pontos dentro do medalhão (plano)
    cx, cy, r = map(float, os.environ["MASK"].split(","))
    _mk = np.zeros((H0, W0), np.uint8); cv2.circle(_mk, (int(cx), int(cy)), int(r), 255, -1)
kb, db = sift.detectAndCompute(gb, _mk)
for p in sys.argv[4:]:
    im = cv2.imdecode(np.fromfile(p, np.uint8), cv2.IMREAD_COLOR)
    if im is None: print(p, "não abriu"); continue
    ki, di = sift.detectAndCompute(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), None)
    m = [a for a, b in cv2.BFMatcher().knnMatch(di, db, k=2) if a.distance < 0.72 * b.distance]
    if len(m) < 25: print(p, "poucos pontos", len(m)); continue
    H, ok = cv2.findHomography(np.float32([ki[a.queryIdx].pt for a in m]), np.float32([kb[a.trainIdx].pt for a in m]), cv2.RANSAC, 3.0)
    if H is None or ok.sum() < 25: print(p, "não encaixou"); continue
    w = cv2.warpPerspective(im, H, (W0, H0), flags=cv2.INTER_LANCZOS4).astype(np.float32)
    cob = cv2.warpPerspective(np.ones(im.shape[:2], np.float32), H, (W0, H0))
    cob = cv2.erode((cob > 0.99).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(np.float32)
    J = abs(np.linalg.det(H[:2, :2]) / (H[2, 2] ** 2))
    d = 1 / np.sqrt(J)                                   # densidade aproximada desta foto
    if d <= dens[cob > 0].mean() * 1.05 if cob.any() else True: print(p, "não acrescenta (dens", round(d, 2), ")"); continue
    # casa a cor com a tela atual na área comum
    msk = cob > 0
    for c in range(3):
        a, b = w[..., c][msk], tela[..., c][msk]
        w[..., c] = (w[..., c] - a.mean()) / (a.std() + 1e-3) * b.std() + b.mean()
    alfa = cv2.GaussianBlur(cv2.erode(cob, np.ones((31, 31), np.uint8)), (0, 0), 12)
    alfa *= (d > dens)
    if _mk is not None: alfa *= cv2.GaussianBlur(_mk.astype(np.float32) / 255, (0, 0), 6)   # só troca dentro do medalhão
    tela = tela * (1 - alfa[..., None]) + w * alfa[..., None]
    dens = np.where(alfa > 0.5, d, dens)
    print(p, "encaixou", int(ok.sum()), "pontos, dens", round(d, 2), "cobre", round(100 * (alfa > 0.5).mean()), "%")
cv2.imencode(".jpg", np.clip(tela, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 94])[1].tofile(out_p)
print("salvo", out_p, W0, H0)

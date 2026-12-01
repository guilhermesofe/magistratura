# Fecha as manchas pretas (sem escaneamento) fora da pintura do Outono: foto larga onde cobre, entorno onde não cobre.
import cv2, numpy as np
W = 'acervo/galerias/constitucional/trabalho/'
f = cv2.imread('public/modelos/obras/pavilhao-2/cornija/3579473663_192ffd9154_o.jpg'); s = cv2.SIFT_create(8000)
k1, d1 = s.detectAndCompute(cv2.cvtColor(f, 6), None)
for n in ('outono', 'outono_b'):
    c = cv2.imread(W + f'comp-{n}.jpg'); lay = cv2.imread(W + f'dbg-{n}.png', 0) > 0
    ys, xs = np.nonzero(lay); x0, y0, x1, y1 = max(xs.min() - 250, 0), ys.max() - 500, min(xs.max() + 250, 3000), ys.max()
    r = c[y0:y1, x0:x1]; k2, d2 = s.detectAndCompute(cv2.cvtColor(r, 6), ((r.sum(2) > 60) * 255).astype(np.uint8))
    g = [a for a, b in cv2.BFMatcher().knnMatch(d1, d2, k=2) if a.distance < .75 * b.distance]
    H, _ = cv2.findHomography(np.float32([k1[x.queryIdx].pt for x in g]), np.float32([k2[x.trainIdx].pt for x in g]), cv2.RANSAC, 4)
    w = cv2.warpPerspective(f, H, (x1 - x0, y1 - y0), flags=cv2.INTER_LANCZOS4)
    cov = cv2.warpPerspective(np.full(f.shape[:2], 255, np.uint8), H, (x1 - x0, y1 - y0)) > 128
    pret = (r.max(2) < 25).astype(np.uint8); n_, lb, st, _ = cv2.connectedComponentsWithStats(pret)
    bur = np.isin(lb, 1 + np.nonzero(st[1:, 4] > 400)[0]) & ~lay[y0:y1, x0:x1]
    bur = cv2.dilate(bur.astype(np.uint8), np.ones((7, 7))) > 0
    ref = cov & ~bur & (r.sum(2) > 60)
    lw = cv2.cvtColor(w, cv2.COLOR_BGR2LAB).astype(np.float32); lr = cv2.cvtColor(r, cv2.COLOR_BGR2LAB).astype(np.float32)
    for ch in range(3): lw[..., ch] = (lw[..., ch] - lw[..., ch][ref].mean()) / (lw[..., ch][ref].std() + 1e-3) * lr[..., ch][ref].std() + lr[..., ch][ref].mean()
    w = cv2.cvtColor(np.clip(lw, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    al = cv2.GaussianBlur((bur & cov).astype(np.float32), (0, 0), 2)[..., None]
    r = (r * (1 - al) + w * al).astype(np.uint8)
    r = cv2.inpaint(r, cv2.dilate(((bur & ~cov) * 255).astype(np.uint8), np.ones((5, 5))), 9, cv2.INPAINT_TELEA)
    c[y0:y1, x0:x1] = r; cv2.imwrite(W + f'comp-{n}.jpg', c, [cv2.IMWRITE_JPEG_QUALITY, 95])

# Preenche buracos (preto, sem escaneamento) e restos de outras partes numa composição com uma foto mais larga do mesmo trecho.
# Uso: python preencher_buracos.py comp.jpg foto.jpg x0 y0 x1 y1
import sys, cv2, numpy as np
cp, fp = sys.argv[1], sys.argv[2]; x0, y0, x1, y1 = map(int, sys.argv[3:7])
c = cv2.imread(cp); f = cv2.imdecode(np.fromfile(fp, np.uint8), 1); r = c[y0:y1, x0:x1]
s = cv2.SIFT_create(8000); k1, d1 = s.detectAndCompute(cv2.cvtColor(f, 6), None)
k2, d2 = s.detectAndCompute(cv2.cvtColor(r, 6), ((r.sum(2) > 60) * 255).astype(np.uint8))
g = [a for a, b in cv2.BFMatcher().knnMatch(d1, d2, k=2) if a.distance < .75 * b.distance]
H, ok = cv2.findHomography(np.float32([k1[x.queryIdx].pt for x in g]), np.float32([k2[x.trainIdx].pt for x in g]), cv2.RANSAC, 4)
print('pontos', int(ok.sum()))
w = cv2.warpPerspective(f, H, (x1 - x0, y1 - y0), flags=cv2.INTER_LANCZOS4)
cov = cv2.warpPerspective(np.full(f.shape[:2], 255, np.uint8), H, (x1 - x0, y1 - y0)) > 128
buraco = cv2.dilate((r.sum(2) < 60).astype(np.uint8), np.ones((9, 9))) > 0
if len(sys.argv) > 7:                               # não mexer nas camadas protegidas (ex.: o anjinho)
    for mp in sys.argv[7:]:
        pm = cv2.imread(mp, 0)
        if pm is not None: ys_, xs_ = np.nonzero(pm); buraco[:, max(xs_.min() + 25 - x0, 0):] = False   # à direita do anjinho não mexe
ref = cov & ~buraco
lw = cv2.cvtColor(w, cv2.COLOR_BGR2LAB).astype(np.float32); lr = cv2.cvtColor(r, cv2.COLOR_BGR2LAB).astype(np.float32)
for ch in range(3): lw[..., ch] = (lw[..., ch] - lw[..., ch][ref].mean()) / (lw[..., ch][ref].std() + 1e-3) * lr[..., ch][ref].std() + lr[..., ch][ref].mean()
w = cv2.cvtColor(np.clip(lw, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
al = cv2.GaussianBlur((buraco & cov).astype(np.float32), (0, 0), 3)[..., None]
c[y0:y1, x0:x1] = (r * (1 - al) + w * al).astype(np.uint8)
cv2.imwrite(cp, c, [cv2.IMWRITE_JPEG_QUALITY, 95]); print('preenchido', int((buraco & cov).sum()), 'px; sem foto', int((buraco & ~cov).sum()))

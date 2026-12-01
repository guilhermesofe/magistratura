# Troca o medalhão do mês na composição por uma foto de frente, com transformação de semelhança (escala única, rotação,
# translação): o círculo continua círculo. Cor casada com o escaneamento. Uso:
# python medalhao_colocar.py comp.jpg foto_medalhao x0 y0 x1 y1   (retângulo aproximado do medalhão na composição)
import sys, cv2, numpy as np
cp, fp = sys.argv[1], sys.argv[2]; x0, y0, x1, y1 = map(int, sys.argv[3:7])
c = cv2.imread(cp); f = cv2.imdecode(np.fromfile(fp, np.uint8), 1)
r = c[y0:y1, x0:x1]; s = cv2.SIFT_create(6000)
k1, d1 = s.detectAndCompute(cv2.cvtColor(f, 6), None); k2, d2 = s.detectAndCompute(cv2.cvtColor(r, 6), None)
g = [a for a, b in cv2.BFMatcher().knnMatch(d1, d2, k=2) if a.distance < .75 * b.distance]
A, ok = cv2.estimateAffinePartial2D(np.float32([k1[x.queryIdx].pt for x in g]), np.float32([k2[x.trainIdx].pt for x in g]), method=cv2.RANSAC, ransacReprojThreshold=4)
A[:, 2] += (x0, y0); print('pontos', int(ok.sum()), 'escala', round(float(np.hypot(*A[0, :2])), 3))
# disco do medalhão na foto: círculo pelo anel dourado (Hough)
gf = cv2.medianBlur(cv2.cvtColor(f, 6), 5); h, w = gf.shape
esc_ = float(np.hypot(*A[0, :2])); R_ = 0.46 * (x1 - x0) / esc_           # raio esperado na foto (recorte ≈ diâmetro)
ci = cv2.HoughCircles(gf, cv2.HOUGH_GRADIENT, 1.5, 200, param1=120, param2=40, minRadius=int(R_ * .75), maxRadius=int(R_ * 1.2))
cx, cy, rr = ci[0][0]; print('círculo na foto', int(cx), int(cy), int(rr))
cc = A @ np.array([cx, cy, 1.0])
if not (x0 <= cc[0] <= x1 and y0 <= cc[1] <= y1):
    print('encaixe fora do lugar, refaz só dentro do recorte'); 
    m2 = np.zeros(r.shape[:2], np.uint8); m2[:] = 255
    g = [a for a, b in cv2.BFMatcher().knnMatch(d1, d2, k=2) if a.distance < .65 * b.distance]
    A, ok = cv2.estimateAffinePartial2D(np.float32([k1[x.queryIdx].pt for x in g]), np.float32([k2[x.trainIdx].pt for x in g]), method=cv2.RANSAC, ransacReprojThreshold=3)
    A[:, 2] += (x0, y0); cc = A @ np.array([cx, cy, 1.0]); print('centro', cc.round())
    if not (x0 <= cc[0] <= x1 and y0 <= cc[1] <= y1): print('desisto'); raise SystemExit
mk = np.full((h, w), 255, np.uint8); mk[:8] = mk[-8:] = 0; mk[:, :8] = mk[:, -8:] = 0   # a foto inteira (medalhão, grifos/cisnes, rótulo)
W_, H_ = c.shape[1], c.shape[0]
wf = cv2.warpAffine(f, A, (W_, H_), flags=cv2.INTER_LANCZOS4).astype(np.float32)
wm = cv2.warpAffine(mk, A, (W_, H_)); al = cv2.GaussianBlur((wm > 128).astype(np.float32), (0, 0), 3)
lim = np.zeros((H_, W_), np.float32); lim[max(y0 - 30, 0):y1 + 60, max(x0 - 60, 0):x1 + 60] = 1   # só no painel do medalhão
al = al * cv2.GaussianBlur(lim, (0, 0), 6)
ring = (wm > 128) & ~(cv2.erode(wm, np.ones((25, 25))) > 128) & (c.sum(2) > 60)
lf = cv2.cvtColor(wf.astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32); lc = cv2.cvtColor(c, cv2.COLOR_BGR2LAB).astype(np.float32)
for ch in range(3): lf[..., ch] = (lf[..., ch] - lf[..., ch][ring].mean()) / (lf[..., ch][ring].std() + 1e-3) * lc[..., ch][ring].std() + lc[..., ch][ring].mean()
wf = cv2.cvtColor(np.clip(lf, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
c = (c * (1 - al[..., None]) + wf * al[..., None]).astype(np.uint8)
cv2.imwrite(cp, c, [cv2.IMWRITE_JPEG_QUALITY, 95])
mp = cp.replace('comp-', 'mask-').replace('.jpg', '.png'); m = cv2.imread(mp, 0)
if m is not None: cv2.imwrite(mp, np.maximum(m, cv2.dilate((wm > 128).astype(np.uint8) * 255, np.ones((41, 41)))))

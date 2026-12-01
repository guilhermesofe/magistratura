# Águia e faixa de cima na vista 1 do Outono: o escaneamento ali é outra pintura colada (sem referência), e a projeção
# extrapolada entortava a águia. Coloca a faixa do cromo por semelhança (escala, giro, posição: sem cisalhar),
# medida na moldura de cima logo abaixo, que está no lugar.
import cv2, numpy as np
W = 'acervo/galerias/constitucional/trabalho/'
cr = cv2.imread('public/modelos/obras/pavilhao-2/cornija/outono-cromo-frente-inteira.jpg')
c = cv2.imread(W + 'comp-outono.jpg'); m = cv2.imread(W + 'dbg-outono.png', 0); ys, xs = np.nonzero(m)
y0 = max(ys.min() - 120, 0); reg = c[y0:y0 + 330, 0:1300]
s = cv2.SIFT_create(8000)
ref = cr[150:330, 250:1300]                                          # moldura de cima do cromo (referência)
k1, d1 = s.detectAndCompute(cv2.cvtColor(ref, 6), None); k2, d2 = s.detectAndCompute(cv2.cvtColor(reg, 6), None)
g = [a for a, b in cv2.BFMatcher().knnMatch(d1, d2, k=2) if a.distance < .75 * b.distance]
A, ok = cv2.estimateAffinePartial2D(np.float32([k1[x.queryIdx].pt for x in g]) + (250, 150), np.float32([k2[x.trainIdx].pt for x in g]),
                                    method=cv2.RANSAC, ransacReprojThreshold=3)
print('pontos', int(ok.sum()), 'escala', round(float(np.hypot(*A[0, :2])), 3), 'giro', round(float(np.degrees(np.arctan2(A[1, 0], A[0, 0]))), 2))
w = cv2.warpAffine(cr, A, (reg.shape[1], reg.shape[0]), flags=cv2.INTER_LANCZOS4)
mk = np.zeros(cr.shape[:2], np.float32); mk[0:215, 280:1270] = 1      # faixa com a águia, até a moldura
mk = cv2.warpAffine(mk, A, (reg.shape[1], reg.shape[0]))
mk = cv2.GaussianBlur(cv2.erode(mk, np.ones((9, 9))), (0, 0), 6)[..., None]
ov = (mk[..., 0] > .9)
lw = cv2.cvtColor(w, cv2.COLOR_BGR2LAB).astype(np.float32); lr = cv2.cvtColor(reg, cv2.COLOR_BGR2LAB).astype(np.float32)
for ch in range(3): lw[..., ch] = (lw[..., ch] - lw[..., ch][ov].mean()) / (lw[..., ch][ov].std() + 1e-3) * lr[..., ch][ov].std() + lr[..., ch][ov].mean()
w = cv2.cvtColor(np.clip(lw, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
c[y0:y0 + 330, 0:1300] = (reg * (1 - mk) + w * mk).astype(np.uint8)
cv2.imwrite(W + 'comp-outono.jpg', c, [cv2.IMWRITE_JPEG_QUALITY, 95])

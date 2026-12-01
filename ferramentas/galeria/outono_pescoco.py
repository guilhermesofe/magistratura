# Fama da direita (vista 1 do Outono): a cabeça ficou baixa, sem pescoço (achatamento da foto de baixo).
# Sobe a cabeça ~11 px e estica o espaço do pescoço, como nas fotos de frente.
import cv2, numpy as np
W = 'acervo/galerias/constitucional/trabalho/'
c = cv2.imread(W + 'comp-outono.jpg')
x0, x1, y0, y1 = 890, 1000, 970, 1095
yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
wx = np.clip(np.minimum(xx - x0, x1 - 1 - xx) / 18, 0, 1)
wy = np.interp(yy, [970, 995, 1066, 1085, 1095], [0, 1, 1, 0, 0]).astype(np.float32)
c[y0:y1, x0:x1] = cv2.remap(c, xx, yy + 11 * wx * wy, cv2.INTER_LANCZOS4)
cv2.imwrite(W + 'comp-outono.jpg', c, [cv2.IMWRITE_JPEG_QUALITY, 95])

# Vista 1 do Outono: na foto de baixo as faixas entre a pilastra e Maio quebram (paralaxe). As faixas são ornamento repetido e
# reto (o escaneamento confirma): o trecho quebrado recebe a continuação do trecho bom à direita, deslocado de um período.
import cv2, numpy as np
W = 'acervo/galerias/constitucional/trabalho/'
c = cv2.imread(W + 'comp-outono.jpg'); g = cv2.cvtColor(c, cv2.COLOR_BGR2GRAY).astype(np.float32)
y0, y1, xa, xs = 1212, 1392, 1160, 1440   # até 1440 a borda da foto ainda está borrada
o = c.copy(); Ps = []
for ya, yb in ((1212, 1258), (1258, 1300), (1300, 1328), (1328, 1392)):   # cada faixa com um período só
    ref = g[ya:yb, xs:xs + 120].ravel()
    if ref.std() < 3: Ps.append(0); continue
    P = max(range(58, 230), key=lambda P: float(np.corrcoef(ref, g[ya:yb, xs + P:xs + P + 120].ravel())[0, 1])); Ps.append(P)
    for x in range(xa, xs):
        src = x + P
        while src < xs: src += P
        o[ya:yb, x] = c[ya:yb, src]
print('períodos', Ps)
w = np.ones((y1 - y0, xs - xa), np.float32); w[:, :20] *= np.linspace(0, 1, 20); w[:8] *= np.linspace(0, 1, 8)[:, None]; w[-8:] *= np.linspace(1, 0, 8)[:, None]
c[y0:y1, xa:xs] = (c[y0:y1, xa:xs] * (1 - w[..., None]) + o[y0:y1, xa:xs] * w[..., None]).astype(np.uint8)
cv2.imwrite(W + 'comp-outono.jpg', c, [cv2.IMWRITE_JPEG_QUALITY, 95])

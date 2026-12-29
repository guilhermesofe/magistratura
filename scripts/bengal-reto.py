# Bengal: o modelo vem andando em círculo (a coluna fica curva e a cabeça de lado). Endireita o trecho "anda" no .pos que o bichos.py gerou:
# tira de cada ponto a curva FIXA do corpo (média dos quadros), e deixa o balanço de cada quadro.
#   python3 -I scripts/bengal-reto.py PASTA/NOME [trecho=anda]
import sys, json, numpy as np
base = sys.argv[1]; tr = sys.argv[2] if len(sys.argv) > 2 else 'anda'
j = json.load(open(base + '.json')); n = j['n']; a, k = j['trechos'][tr]
P = np.fromfile(base + '.pos', 'f4').reshape(-1, n, 3).copy(); X = P[a:a + k]
bins = np.linspace(-0.42, 0.44, 14); cx = (bins[:-1] + bins[1:]) / 2; cz = []
for i in range(len(bins) - 1):
    zz = [X[f][(X[f][:, 0] >= bins[i]) & (X[f][:, 0] < bins[i + 1]) & (X[f][:, 1] > 0.30)][:, 2].mean() for f in range(k) if ((X[f][:, 0] >= bins[i]) & (X[f][:, 0] < bins[i + 1]) & (X[f][:, 1] > 0.30)).any()]
    cz.append(np.mean(zz) if zz else np.nan)
cz = np.array(cz); ok = ~np.isnan(cz); cx, cz = cx[ok], cz[ok]
cz = np.convolve(np.pad(cz, 1, mode='edge'), [0.25, 0.5, 0.25], 'valid')  # alisa
c0 = cz.mean(); xs = np.linspace(-0.6, 0.6, 1201); cs = np.interp(xs, cx, cz) - c0; cs = np.convolve(np.pad(cs, 30, mode='edge'), np.ones(61) / 61, 'valid')  # a curva do meio do corpo, bem lisa
dc = np.gradient(cs, xs); arco = np.concatenate([[0], np.cumsum(np.sqrt(1 + dc[1:] ** 2) * np.diff(xs))]); esc = (xs[-1] - xs[0]) / arco[-1]  # comprimento total fica o mesmo
def desentorta(v):  # gira a pele em volta da curva (não só empurra de lado): cada ponto fica à mesma distância do meio do corpo, que passa a ser reto
    x, z = v[:, 0], v[:, 2]; xf = x.copy()
    for _ in range(4):
        fi = np.arctan(np.interp(xf, xs, dc)); u = (z - np.interp(xf, xs, cs)) / np.cos(fi); xf = np.clip(x + u * np.sin(fi), xs[0], xs[-1])
    fi = np.arctan(np.interp(xf, xs, dc)); u = (z - np.interp(xf, xs, cs)) / np.cos(fi)
    v[:, 0] = xs[0] + (np.interp(xf, xs, arco)) * esc; v[:, 2] = u
    return v
for f in range(k): P[a + f] = desentorta(P[a + f])
print('curva tirada (x, z):', [(round(float(x), 2), round(float(z - c0), 3)) for x, z in zip(cx, cz)])
P.astype('f4').tofile(base + '.pos')

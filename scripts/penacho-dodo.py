# O PENACHO DO DODÔ (usuário, 27/12, fotos de museu): plumas brancas, soltas e curvas no rabo, e a ponta do bico mais escura. As plumas são desenhadas aqui (não vêm de foto da internet).
# Rodar depois de olhos-dodo.py:  python3 scripts/penacho-dodo.py [foto-da-pluma.png]
import sys, struct, json, io, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import distance_transform_edt
CAMINHO = 'public/galerias/salas/bichos/dodo.bicho'; b = open(CAMINHO, 'rb').read(); h = struct.unpack('<I', b[:4])[0]; J = json.loads(b[4:4 + h]); assert 'penacho' not in J, 'já tem penacho'
n, q, tri = J['n'], J['q'], J['tri']; o = 4 + h; D = np.frombuffer(b, '<i2', n * q * 4, o).reshape(q, n, 4); o += n * q * 8; U = np.frombuffer(b, '<u2', n * 2, o).reshape(n, 2); o += n * 4; I = np.frombuffer(b, '<u2', tri * 3, o).reshape(-1, 3); o += (tri * 6 + 3) // 4 * 4
T = np.array(Image.open(io.BytesIO(b[o:])).convert('RGB')).astype(float); L = T.shape[0]; M = L // 2; P = D[:, :, :3] / 8192; rng = np.random.default_rng(7)

def pluma(semente, W=512, H=1024, k=2): # haste curva, barbas finas que se abrem e caem, base felpuda
    r = np.random.default_rng(semente); im = Image.new('RGBA', (W * k, H * k), (0, 0, 0, 0)); d = ImageDraw.Draw(im); w, a = W * k, H * k
    haste = lambda t: np.array([w * (.5 + .035 * np.sin(t * 2.6 + semente)), a * (.985 - .93 * t)])
    for t in np.sort(r.random(2600)) * .985 + .01:
        for lado in (-1, 1):
            larg = w * .44 * np.sin(np.pi * min(1, .16 + t * .86)) ** .62 * (1 - .22 * (np.sin(t * 31 + lado * 2 + semente) > .72)) * r.uniform(.72, 1.03); p0 = haste(t); solto = max(0, .28 - t) * 2.4
            sobe = a * (.075 + .05 * t) * r.uniform(.8, 1.2); u = np.linspace(0, 1, 9)[:, None]; on = r.normal(0, w * .03 * (solto + .12)) * np.sin(u * 5 + r.random() * 6)
            pts = p0 + np.hstack([lado * larg * u ** .92, -sobe * (u - .62 * u ** 2.4) + solto * a * .06 * u ** 2]) + np.hstack([on * .4, on])
            c = int(np.clip(r.normal(206, 17) - 30 * (lado > 0) - 10 * solto, 120, 246)); d.line([tuple(x) for x in pts], fill=(c, c - 1, c - 7, 255), width=int(r.choice([2, 3, 3, 4])))
    d.line([tuple(haste(t)) for t in np.linspace(0, .96, 60)], fill=(250, 246, 232, 255), width=7); return im.resize((W, H), Image.LANCZOS)
folhas = [pluma(1), pluma(5)]
if len(sys.argv) > 1: f = Image.new('RGB', (1024, 1024), (70, 60, 50)); [f.paste(x, (i * 512, 0), x) for i, x in enumerate(folhas)]; f.save(sys.argv[1])

# o bico escurece para a ponta (pelos lugares do corpo, não da foto)
uv = U / 65535 * L; F = np.zeros((L, L)); tem = np.zeros((L, L), bool); p0 = P[0]; ponta = np.clip((p0[:, 0] - .415) / .075, 0, 1) * (p0[:, 1] > .7)
for t in I[ponta[I].max(1) > 0]:
    a = uv[t]; x0, y0 = np.floor(a.min(0) - 2).astype(int).clip(0, L - 1); x1, y1 = np.ceil(a.max(0) + 2).astype(int).clip(0, L - 1); X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); e1, e2 = a[1] - a[0], a[2] - a[0]; d = e1[0] * e2[1] - e1[1] * e2[0]
    if abs(d) < 1e-9: continue
    s = ((X + .5 - a[0, 0]) * e2[1] - (Y + .5 - a[0, 1]) * e2[0]) / d; v = (e1[0] * (Y + .5 - a[0, 1]) - e1[1] * (X + .5 - a[0, 0])) / d; f = 1.5 * (np.linalg.norm(e1) + np.linalg.norm(e2)) / abs(d); f = min(f, 1); m = (s >= -f) & (v >= -f) & (s + v <= 1 + f)
    g = ponta[t]; z = np.clip(g[0] + s * (g[1] - g[0]) + v * (g[2] - g[0]), 0, 1); F[Y[m], X[m]] = np.maximum(F[Y[m], X[m]], z[m])
F = F[..., None]; T = T * (1 - F * np.array([.62, .6, .55]))
R = np.dstack([T, np.full((L, L), 255.)])
for i, x in enumerate(folhas): # as plumas moram no canto vazio da foto
    A = np.array(x).astype(float); s = A[..., 3] < 60; j = distance_transform_edt(s, return_distances=False, return_indices=True); A[..., :3] = A[j[0], j[1], :3]; w = M // 2
    yy, xx = np.mgrid[0:A.shape[0], 0:A.shape[1]]; t = 1 - yy / A.shape[0]; e = np.abs(xx / A.shape[1] - .5) * 2; A[..., :3] *= ((.5 + .5 * np.clip(t / .55, 0, 1) ** .8) * (1 - .2 * e ** 2))[..., None] * [1, .985, .95] # sombra na raiz e nas beiradas: uma pluma se separa da outra
    R[M:, i * w:(i + 1) * w] = np.array(Image.fromarray(A.astype('uint8')).resize((w, M)))

# as plumas: leque que sobe, abre para os lados e tomba na ponta
C = np.array([-.447, .525, .037]); V, UV, TR, FO = [], [], [], []; NU, NW = 11, 5
lista = [(az, el, comp) for az, el, comp in zip(np.r_[np.linspace(-1.15, 1.15, 9), np.linspace(-.95, .95, 7), np.linspace(-1.3, 1.3, 6)], np.r_[np.full(9, .75), np.full(7, 1.2), np.full(6, .2)], np.r_[np.full(9, .235), np.full(7, .2), np.full(6, .175)])]
for i, (az, el, comp) in enumerate(lista):
    az += rng.normal(0, .07); el += rng.normal(0, .1); comp *= rng.uniform(.88, 1.1); larg = comp * rng.uniform(.4, .5); x = C + np.array([.035, -.02, np.sin(az) * .03]); base = len(V); tomba = rng.uniform(2.0, 2.7)
    frente = np.array([-np.cos(az), 0, np.sin(az)]); lado = np.array([np.sin(az), 0, np.cos(az)])
    for a in range(NU):
        t = a / (NU - 1); e = el - tomba * t ** 1.5; di = frente * np.cos(e) + np.array([0, np.sin(e), 0]); nor = np.cross(lado, di); nor *= np.sign(nor[1] * np.cos(e) + 1e-6) or 1
        for c in range(NW):
            g = c / (NW - 1) * 2 - 1; V.append(x + lado * g * larg / 2 - nor * abs(g) ** 2 * larg * .16); UV.append([(i % 2 + .02 + .96 * (g + 1) / 2) * .25, .5 + .5 * (.995 - .99 * t)]); FO.append(t)
        x = x + di * comp / (NU - 1)
    for a in range(NU - 1):
        for c in range(NW - 1): k = base + a * NW + c; TR += [[k, k + 1, k + NW], [k + 1, k + NW + 1, k + NW]]
V, UV, TR, FO = map(np.array, (V, UV, TR, FO)); m = len(V)
def normais(X):
    N = np.zeros_like(X); f = np.cross(X[TR[:, 1]] - X[TR[:, 0]], X[TR[:, 2]] - X[TR[:, 0]]); [np.add.at(N, TR[:, j], f) for j in range(3)]; return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
def oct16(N):
    g = N / np.abs(N).sum(1, keepdims=True); d = np.stack([(1 - np.abs(g[:, 1])) * np.where(g[:, 0] < 0, -1, 1), (1 - np.abs(g[:, 0])) * np.where(g[:, 1] < 0, -1, 1)], -1); e = np.where(g[:, 2:] < 0, d, g[:, :2]); return np.round((e[:, 0] * .5 + .5) * 255) * 256 + np.round((e[:, 1] * .5 + .5) * 255) - 32768
toco = (p0[:, 0] < -.4) & (p0[:, 1] > .42); A = p0[toco]; a0 = A.mean(0); novo = np.zeros((q, n + m, 4), '<i2'); novo[:, :n] = D
for f in range(q):
    B = P[f, toco]; b0 = B.mean(0); Um, _, Vt = np.linalg.svd((A - a0).T @ (B - b0)); Q = Vt.T @ np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ Um.T))]) @ Um.T
    i0, nq = next(v for v in J['trechos'].values() if v[0] <= f < v[0] + v[1]); fase = (f - i0) / nq * 2 * np.pi; forca = .016 if nq < 30 else .007; X = V.copy(); az = np.arctan2(V[:, 2] - C[2], C[0] - V[:, 0]) # as pontas respiram e balançam com o passo
    X[:, 1] += forca * FO ** 2 * np.sin(fase * (2 if nq < 30 else 1) + az * 1.3); X[:, 2] += forca * .8 * FO ** 2 * np.sin(fase + az); X = (X - a0) @ Q.T + b0; novo[f, n:, :3] = np.round(X * 8192); novo[f, n:, 3] = oct16(normais(X))
J2 = dict(J, n=n + m, tri=tri + len(TR), penacho=[n, m]); hd = json.dumps(J2).encode(); hd += b' ' * (-(len(hd)) % 4); ib = np.vstack([I, TR + n]).astype('<u2').tobytes(); ib += b'\0' * (-len(ib) % 4)
foto = io.BytesIO(); Image.fromarray(R.round().clip(0, 255).astype('uint8'), 'RGBA').save(foto, 'WEBP', quality=88, alpha_quality=100, exact=True)
open(CAMINHO, 'wb').write(struct.pack('<I', len(hd)) + hd + novo.tobytes() + np.vstack([U, np.round(UV * 65535).astype('<u2')]).astype('<u2').tobytes() + ib + foto.getvalue()); print('plumas', len(lista), 'vértices', n + m, 'triângulos', J2['tri'])

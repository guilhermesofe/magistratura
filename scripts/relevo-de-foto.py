#!/usr/bin/env python3
# Faz o relevo em 3D a partir de UMA foto de frente (Pagamento de Neumagen, o original de Trier).
# uso: python3 -I scripts/relevo-de-foto.py FOTO MODELO_DE_PROFUNDIDADE.onnx SAIDA.glb
# A profundidade vem do Depth Anything V2 (pequeno, Apache-2.0, pacote oficial da Qualcomm AI Hub).
import io, json, struct, sys
import numpy as np, cv2, onnxruntime as ort
from PIL import Image

foto, modelo, saida = sys.argv[1:4]
img = np.array(Image.open(foto).convert("RGB"))
H, W = img.shape[:2]

# contorno da pedra, marcado na foto reduzida a 1770 px de largura
BORDA = [(30,58),(190,35),(300,20),(520,42),(640,58),(700,62),(880,38),(1000,48),(1140,45),(1300,62),(1420,48),(1540,70),(1680,78),(1757,118),
 (1752,190),(1730,300),(1708,362),(1722,380),(1718,420),(1728,520),(1742,600),(1746,660),(1730,740),(1712,778),(1640,795),(1520,800),(1420,785),
 (1330,778),(1300,796),(1180,803),(1000,797),(860,806),(700,797),(560,802),(420,798),(300,806),(200,800),(130,790),(62,745),(30,690),(22,600),
 (34,520),(34,380),(24,300),(22,180),(24,75)]
# os lados e o alto quase retos: o miolo tem de encostar nas pontas de folhagem sem folga
BORDA = [(40 if x < 70 else 1712 if x > 1690 else x, 40 + (x * 7 % 13) if y < 130 else y) for x, y in BORDA]
mascara = np.zeros((H, W), np.uint8)
cv2.fillPoly(mascara, [np.round(np.array(BORDA) * (W / 1770)).astype(np.int32)], 1)

sess = ort.InferenceSession(modelo, providers=["CPUExecutionProvider"])
nome = sess.get_inputs()[0].name


def prof(a):
    q = cv2.resize(a, (518, 518), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    d = sess.run(None, {nome: q.transpose(2, 0, 1)[None]})[0][0, 0]
    return cv2.resize(d, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_CUBIC)


# a foto inteira dá o conjunto; três quadrados sobrepostos dão os rostos e as moedas
borda = np.full((W, W, 3), 245, np.uint8)
topo = (W - H) // 2
borda[topo:topo + H] = img
geral = prof(borda)[topo:topo + H]
soma, peso = np.zeros((H, W), np.float32), np.zeros((H, W), np.float32)
for x0 in (0, (W - H) // 2, W - H):
    d = prof(img[:, x0:x0 + H])
    m = mascara[:, x0:x0 + H] > 0
    a, b = np.polyfit(d[m], geral[:, x0:x0 + H][m], 1)
    rampa = np.minimum(np.arange(H) + 1, H - np.arange(H)).astype(np.float32)
    rampa = np.clip(rampa / (H * 0.3), 0.02, 1)
    soma[:, x0:x0 + H] += (a * d + b) * rampa
    peso[:, x0:x0 + H] += rampa
d = geral * 0.35 + (soma / np.maximum(peso, 1e-6)) * 0.65

# tira a inclinação do fundo da pedra (o que está mais atrás em cada região)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
A = np.stack([xx / W, yy / H, np.ones_like(xx)], -1)
m = mascara > 0
fundo = m.copy()
for _ in range(5):
    c = np.linalg.lstsq(A[fundo], d[fundo], rcond=None)[0]
    r = d - A @ c
    fundo = m & (r < np.percentile(r[m], 35))
r = d - A @ c
lo, hi = np.percentile(r[m], 4), np.percentile(r[m], 99.6)
alt = np.clip((r - lo) / (hi - lo), 0, 1)
# o entalhe fino (cabelo, dobra, moeda) vem da sombra da própria foto
cinza = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
fino = cv2.GaussianBlur(cinza, (0, 0), 1.5) - cv2.GaussianBlur(cinza, (0, 0), 14)

# as moedas (o monte, a da mão e as do cesto) são de ouro (usuário, 31/12: "as moedas devem reluzir como ouro")
MOEDAS = [[(452,692),(462,676),(482,662),(522,650),(562,636),(602,626),(640,610),(700,596),(790,594),(818,606),(826,634),(844,664),(888,672),(903,690),(880,711),
           (840,721),(740,725),(600,725),(500,723),(466,712)],   # só o monte: o tampo da mesa fica de pedra (usuário, 31/12)
          [(724,475),(742,463),(764,462),(774,480),(772,500),(752,508),(730,500)],
          [(322,585),(332,560),(365,548),(410,548),(448,565),(456,590),(430,603),(385,608),(340,602)]]
ouro = np.zeros((H, W), np.uint8)
for m_ in MOEDAS:
    q_ = np.array(m_, float)
    for _ in range(3):   # contorno arredondado (usuário, 31/12: "e arredonda")
        q_ = np.stack([0.75 * q_ + 0.25 * np.roll(q_, -1, 0), 0.25 * q_ + 0.75 * np.roll(q_, -1, 0)], 1).reshape(-1, 2)
    cv2.fillPoly(ouro, [np.round(q_ * (W / 1770)).astype(np.int32)], 255)
LARG = 1.95                                  # metros (fica da mesma altura do relevo da escola)
ALT = LARG * H / W
SALTO, GROSSO = 0.17, 0.16                   # o quanto as figuras saem; a espessura da laje
NX = 600
NY = round(NX * H / W)


def amostra(a, inter=cv2.INTER_AREA):
    return cv2.resize(a.astype(np.float32), (NX, NY), interpolation=inter)


z = cv2.GaussianBlur(amostra(alt), (0, 0), 0.8) * SALTO + amostra(np.clip(fino, -0.25, 0.25)) * 0.009   # entalhe leve: de luz rasante, mais que isso vira risco
dentro = amostra(mascara) > 0.5
# a beirada da pedra é arredondada
dist = cv2.distanceTransform(dentro.astype(np.uint8), cv2.DIST_L2, 5) * (LARG / NX)
z = np.where(dentro, z * np.clip(dist / 0.015, 0.3, 1), 0)

idx = -np.ones((NY, NX), np.int64)
idx[dentro] = np.arange(dentro.sum())
j, i = np.nonzero(dentro)
pos = np.stack([(i / (NX - 1) - 0.5) * LARG, (0.5 - j / (NY - 1)) * ALT, GROSSO + z[dentro]], 1)
uv = np.stack([i / (NX - 1), j / (NY - 1)], 1)
q = dentro[:-1, :-1] & dentro[1:, :-1] & dentro[:-1, 1:] & dentro[1:, 1:]
a, b, c, e = idx[:-1, :-1][q], idx[1:, :-1][q], idx[:-1, 1:][q], idx[1:, 1:][q]
tris = np.concatenate([np.stack([a, b, c], 1), np.stack([c, b, e], 1)])

# laterais e fundo: segue a borda da malha
arestas = np.concatenate([tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]])
chave = np.sort(arestas, 1)
_, inv, n = np.unique(chave, axis=0, return_inverse=True, return_counts=True)
beira = arestas[n[inv.ravel()] == 1]
extra_p, extra_uv, lados = [], [], []
base = len(pos)
volta = 0.0


def pedra_lisa(s_, z_):  # um pedaço de pedra sem figura da própria foto, em vaivém (sem emenda)
    k = abs((s_ / 0.45) % 2 - 1)
    return np.array([(900 + 400 * k) / 1770, (92 + 80 * min(1, z_ / 0.2)) / 828])


for k, (u, v) in enumerate(beira):
    for p in (pos[u], pos[v], (pos[v][0], pos[v][1], 0), (pos[u][0], pos[u][1], 0)):
        extra_p.append(p)
    a_, b_ = pos[u], pos[v]
    s0 = (a_[0] + a_[1])                     # acompanha o contorno (horizontal ou vertical)
    s1 = (b_[0] + b_[1])
    extra_uv += [pedra_lisa(s0, a_[2]), pedra_lisa(s1, b_[2]), pedra_lisa(s1, 0), pedra_lisa(s0, 0)]
    o = base + 4 * k
    lados += [(o, o + 2, o + 1), (o, o + 3, o + 2)]
pos = np.concatenate([pos, np.array(extra_p)])
uv = np.concatenate([uv, np.array(extra_uv)])
tris = np.concatenate([tris, np.array(lados)])


def normais(p, t):
    n = np.zeros_like(p)
    f = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
    for k in range(3):
        np.add.at(n, t[:, k], f)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)


nor = normais(pos, tris)

if len(sys.argv) > 4:   # a mesma pedra do relevo da escola, que fica ao lado (usuário, 31/12): leva a cor e o tom da textura dele
    ref = cv2.cvtColor(np.array(Image.open(sys.argv[4]).convert("RGB").resize((1024, 1024))), cv2.COLOR_RGB2LAB).astype(np.float32).reshape(-1, 3)
    ref = ref[(ref[:, 0] > 60) & (ref[:, 0] < 245)]
    lab = cv2.cvtColor(img, cv2.COLOR_RGB2LAB).astype(np.float32)
    meu = lab[mascara > 0]
    lab = (lab - meu.mean(0)) * np.minimum(ref.std(0) / meu.std(0), 1.05) + ref.mean(0)
    img = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB)
tex = Image.fromarray(img)
tex.thumbnail((3072, 3072), Image.LANCZOS)
jpg = io.BytesIO()
tex.save(jpg, "JPEG", quality=90)
ouro_ = cv2.GaussianBlur(ouro, (0, 0), 3)
centro = uv[tris].mean(1)
eh = ouro[np.clip((centro[:, 1] * (H - 1)).astype(int), 0, H - 1), np.clip((centro[:, 0] * (W - 1)).astype(int), 0, W - 1)] > 0
eh &= (tris < base).all(1)
ordem = np.argsort(eh, kind="stable")
tris, eh = tris[ordem], eh[ordem]
n_pedra, n_ouro = int((~eh).sum()) * 3, int(eh.sum()) * 3
# a cor do ouro: do escuro ao claro pela sombra da foto, com o contraste puxado para brilhar
lo_, hi_ = np.percentile(cinza[ouro > 0], 3), np.percentile(cinza[ouro > 0], 97)
t_ = np.clip((cinza - lo_) / (hi_ - lo_), 0, 1)[..., None]
dourado = np.where(t_ < 0.55, np.array([105, 66, 6]) + (np.array([226, 166, 28]) - np.array([105, 66, 6])) * (t_ / 0.55),
                   np.array([226, 166, 28]) + (np.array([255, 236, 140]) - np.array([226, 166, 28])) * ((t_ - 0.55) / 0.45))
dourado[ouro_ == 0] = (120, 80, 10)
tex2 = Image.fromarray(dourado.astype(np.uint8))
tex2.thumbnail((2048, 2048), Image.LANCZOS)
jpg2 = io.BytesIO()
tex2.save(jpg2, "JPEG", quality=92)
# cada moeda é uma peça redonda, com aro e miolo abaulado (usuário, 31/12: "arredonda cada moeda")
rng = np.random.default_rng(1993)
k_ = W / 1770
M = LARG / 1770                                    # metros por ponto da foto reduzida
altura_em = lambda x, y: GROSSO + float(z[min(NY - 1, int(y * k_ / H * NY)), min(NX - 1, int(x * k_ / W * NX))])
moedas = []                                        # (x, y na foto reduzida, raio)
passo = 17.0
for lin, y in enumerate(np.arange(380, 760, passo * 0.82)):
    for x in np.arange(300, 1000, passo) + (passo / 2) * (lin % 2):
        x_, y_ = x + rng.uniform(-2.5, 2.5), y + rng.uniform(-2.5, 2.5)
        # a moeda inteira tem de caber no monte ou no cesto
        if all(ouro[min(H - 1, int((y_ + b_) * k_)), min(W - 1, int((x_ + a_) * k_))] for a_, b_ in ((0, 0), (6, 0), (-6, 0), (0, 6), (0, -5))) and not (720 < x_ < 780 and y_ < 515):
            moedas.append((x_, y_, rng.uniform(9.5, 11.5)))
moedas.append((749, 483, 19))                      # a da mão
LADOS = 28
perfil = [(1.0, 0.0), (1.0, 0.55), (0.93, 0.8), (0.82, 0.8), (0.74, 0.55), (0.42, 0.86), (0.0, 1.0)]   # borda, aro, sulco e miolo
cp, cn_uv, ct = [], [], []
for n_, (x, y, r) in enumerate(moedas):
    raio, alto = r * M, r * M * 0.42
    centro = np.array([(x / 1770 - 0.5) * LARG, (0.5 - y / 828) * ALT, altura_em(x, y) + alto * 0.05 + rng.uniform(0, 0.004)])
    n = np.array([rng.uniform(-0.4, 0.4), rng.uniform(-0.1, 0.55), 1.0]); n /= np.linalg.norm(n)   # cada uma deitada de um jeito
    t1 = np.cross([0, 1, 0], n); t1 /= np.linalg.norm(t1); t2 = np.cross(n, t1)
    giro = rng.uniform(0, 2 * np.pi)
    o = len(cp)
    for rr, hh in perfil:
        for q in range(LADOS):
            a_ = 2 * np.pi * q / LADOS
            cp.append(centro + raio * rr * (np.cos(a_) * t1 + np.sin(a_) * t2) + alto * hh * n)
            cn_uv.append((0.5 + 0.49 * rr * np.cos(a_ + giro), 0.5 - 0.49 * rr * np.sin(a_ + giro)))
    for i_ in range(len(perfil) - 1):
        for q in range(LADOS):
            a_, b_, c_, d_ = o + i_ * LADOS + q, o + i_ * LADOS + (q + 1) % LADOS, o + (i_ + 1) * LADOS + q, o + (i_ + 1) * LADOS + (q + 1) % LADOS
            ct.append((a_, b_, d_))
            if i_ < len(perfil) - 2:
                ct.append((a_, d_, c_))
cp, cn_uv, ct = np.array(cp), np.array(cn_uv), np.array(ct)
cnor = normais(cp, ct)
# a face da moeda: aro de pontos e um perfil de imperador, como nos áureos de Trier
face = np.full((256, 256, 3), (224, 166, 32), np.uint8)
cv2.circle(face, (128, 128), 112, (255, 226, 120), 6, cv2.LINE_AA)
for q in range(44):
    cv2.circle(face, (int(128 + 98 * np.cos(q * np.pi / 22)), int(128 + 98 * np.sin(q * np.pi / 22))), 4, (255, 232, 140), -1, cv2.LINE_AA)
busto = np.array([(92, 190), (112, 160), (106, 140), (92, 132), (100, 122), (90, 112), (102, 100), (104, 76), (130, 60), (158, 72), (166, 100), (152, 128), (150, 156), (176, 190)])
cv2.fillPoly(face, [busto + 4], (150, 96, 8), cv2.LINE_AA)
cv2.fillPoly(face, [busto], (250, 206, 76), cv2.LINE_AA)
cv2.polylines(face, [np.array([(104, 78), (130, 72), (156, 86)])], False, (150, 96, 8), 6, cv2.LINE_AA)
face = cv2.GaussianBlur(face, (0, 0), 0.8)
jpg3 = io.BytesIO()
Image.fromarray(face).save(jpg3, "JPEG", quality=92)
# o fundo do monte fica mais escuro: a sombra entre uma moeda e outra
tex2 = Image.fromarray((dourado * 0.55).astype(np.uint8)); tex2.thumbnail((1024, 1024), Image.LANCZOS)
jpg2 = io.BytesIO(); tex2.save(jpg2, "JPEG", quality=88)
partes = [pos.astype(np.float32).tobytes(), nor.astype(np.float32).tobytes(), uv.astype(np.float32).tobytes(), tris.astype(np.uint32).tobytes(), jpg.getvalue(), jpg2.getvalue(), cp.astype(np.float32).tobytes(), cnor.astype(np.float32).tobytes(), cn_uv.astype(np.float32).tobytes(), ct.astype(np.uint32).tobytes(), jpg3.getvalue()]
vistas, bin_ = [], b""
for p in partes:
    vistas.append({"buffer": 0, "byteOffset": len(bin_), "byteLength": len(p)})
    bin_ += p + b"\0" * (-len(p) % 4)
g = {"asset": {"version": "2.0", "generator": "scripts/relevo-de-foto.py"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": "sculpture.pagamento"}],
     "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0}, {"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 4, "material": 1}, {"attributes": {"POSITION": 5, "NORMAL": 6, "TEXCOORD_0": 7}, "indices": 8, "material": 2}]}],
     "materials": [{"pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": 0, "roughnessFactor": 0.9}},
                   {"name": "ouro", "pbrMetallicRoughness": {"baseColorTexture": {"index": 1}, "metallicFactor": 0.85, "roughnessFactor": 0.28}, "emissiveTexture": {"index": 1}, "emissiveFactor": [0.12, 0.11, 0.08]},
                   {"name": "ouro", "doubleSided": True, "pbrMetallicRoughness": {"baseColorTexture": {"index": 2}, "metallicFactor": 0.85, "roughnessFactor": 0.26}, "emissiveTexture": {"index": 2}, "emissiveFactor": [0.24, 0.22, 0.15]}],
     "textures": [{"source": 0}, {"source": 1}, {"source": 2}], "images": [{"bufferView": 4, "mimeType": "image/jpeg"}, {"bufferView": 5, "mimeType": "image/jpeg"}, {"bufferView": 10, "mimeType": "image/jpeg"}],
     "accessors": [
         {"bufferView": 0, "componentType": 5126, "count": len(pos), "type": "VEC3", "min": pos.min(0).tolist(), "max": pos.max(0).tolist()},
         {"bufferView": 1, "componentType": 5126, "count": len(pos), "type": "VEC3"},
         {"bufferView": 2, "componentType": 5126, "count": len(uv), "type": "VEC2"},
         {"bufferView": 3, "componentType": 5125, "count": n_pedra, "type": "SCALAR"},
         {"bufferView": 3, "byteOffset": n_pedra * 4, "componentType": 5125, "count": n_ouro, "type": "SCALAR"},
         {"bufferView": 6, "componentType": 5126, "count": len(cp), "type": "VEC3", "min": cp.min(0).tolist(), "max": cp.max(0).tolist()},
         {"bufferView": 7, "componentType": 5126, "count": len(cp), "type": "VEC3"},
         {"bufferView": 8, "componentType": 5126, "count": len(cp), "type": "VEC2"},
         {"bufferView": 9, "componentType": 5125, "count": ct.size, "type": "SCALAR"}],
     "bufferViews": vistas, "buffers": [{"byteLength": len(bin_)}]}
js = json.dumps(g).encode()
js += b" " * (-len(js) % 4)
with open(saida, "wb") as f:
    f.write(struct.pack("<4sII", b"glTF", 2, 28 + len(js) + len(bin_)) + struct.pack("<I4s", len(js), b"JSON") + js + struct.pack("<I4s", len(bin_), b"BIN\0") + bin_)
print(len(moedas), "moedas;", "OK", len(pos), "vértices", len(tris), "triângulos", round((28 + len(js) + len(bin_)) / 1e6, 1), "MB")

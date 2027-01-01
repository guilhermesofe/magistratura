#!/usr/bin/env python3
# Faz o relevo em 3D a partir de UMA foto de frente (Pagamento de Neumagen, o original de Trier).
# uso: python3 -I scripts/relevo-de-foto.py FOTO MODELO_DE_PROFUNDIDADE.onnx SAIDA.glb FOTO_DO_AUREO FOTO_DA_COPIA_CLARA
# Regra do usuário (1/1): fiel ao original. Nada que não exista na pedra: nem moldura, nem prateleira, nem cor trocada.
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
mascara = np.zeros((H, W), np.uint8)
cv2.fillPoly(mascara, [np.round(np.array(BORDA) * (W / 1770)).astype(np.int32)], 1)

# os rostos: a foto do original é borrada neles. O desenho vem da cópia clara (a da placa, nítida), encaixada rosto a rosto;
# a cor e a luz de fundo continuam as da pedra original (usuário, 1/1: "lide com a cara deles que não tá bom")
def rostos(img, copia):
    base = cv2.resize(img, (1770, 828), interpolation=cv2.INTER_AREA)
    a = np.array(Image.open(copia).convert("RGB"))
    k = a.shape[1] / 1600
    # (caixa na foto-base, caixa na cópia reduzida a 1600 px) de cada cabeça
    cab = [((55,143,227,348),(95,160,235,308)), ((304,99,487,309),(295,128,427,282)), ((520,165,713,375),(446,160,598,322)),
           ((741,215,901,403),(620,195,752,338)), ((962,226,1145,414),(783,185,932,345)), ((1205,198,1355,370),(988,165,1112,302)),
           ((1416,160,1609,375),(1153,140,1302,298))]
    clahe = cv2.createCLAHE(2.0, (8, 8))
    cinz = lambda i: clahe.apply(cv2.cvtColor(i, cv2.COLOR_RGB2GRAY))

    def grad(i):
        g = cv2.GaussianBlur(cinz(i).astype(np.float32), (0, 0), 2)
        m = cv2.magnitude(cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1))
        return m / (m.max() + 1e-6)

    e = img.shape[1] / 1770
    saida = img.astype(np.float32)
    lab0 = cv2.cvtColor(img, cv2.COLOR_RGB2LAB).astype(np.float32)
    P = 30
    for (x0, y0, x1, y1), (u0, v0, u1, v1) in cab:
        w, h = x1 - x0 + 2 * P, y1 - y0 + 2 * P
        sx, sy = (u1 - u0) * k / (x1 - x0), (v1 - v0) * k / (y1 - y0)
        M0 = np.float32([[sx, 0, u0 * k - P * sx], [0, sy, v0 * k - P * sy]])
        c = cv2.warpAffine(a, M0, (w, h), flags=cv2.INTER_AREA | cv2.WARP_INVERSE_MAP)
        t = base[y0 - P:y1 + P, x0 - P:x1 + P]
        if (x0, y0) == (55, 143):   # o da esquerda tem o rosto gasto: sem traço para o encaixe automático, pontos marcados à mão
            nb = np.float32([(182,300),(200,325),(175,152),(226,230),(65,270),(78,325),(105,345)]) - (x0 - P, y0 - P)
            nc = np.float32([(200,276),(215,294),(166,161),(238,222),(103,252),(110,290),(135,306)]) * k
            M = cv2.estimateAffine2D(nb, nc, method=cv2.LMEDS)[0]
            M0, A, f = M, np.eye(2, 3, dtype=np.float32), np.zeros((h, w, 2), np.float32)
        else:
            _, A = cv2.findTransformECC(grad(t), grad(c), np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE,
                                        (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 400, 1e-7), None, 7)
            c2 = cv2.warpAffine(c, A, (w, h), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
            dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
            dis.setFinestScale(1); dis.setVariationalRefinementIterations(8)
            f = cv2.GaussianBlur(dis.calc(cv2.GaussianBlur(cinz(t), (0, 0), 1.5), cv2.GaussianBlur(cinz(c2), (0, 0), 1.5), None), (0, 0), 5)
        # o mesmo encaixe, agora em tamanho cheio, puxando direto da cópia (sem perder nitidez)
        X0, Y0, X1, Y1 = int((x0 - P) * e), int((y0 - P) * e), int((x1 + P) * e), int((y1 + P) * e)
        yy, xx = np.mgrid[Y0:Y1, X0:X1].astype(np.float32)
        px, py = xx / e - (x0 - P), yy / e - (y0 - P)
        qx = px + cv2.remap(f[..., 0], px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        qy = py + cv2.remap(f[..., 1], px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        rx = A[0, 0] * qx + A[0, 1] * qy + A[0, 2]
        ry = A[1, 0] * qx + A[1, 1] * qy + A[1, 2]
        peca = cv2.remap(a, (M0[0, 0] * rx + M0[0, 1] * ry + M0[0, 2]).astype(np.float32), (M0[1, 0] * rx + M0[1, 1] * ry + M0[1, 2]).astype(np.float32), cv2.INTER_CUBIC)
        labc = cv2.cvtColor(peca, cv2.COLOR_RGB2LAB).astype(np.float32)
        sig = 16 * e
        novo = cv2.GaussianBlur(lab0[Y0:Y1, X0:X1], (0, 0), sig)                  # cor e luz larga: do original
        novo[..., 0] += labc[..., 0] - cv2.GaussianBlur(labc[..., 0], (0, 0), sig)  # o desenho: da cópia
        novo = cv2.cvtColor(np.clip(novo, 0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB)
        m = np.zeros((Y1 - Y0, X1 - X0), np.float32)
        cv2.ellipse(m, (int(((x1 - x0) / 2 + P) * e), int(((y1 - y0) / 2 + P) * e)), (int((x1 - x0) * 0.52 * e), int((y1 - y0) * 0.52 * e)), 0, 0, 360, 1, -1)
        m = cv2.GaussianBlur(m, (0, 0), 9 * e)[..., None]
        saida[Y0:Y1, X0:X1] = saida[Y0:Y1, X0:X1] * (1 - m) + novo * m
    return np.clip(saida, 0, 255).astype(np.uint8)


if len(sys.argv) > 5:
    img = rostos(img, sys.argv[5])

# o pano envolvendo moedas na mão do último (usuário, 1/1: "um pano envolvendo moedas"): só a cor muda, como na mala da escola
PANO = [[(1463,662),(1466,642),(1478,624),(1494,613),(1514,614),(1529,627),(1538,645),(1556,658),(1552,668),(1540,672),(1532,690),(1505,696),(1482,692),(1468,678)],
        [(1478,737),(1508,740),(1504,758),(1497,778),(1481,776),(1476,756)]]
m_ = np.zeros((H, W), np.uint8)
for pol_ in PANO:
    cv2.fillPoly(m_, [np.round(np.array(pol_) * (W / 1770)).astype(np.int32)], 255)
m_ = (cv2.GaussianBlur(m_, (0, 0), 2.5) / 255)[..., None]
luz_ = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)[..., None].astype(np.float32) / 150
img = np.clip(img * (1 - m_) + np.array([146, 62, 48]) * luz_ * m_, 0, 255).astype(np.uint8)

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

LARG = 1.95                                  # metros (fica da mesma altura do relevo da escola)
ALT = LARG * H / W
SALTO, GROSSO = 0.115, 0.12                  # o quanto as figuras saem; a espessura da laje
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

tex = Image.fromarray(img)
tex.thumbnail((3072, 3072), Image.LANCZOS)
jpg = io.BytesIO()
tex.save(jpg, "JPEG", quality=90)
# as moedas, uma a uma, onde estão esculpidas (marcadas sobre a foto reduzida a 1770 px: x, y, raio)
# o contorno do monte e da boca do cesto, como estão na pedra: as moedas enchem tudo, sem buraco (usuário, 1/1)
# (traçado na foto nítida e levado para a foto-base: a mão pousada no monte fica livre, sem moeda em cima)
MONTE = [(445,705),(450,680),(474,662),(501,647),(528,638),(571,630),(610,622),(645,608),(660,594),(700,586),(760,584),(805,592),(830,612),(839,643),(842,659),(864,672),(900,680),(932,692),(962,699),(959,709),(920,717),(878,725),(838,726),(777,728),(698,730),(620,728),(544,726),(488,726),(453,717)]
MAO = [(662,601),(690,590),(730,586),(790,592),(822,605),(831,622),(815,633),(800,640),(782,646),(762,645),(745,635),(720,629),(695,625),(672,615)]
CESTO = [(322,586),(332,574),(352,567),(386,564),(420,567),(442,575),(450,586),(438,597),(412,603),(384,605),(354,602),(334,596)]
rng = np.random.default_rng(1993)
k_ = W / 1770
M = LARG / 1770                                    # metros por ponto da foto reduzida
altura_em = lambda x, y: GROSSO + float(z[min(NY - 1, int(y * k_ / H * NY)), min(NX - 1, int(x * k_ / W * NX))])


def enche(pol, raio, passo, fora=None):
    """duas camadas de moedas sobrepostas: a de baixo tapa os vãos da de cima"""
    pol = np.array(pol, np.float32)
    (x0, y0), (x1, y1) = pol.min(0), pol.max(0)
    for camada, folga in ((0, raio * 0.75), (1, raio * 0.95)):
        for lin, y in enumerate(np.arange(y0 + camada * passo * 0.4, y1, passo * 0.8)):
            for x in np.arange(x0 + (lin % 2 + camada) * passo / 2, x1, passo):
                x_, y_ = x + rng.uniform(-1.5, 1.5), y + rng.uniform(-1.5, 1.5)
                if fora is not None and cv2.pointPolygonTest(np.array(fora, np.float32), (float(x_), float(y_)), True) > -raio * 0.65:
                    continue            # a mão fica por cima do monte: a moeda só encosta nela
                if cv2.pointPolygonTest(pol, (float(x_), float(y_)), True) >= folga:
                    yield (x_, y_, raio * rng.uniform(0.94, 1.06), camada)


moedas = list(enche(MONTE, 13.5, 16, MAO)) + list(enche(CESTO, 10.5, 12.5)) + [(749, 483, 19, 1)]          # a última é a da mão
LADOS = 20
perfil = [(1.0, 0.0), (1.0, 0.55), (0.93, 0.8), (0.82, 0.8), (0.74, 0.55), (0.42, 0.86), (0.0, 1.0)]   # borda, aro, sulco e miolo
cp, cn_uv, ct = [], [], []
for n_, (x, y, r, camada) in enumerate(moedas):
    raio, alto = r * M, r * M * 0.22   # chatas, como moeda
    centro = np.array([(x / 1770 - 0.5) * LARG, (0.5 - y / 828) * ALT, altura_em(x, y) - alto * 0.6 + camada * alto * 0.9 + y * 0.000004])   # a de baixo fica na frente
    n = np.array([rng.uniform(-0.12, 0.12), rng.uniform(0.0, 0.2), 1.0]); n /= np.linalg.norm(n)   # cada uma deitada de um jeito
    t1 = np.cross([0, 1, 0], n); t1 /= np.linalg.norm(t1); t2 = np.cross(n, t1)
    giro = rng.uniform(-0.6, 0.6) if n_ < len(moedas) - 1 else 0.0   # quase de pé: o rosto se reconhece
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
# a face da moeda: um áureo de Trajano de verdade (foto enviada pelo usuário, 31/12), recortado em círculo
if len(sys.argv) > 4:
    aureo = np.array(Image.open(sys.argv[4]).convert("RGB"))[556 - 350:556 + 350, 942 - 350:942 + 350]
    face = cv2.resize(aureo, (384, 384), interpolation=cv2.INTER_AREA)
    yy_, xx_ = np.mgrid[0:384, 0:384]
    face[(xx_ - 192) ** 2 + (yy_ - 192) ** 2 > 186 ** 2] = (176, 128, 36)   # fora do círculo: ouro, para a beirada não sair branca
else:
    face = np.full((384, 384, 3), (224, 166, 32), np.uint8)
jpg3 = io.BytesIO()
Image.fromarray(face).save(jpg3, "JPEG", quality=92)
partes = [pos.astype(np.float32).tobytes(), nor.astype(np.float32).tobytes(), uv.astype(np.float32).tobytes(), tris.astype(np.uint32).tobytes(), jpg.getvalue(), cp.astype(np.float32).tobytes(), cnor.astype(np.float32).tobytes(), cn_uv.astype(np.float32).tobytes(), ct.astype(np.uint32).tobytes(), jpg3.getvalue()]
vistas, bin_ = [], b""
for p in partes:
    vistas.append({"buffer": 0, "byteOffset": len(bin_), "byteLength": len(p)})
    bin_ += p + b"\0" * (-len(p) % 4)
g = {"asset": {"version": "2.0", "generator": "scripts/relevo-de-foto.py"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": "sculpture.pagamento"}],
     "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0},
                               {"attributes": {"POSITION": 4, "NORMAL": 5, "TEXCOORD_0": 6}, "indices": 7, "material": 1}]}],
     # a pedra leva metade da luz da própria foto: a sombra calculada não escurece os rostos
     "materials": [{"pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "baseColorFactor": [0.28, 0.28, 0.28, 1], "metallicFactor": 0, "roughnessFactor": 0.9},
                    "emissiveTexture": {"index": 0}, "emissiveFactor": [0.66, 0.66, 0.66]},
                   {"name": "ouro", "doubleSided": True, "pbrMetallicRoughness": {"baseColorTexture": {"index": 1}, "metallicFactor": 0.55, "roughnessFactor": 0.26}, "emissiveTexture": {"index": 1}, "emissiveFactor": [0.75, 0.66, 0.38]}],
     "textures": [{"source": 0}, {"source": 1}], "images": [{"bufferView": 4, "mimeType": "image/jpeg"}, {"bufferView": 9, "mimeType": "image/jpeg"}],
     "accessors": [
         {"bufferView": 0, "componentType": 5126, "count": len(pos), "type": "VEC3", "min": pos.min(0).tolist(), "max": pos.max(0).tolist()},
         {"bufferView": 1, "componentType": 5126, "count": len(pos), "type": "VEC3"},
         {"bufferView": 2, "componentType": 5126, "count": len(uv), "type": "VEC2"},
         {"bufferView": 3, "componentType": 5125, "count": tris.size, "type": "SCALAR"},
         {"bufferView": 5, "componentType": 5126, "count": len(cp), "type": "VEC3", "min": cp.min(0).tolist(), "max": cp.max(0).tolist()},
         {"bufferView": 6, "componentType": 5126, "count": len(cp), "type": "VEC3"},
         {"bufferView": 7, "componentType": 5126, "count": len(cp), "type": "VEC2"},
         {"bufferView": 8, "componentType": 5125, "count": ct.size, "type": "SCALAR"}],
     "bufferViews": vistas, "buffers": [{"byteLength": len(bin_)}]}
js = json.dumps(g).encode()
js += b" " * (-len(js) % 4)
with open(saida, "wb") as f:
    f.write(struct.pack("<4sII", b"glTF", 2, 28 + len(js) + len(bin_)) + struct.pack("<I4s", len(js), b"JSON") + js + struct.pack("<I4s", len(bin_), b"BIN\0") + bin_)
print(len(moedas), "moedas;", "OK", len(pos), "vértices", len(tris), "triângulos", round((28 + len(js) + len(bin_)) / 1e6, 1), "MB")

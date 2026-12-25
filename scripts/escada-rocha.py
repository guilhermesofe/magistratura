"""TRIBUTÁRIO, a parte de fora (escada na rocha). Grava em public/galerias/salas/tributario/fora/:
  escada.glb  um andar da escada do usuário (Scaffold Stairs, dchant design), que se repete para cima e para baixo; guarda-corpos feitos com os mesmos tubos
  canion.glb  o cânion do rio do usuário (horseshoe_bend_near_grand_canyon.glb, da raiz), com as 100 fotos juntas numa só
  aco.jpg, penhasco.jpg (+ -relevo.jpg) e penhasco-altura.png: aço da escada e a rocha de perto (Cliff Side, Poly Haven, CC0)
uso: python3 -I scripts/escada-rocha.py ESCADA.glb PASTA_DO_CLIFF_SIDE      (numpy, pillow, scipy)
Medidas do andar (metros): x corre pela rocha, y = 0 no piso, a rocha fica em z = 0 e o vazio em -z. As mesmas de src/escadaNaRocha.ts."""
import io, json, struct, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as borra
OUT = "public/galerias/salas/tributario/fora/"; Image.MAX_IMAGE_PIXELS = None
def abre(f):
    b = open(f, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); return j, b[28 + n:]
def acc(j, b, i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; c = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[a["type"]]; t = {5126: "f4", 5125: "u4", 5123: "u2"}[a["componentType"]]
    o = v.get("byteOffset", 0) + a.get("byteOffset", 0); s = v.get("byteStride", 0)
    if s and s != c * np.dtype(t).itemsize: return np.lib.stride_tricks.as_strided(np.frombuffer(b, t, offset=o), (a["count"], c), (s, np.dtype(t).itemsize)).copy()
    return np.frombuffer(b, t, a["count"] * c, o).reshape(-1, c)
def foto(j, b, i): v = j["bufferViews"][j["images"][i]["bufferView"]]; o = v.get("byteOffset", 0); return Image.open(io.BytesIO(b[o:o + v["byteLength"]])).convert("RGB")
def pecas(j, b):
    """(nome, posição no mundo, normal, uv, índices, foto) de cada peça"""
    def mat(q):
        if "matrix" in q: return np.array(q["matrix"], float).reshape(4, 4).T
        x, y, z, w = q.get("rotation", [0, 0, 0, 1]); R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
        M = np.eye(4); M[:3, :3] = R * np.array(q.get("scale", [1, 1, 1])); M[:3, 3] = q.get("translation", [0, 0, 0]); return M
    def vai(i, M):
        q = j["nodes"][i]; M = M @ mat(q)
        if "mesh" in q:
            for p in j["meshes"][q["mesh"]]["primitives"]:
                A = p["attributes"]; m = j["materials"][p["material"]]["pbrMetallicRoughness"].get("baseColorTexture"); P = acc(j, b, A["POSITION"]) @ M[:3, :3].T + M[:3, 3]; N = np.linalg.inv(M[:3, :3])
                yield q.get("name", ""), P, (acc(j, b, A["NORMAL"]) @ N if "NORMAL" in A else None), acc(j, b, A["TEXCOORD_0"]), acc(j, b, p["indices"]).ravel().astype("u4"), (j["textures"][m["index"]]["source"] if m else None)
        for c in q.get("children", []): yield from vai(c, M)
    for r in j["scenes"][0]["nodes"]: yield from vai(r, np.eye(4))
def grava(nome, malhas, autor):
    """malhas: {nome: (P, N ou None, UV, I)}"""
    J = dict(asset=dict(version="2.0", extras=autor), scene=0, scenes=[dict(nodes=list(range(len(malhas))))], nodes=[], meshes=[], accessors=[], bufferViews=[], extensionsUsed=["KHR_mesh_quantization"], extensionsRequired=["KHR_mesh_quantization"]); B = b""
    def bota(a, tipo, comp, alvo, norm=False, mm=False, passo=0):
        nonlocal B; B += b"\0" * (-len(B) % 4); v = dict(buffer=0, byteOffset=len(B), byteLength=a.nbytes, target=alvo)
        if passo: v["byteStride"] = passo
        J["bufferViews"].append(v); B += a.tobytes(); q = dict(bufferView=len(J["bufferViews"]) - 1, componentType=comp, count=len(a), type=tipo)
        if norm: q["normalized"] = True
        if mm: q["min"] = a.min(0).tolist(); q["max"] = a.max(0).tolist()
        J["accessors"].append(q); return len(J["accessors"]) - 1
    for k, (P, N, U, I) in malhas.items():
        at = dict(POSITION=bota(P.astype("f4"), "VEC3", 5126, 34962, mm=True))
        if N is not None: n = np.zeros((len(N), 4), "i1"); n[:, :3] = np.round(N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9) * 127); q = bota(n, "VEC4", 5120, 34962, True, passo=4); J["accessors"][q]["type"] = "VEC3"; at["NORMAL"] = q
        at["TEXCOORD_0"] = bota(U.astype("f4"), "VEC2", 5126, 34962); i = bota(I.astype("u2" if len(P) < 65536 else "u4"), "SCALAR", 5123 if len(P) < 65536 else 5125, 34963)
        J["accessors"][i]["type"] = "SCALAR"; J["meshes"].append(dict(name=k, primitives=[dict(attributes=at, indices=i)])); J["nodes"].append(dict(name=k, mesh=len(J["meshes"]) - 1)); print(nome, k, len(I) // 3, "triângulos")
    B += b"\0" * (-len(B) % 4); J["buffers"] = [dict(byteLength=len(B))]; s = json.dumps(J, separators=(",", ":")).encode(); s += b" " * (-len(s) % 4)
    open(OUT + nome, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(s) + len(B)) + struct.pack("<II", len(s), 0x4E4F534A) + s + struct.pack("<II", len(B), 0x004E4942) + B); print(nome, round((28 + len(s) + len(B)) / 1e6, 2), "MB")
def junta(ls):
    P, N, U, I, n = [], [], [], [], 0
    for p, m, u, i in ls: P.append(p); N.append(m); U.append(u); I.append(i + n); n += len(p)
    return np.concatenate(P), np.concatenate(N), np.concatenate(U), np.concatenate(I)

# ———————————— ESCADA ————————————
K, U0, ZR, Y0 = .42, 22, -532.9, -23.652; ANDAR = 11.462 * K
met = lambda P: np.stack([(22 - (P[:, 0] + 1200.75)) * K, (P[:, 1] - Y0) * K, -(P[:, 2] - ZR) * K], 1)
j, b = abre(sys.argv[1]); c = np.asarray(foto(j, b, 0).convert("L").resize((1024, 1024), Image.LANCZOS)).astype("f4") / 255; c = c / borra(c, 45, mode="nearest"); c = 1 + (c - c.mean()) * .55  # só o escovado: a foto traz uma mancha de luz no meio, que repetida virava faixas
r_ = np.linspace(0, 1, 1024); r_ = np.clip(np.minimum(r_, 1 - r_) * 8, 0, 1); emenda = lambda a, e: (lambda f: a * f + np.roll(a, 512, e) * (1 - f))(r_[None, :] if e == 1 else r_[:, None]); c = emenda(emenda(c, 1), 0)
gn = np.random.default_rng(3); zinco = sum(borra(gn.normal(size=(1024, 1024)).astype("f4"), e, mode="wrap") * e for e in (9, 34)); c = c * (1 + .045 * zinco / zinco.std())  # leve mancha de zinco, como em estrutura galvanizada
cor_ = np.clip(.5 * c, 0, 1) ** (1 / 2.2); Image.fromarray((np.dstack([cor_ * .995, cor_, cor_ * 1.01]).clip(0, 1) * 255).astype("u1")).save(OUT + "aco.jpg", quality=86, optimize=True)
h = borra(c, .8, mode="wrap"); g = lambda e: np.clip(.5 + (np.roll(h, 1, e) - np.roll(h, -1, e)) * .8, 0, 1)
Image.fromarray((np.dstack([g(1), 1 - g(0), np.clip(.5 + (c - c.mean()) * 1.4, 0, 1)]) * 255).astype("u1")).save(OUT + "aco-relevo.jpg", quality=80)
quer = {n: 0 for n in [*range(46, 57), *range(35, 46), 32, 33, 57, 61, 31, 60, 58, 59, 62, 63, 64, 34, 152]}; quer[151] = -(23.652 - 10.11) + 0  # 151: o corredor junto à rocha, trazido para a altura do piso
lance, deck = [], []
for nome, P, N, U, I, _ in pecas(j, b):
    n = int(nome.split("_")[1])
    if n not in quer: continue
    P = met(P + [0, quer[n], 0]); N = N * [-1, 1, -1]; (deck if n in (151, 152) else lance).append((P, N, U, I))
d = [q for q in deck if q[0][:, 0].max() > 8][0]; a, z = d[0][:, 0].min(), d[0][:, 0].max(); deck.append((d[0] + [z - a, 0, 0], d[1], d[2], d[3])); XF = 2 * z - a  # mais um vão de piso, até a porta de cima
print("piso de cima: x", a, z, XF, "z", d[0][:, 2].min(), "topo y", d[0][:, 1].max())
def tubo(a, c, r=.047, lados=9):
    a, c = np.array(a, float), np.array(c, float); e = c - a; L = np.linalg.norm(e); e /= L; s = np.cross(e, [0, 1, 0] if abs(e[1]) < .9 else [1, 0, 0]); s /= np.linalg.norm(s); t = np.cross(e, s)
    P, N, U = [], [], []
    for i in range(lados + 1):
        w = 2 * np.pi * i / lados; n = np.cos(w) * s + np.sin(w) * t
        for q, l in ((a, 0), (c, L)): P.append(q + n * r); N.append(n); U.append((l / 2.4, i / lados * .1 + .37))
    I = [k for i in range(lados) for k in (2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3)]; return np.array(P), np.array(N), np.array(U), np.array(I, "u4")
X = lambda u: (U0 - u) * K; Zf, Zm, Zr = -(10.1 - .1) * K, -3.36 * K, -.1 * K; Z2 = -6.72 * K; Y = -.24  # frente, meio, junto à rocha, entre os dois lances; Y: a armação passa por baixo do piso
px = [X(30.1), X(26.9), X(16.9), X(13.7), X(6.9), X(.1), X(-6.8), XF - .05]; T = []
for i, x in enumerate(px):
    for q in (Zf, Zm, Zr):
        if q == Zm and i > 3 or q == Zr and i in (4, 6): continue
        T.append(tubo((x, Y, q), (x, Y + ANDAR, q)))
    T.append(tubo((x, Y, Zf), (x, Y, Zr)))
for q in (Zf, Zm, Zr): T.append(tubo((px[0], Y, q), (px[-1], Y, q)))
for x0, x1 in ((px[1], px[2]), (px[3], px[5]), (px[5], px[7])): T += [tubo((x0, Y, Zf - .05), (x1, Y + ANDAR, Zf - .05), .036), tubo((x1, Y, Zf + .05), (x0, Y + ANDAR, Zf + .05), .036)]  # os X da frente
def guarda(a, c, n=None):
    a, c = np.array(a, float), np.array(c, float); n = n or max(1, round(np.linalg.norm(c - a) / 1.3))
    for h, r in ((1.06, .026), (.72, .013), (.4, .013), (.1, .013)): yield tubo(a + [0, h, 0], c + [0, h, 0], r, 8)
    for i in range(n + 1): q = a + (c - a) * i / n; yield tubo(q - [0, .1, 0], q + [0, 1.06, 0], .021, 8)
x0, x1, M, e = X(17), X(26.85), ANDAR / 2, .05  # os lances vão de x0 a x1; M: o patamar
for a, c in (((x0, 0, Zf + e), (XF - e, 0, Zf + e)), ((XF - e, 0, Zf + e), (XF - e, 0, -.12)), ((X(30.1) + e, 0, Zm + e), (x0, 0, Zm + e)), ((X(30.1) + e, 0, Zm + e), (X(30.1) + e, 0, -.12)),
             ((X(30.1) + e, M, Zf + e), (X(30.1) + e, M, Zm - e)), ((X(30.1) + e, M, Zf + e), (x1, M, Zf + e)), ((X(30.1) + e, M, Zm - e), (x1, M, Zm - e)),
             ((x0, .1, Zf + e), (x1, M, Zf + e)), ((x0, .1, Z2 - .02), (x1, M, Z2 - .02)), ((x1, M + .1, Z2 + .02), (x0, ANDAR, Z2 + .02)), ((x1, M + .1, Zm - e), (x0, ANDAR, Zm - e))): T += guarda(a, c)
grade = lambda q0, q1: junta([*guarda((x0 + .03, 0, q0), (x0 + .03, 0, q1), 1), *[tubo((x0 + .03, .1, q0 + (q1 - q0) * i / 9), (x0 + .03, 1.06, q0 + (q1 - q0) * i / 9), .009, 6) for i in range(1, 9)]])
grava("escada.glb", {"andar": junta(lance + deck + T), "fecha-desce": grade(Zm - e, Z2 + e), "fecha-sobe": grade(Z2 - e, Zf + e)}, dict(j["asset"]["extras"], mudancas="um andar, com guarda-corpos e mais um vão de piso"))
print("medidas", dict(ANDAR=ANDAR, x0=x0, x1=x1, fim=XF, patamar=X(30.1), Zf=Zf, Zm=Zm, Z2=Z2, postes=px))

# ———————————— ROCHA DE PERTO ————————————
F = sys.argv[2] + "/"; n = 2048; cor = Image.open(F + "foto0.png").convert("RGB").resize((n, n), Image.LANCZOS); alt = Image.open(F + "foto1.png").convert("L"); cor.save(OUT + "penhasco.jpg", quality=80, optimize=True, progressive=True)
h = np.asarray(alt.resize((n, n), Image.LANCZOS)).astype("f4") / 255; fino = h - borra(h, 24, mode="wrap") + (np.asarray(cor.convert("L")).astype("f4") / 255) * .05
gx, gy = (np.roll(fino, 1, 1) - np.roll(fino, -1, 1)) * 7, (np.roll(fino, -1, 0) - np.roll(fino, 1, 0)) * 7
Image.fromarray((np.dstack([np.clip(.5 + .5 * np.tanh(gx), 0, 1), np.clip(.5 + .5 * np.tanh(gy), 0, 1), np.clip(.5 + (h.mean() - h) * .4, 0, 1)]) * 255).astype("u1")).save(OUT + "penhasco-relevo.jpg", quality=80, optimize=True)
Image.fromarray((borra(np.asarray(alt.resize((256, 256), Image.LANCZOS)).astype("f4"), 1, mode="wrap")).astype("u1")).save(OUT + "penhasco-altura.png", optimize=True)

# ———————————— CÂNION ————————————
j, b = abre("horseshoe_bend_near_grand_canyon.glb"); L = 4096; tela = Image.new("RGB", (L, L)); lug = {}; x = y = alto = 0
for i in sorted(range(len(j["images"])), key=lambda i: tuple(-v for v in foto(j, b, i).size[::-1])):
    im = foto(j, b, i); w, a = im.size
    if x + w > L: x, y, alto = 0, y + alto, 0
    tela.paste(im, (x, y)); lug[i] = (x, y, w, a); x += w; alto = max(alto, a)
from PIL import ImageFilter
tela = tela.filter(ImageFilter.UnsharpMask(1.6, 90, 2)); usado = y + alto; print("foto do cânion", L, usado); L2 = 1 << int(np.ceil(np.log2(usado))); tela.crop((0, 0, L, L2)).save(OUT + "canion.jpg", quality=86, optimize=True, progressive=True)
ls = []
for _, P, N, U, I, f in pecas(j, b):
    X0, Y0_, w, a = lug[f]; assert U.min() > -.01 and U.max() < 1.01, (U.min(), U.max()); uv = np.stack([(X0 + .5 + np.clip(U[:, 0], 0, 1) * (w - 1)) / L, (Y0_ + .5 + np.clip(U[:, 1], 0, 1) * (a - 1)) / L2], 1); ls.append((P, np.zeros_like(P), uv, I))
P, _, U, I = junta(ls)

# ———————————— RIO E PLANTAS (25/12: a foto aérea do rio ficava borrada vista da escada) ————————————
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import binary_closing, binary_dilation, binary_fill_holes, binary_opening, distance_transform_edt, label, map_coordinates, uniform_filter
q = .25; gx, gz = np.meshgrid(np.arange(-36, 122, q), np.arange(-185, -12, q)); H = LinearNDInterpolator(P[:, [0, 2]], P[:, 1])(gx, gz); furo = np.isnan(H); H[furo] = 9
base = lambda m: np.stack([m[0] * 0 + 1, m[0], m[1], m[0] ** 2, m[0] * m[1], m[1] ** 2, m[0] ** 3, m[1] ** 3, m[0] ** 2 * m[1], m[0] * m[1] ** 2], -1)  # a água do escaneamento é levemente empenada: acha-se a superfície dela
nx, nz = (gx - 43) / 80, (gz + 98) / 90; gy_, gx_ = np.gradient(H, q); plano = np.hypot(gx_, gy_) < .22; m = plano & (H < -18.4); BB = base((nx, nz))
for _ in range(12): c, *_r = np.linalg.lstsq(BB[m], H[m], rcond=None); F_ = BB @ c; m = (np.abs(H - F_) < .22) & (H < -17.9)
m = binary_opening(m, iterations=2); l, k = label(m); m = l == np.argmax(np.bincount(l.ravel())[1:]) + 1; m = binary_fill_holes(binary_closing(m, iterations=5)) & (H < F_ + .4); print("rio:", round(m.sum() * q * q * 16), "m2")
margem = distance_transform_edt(m) * q * 4; larga = binary_dilation(m, iterations=3) & ~furo; idc = -np.ones(m.shape, int); passo = 2; vs, us, tr = [], [], []
def vert(a, b):
    if idc[a, b] < 0: idc[a, b] = len(vs); vs.append((gx[a, b], F_[a, b] + .07, gz[a, b])); us.append((min(margem[a, b], 40) / 40, 0))
    return idc[a, b]
for a in range(0, m.shape[0] - passo, passo):
    for b_ in range(0, m.shape[1] - passo, passo):
        if larga[a:a + passo + 1, b_:b_ + passo + 1].any(): v = [vert(a, b_), vert(a + passo, b_), vert(a + passo, b_ + passo), vert(a, b_ + passo)]; tr += [v[0], v[1], v[2], v[0], v[2], v[3]]
vi, vj = (P[:, 2] + 185) / q, (P[:, 0] + 36) / q; mg = map_coordinates(margem, [vi, vj], order=1, mode="nearest"); fv = map_coordinates(F_, [vi, vj], order=1, mode="nearest"); fundo = (mg > .3) & (P[:, 1] < fv + 1.2); P2 = P.copy(); P2[fundo, 1] = np.minimum(P[fundo, 1], fv[fundo]) - np.clip(mg[fundo] / 8, .12, .6)  # o leito desce: nada fura a água
grava("canion.glb", {"canion": (P2, None, U, I)}, j["asset"]["extras"]); agua = (np.array(vs), None, np.array(us), np.array(tr))
# plantas: onde a foto é verde, perto da escada, fora da água
im = np.asarray(tela.crop((0, 0, L, L2))).astype("f4"); T = P[I.reshape(-1, 3)]; X_ = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); ar = np.linalg.norm(X_, axis=1) / 2; rng = np.random.default_rng(5)
perto = np.hypot(T[:, :, 0].mean(1) + 5, T[:, :, 2].mean(1) + 86) < 48; n = rng.poisson(np.where(perto, ar * 70, 0)); t = np.repeat(np.arange(len(T)), n); w = rng.random((len(t), 2)); w = np.where(w.sum(1, keepdims=True) > 1, 1 - w, w); w = np.c_[1 - w.sum(1), w]
pp = (T[t] * w[..., None]).sum(1); uv = (U[I.reshape(-1, 3)][t] * w[..., None]).sum(1); suave = np.dstack([uniform_filter(im[..., e], 5) for e in range(3)]); cc = suave[(uv[:, 1] * L2).astype(int) % L2, (uv[:, 0] * L).astype(int) % L]
ia, ib = ((pp[:, 2] + 185) / q).round().astype(int).clip(0, m.shape[0] - 1), ((pp[:, 0] + 36) / q).round().astype(int).clip(0, m.shape[1] - 1)
verde = (cc[:, 1] > cc[:, 0] * .965) & (cc[:, 1] > cc[:, 2] * 1.1) & ~m[ia, ib] & (pp[:, 1] < -13) & (np.abs(X_[t, 1]) / np.maximum(ar[t] * 2, 1e-9) > .45); pp = pp[verde]; falha = np.sin(pp[:, 0] * 3.1 + 1.7 * np.sin(pp[:, 2] * 2.2)) + np.sin(pp[:, 2] * 3.7 + 1.3 * np.sin(pp[:, 0] * 4.3)) + rng.normal(0, .55, len(pp)) > -.35; pp = pp[falha]; pp = pp[rng.permutation(len(pp))[:1900]]; print("plantas", len(pp), "de", verde.sum())
grava("rio.glb", {"agua": agua}, j["asset"]["extras"])
# as plantas do deserto que o usuário mandou (pacote de Mojave): na margem e, secas, na encosta. Perto da escada vai a versão caprichada (1); longe, a leve (2)
g_ = .25 + np.pi / 2; ex, ez = 5, -4; esc_ = np.array([-5, -13.6, -86]) + np.array([ex * np.cos(g_) - ez * np.sin(g_), 2, ex * np.sin(g_) + ez * np.cos(g_)]) / 4; metros = lambda p: np.linalg.norm(p - esc_, axis=1) * 4; paraZ = lambda p: -(p[:, 0] + 5) * 4 * np.sin(g_) + (p[:, 2] + 86) * 4 * np.cos(g_)
md = metros(T.mean(1)); n = rng.poisson(np.where(md < 75, ar * 16 * .16, 0)); t = np.repeat(np.arange(len(T)), n); w = rng.random((len(t), 2)); w = np.where(w.sum(1, keepdims=True) > 1, 1 - w, w); w = np.c_[1 - w.sum(1), w]; sec = (T[t] * w[..., None]).sum(1); uv = (U[I.reshape(-1, 3)][t] * w[..., None]).sum(1); largo_ = uniform_filter(im.mean(2), 25); claro = largo_[(uv[:, 1] * L2).astype(int) % L2, (uv[:, 0] * L).astype(int) % L]; ia, ib = ((sec[:, 2] + 185) / q).round().astype(int).clip(0, m.shape[0] - 1), ((sec[:, 0] + 36) / q).round().astype(int).clip(0, m.shape[1] - 1)
mancha = np.sin(sec[:, 0] * 1.9 + 2 * np.sin(sec[:, 2] * 1.3)) + np.sin(sec[:, 2] * 2.3 + sec[:, 0]) > -.2  # em manchas, não espalhado por igual
fica = (np.abs(X_[t, 1]) / np.maximum(ar[t] * 2, 1e-9) > .6) & ~m[ia, ib] & (paraZ(sec) < -6) & mancha; sec, claro = sec[fica], claro[fica]; o_ = rng.permutation(len(sec))[:1100]; sec, claro = sec[o_], claro[o_]
QUAIS = {"creosoto": ([(30, 31), (32,)], 0), "salvia": ([(6, 7), (9,)], 1), "zimbro": ([(104, 105), (107,)], 2), "capim": ([(38,), (39,)], 3)}  # malhas do pacote e lugar na folha de fotos
pj, pb = abre(sys.argv[3]); folha = Image.new("RGBA", (2048, 2048)); saida = {}
for k, img in enumerate((11, 5, 32, 0)):
    v = pj["bufferViews"][pj["images"][img]["bufferView"]]; o = v.get("byteOffset", 0); a = np.asarray(Image.open(io.BytesIO(pb[o:o + v["byteLength"]])).convert("RGBA").resize((1024, 1024), Image.LANCZOS)).astype("f4"); ch = a[..., 3] / 255
    cor = np.dstack([borra(a[..., e] * ch, 5) / (borra(ch, 5) + .02) for e in range(3)]); a[..., :3] = a[..., :3] * ch[..., None] + cor * (1 - ch[..., None]); a[1000:, 1000:] = (74, 58, 46, 255); folha.paste(Image.fromarray(a.clip(0, 255).astype("u1")), (k % 2 * 1024, k // 2 * 1024))  # canto = casca do tronco
folha.save(OUT + "plantas.webp", quality=80, alpha_quality=80, method=6)
def le(i, c):
    q_ = pj["accessors"][i]; v = pj["bufferViews"][q_["bufferView"]]; return np.frombuffer(pb, {5126: "<f4", 5125: "<u4", 5123: "<u2"}[q_["componentType"]], q_["count"] * c, v.get("byteOffset", 0) + q_.get("byteOffset", 0)).reshape(-1, c)
for nome, (lods, k) in QUAIS.items():
    for l_, ms in enumerate(lods):
        PP, UU, II, b0 = [], [], [], 0
        for mi in ms:
            pr = pj["meshes"][mi]["primitives"][0]; p_ = le(pr["attributes"]["POSITION"], 3); u_ = le(pr["attributes"]["TEXCOORD_0"], 2); casca = "bark" in pj["meshes"][mi]["name"]
            u_ = np.full_like(u_, 1012 / 1024) if casca else u_; UU.append((np.array([k % 2, k // 2]) + np.clip(u_, .001, .999)) / 2); PP.append(p_); II.append(le(pr["indices"], 1).ravel().astype("i8") + b0); b0 += len(p_)
        p_ = np.concatenate(PP); h = p_[:, 1].max(); saida[f"{nome}-{l_ + 1}"] = (p_ / h, None, np.concatenate(UU), np.concatenate(II))
def planta(pts, mistura, alt, luz):  # sorteia a espécie e a altura (m); a luz do chão ali (1..9) vai junto da altura: planta na sombra fica na sombra
    qual = rng.choice(list(QUAIS), len(pts), p=mistura); dist = metros(pts); grupo = .5 + .25 * np.sin(pts[:, 0] * 2.7 + 2 * np.sin(pts[:, 2] * 1.9)) + .25 * np.sin(pts[:, 2] * 4.1 + 1.5 * np.sin(pts[:, 0] * 3.3))  # altura parecida entre vizinhas: formam grupos
    for nome in QUAIS:
        a0, a1 = alt[nome]
        for l_ in (1, 2):
            e = (qual == nome) & ((dist < dict(creosoto=36, salvia=62, zimbro=30, capim=50)[nome]) == (l_ == 1)); lug_.setdefault(f"{nome}-{l_}", []).append(np.c_[pts[e], np.round(np.clip(luz[e] / 16, 1, 9)) * 10 + a0 + (a1 - a0) * (.6 * grupo[e] ** 1.6 + .4 * rng.random(e.sum()) ** 1.8), rng.random(e.sum())])
lug_ = {}; planta(pp, [.42, .2, .2, .18], dict(creosoto=(1.0, 3.4), salvia=(.7, 1.7), zimbro=(1.2, 4.4), capim=(.5, 1.1)), np.full(len(pp), 150.)); planta(sec, [.12, .4, 0, .48], dict(creosoto=(.7, 1.6), salvia=(.5, 1.2), zimbro=(1, 1), capim=(.4, .85)), claro)
for k, v in lug_.items():
    v = np.concatenate(v); print(k, len(v), "pés")
    if len(v): saida["em-" + k] = (v[:, :3], None, v[:, 3:], np.zeros(3, "i8"))
    else: del saida[k]
grava("plantas.glb", saida, dict(title="Mojave desert plants (Joshua tree, shrubs, grass)"))

"""TRIBUTÁRIO, a parte de fora: enche de verde as margens do rio (pedido do usuário, 27/12). Lê canion.glb, rio.glb e plantas.glb e acrescenta pés à lista de cada planta de longe.
Tamareiras: "Date palm and vegetation", borsh_and (CC-BY 4.0), do usuário, em dois planos cruzados (fotos feitas por scripts/tamareiras-em-foto.html).
uso: python3 -I scripts/margens-do-rio.py TAMAREIRAS.png   (rodar uma vez, depois de scripts/escada-rocha.py; se já rodou, refaz só os pés dele)"""
import json, struct, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as borra, distance_transform_edt, binary_fill_holes
from scipy.interpolate import LinearNDInterpolator
D = "public/galerias/salas/tributario/fora/"
def abre(f): b = open(D + f, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; return json.loads(b[20:20 + n]), b[28 + n:]
def le(j, b, i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; c = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[a["type"]]; t = {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]]
    return np.frombuffer(b, t, a["count"] * c, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, c)
def peca(j, b, nome): p = next(m for m in j["meshes"] if m["name"] == nome)["primitives"][0]; return p, le(j, b, p["attributes"]["POSITION"]), le(j, b, p["attributes"]["TEXCOORD_0"]), le(j, b, p["indices"]).ravel()
cj, cb = abre("canion.glb"); rj, rb = abre("rio.glb"); pj, pb = abre("plantas.glb"); rng = np.random.default_rng(27)
_, P, _, I = peca(cj, cb, "canion"); _, A, UA, _ = peca(rj, rb, "agua")
q = .25; x0, z0 = -36, -185; W, H = int(158 / q), int(173 / q)
m = np.zeros((H, W), bool); f = UA[:, 0] > 0; ia = ((A[f, 2] - z0) / q).round().astype(int).clip(0, H - 1); ib = ((A[f, 0] - x0) / q).round().astype(int).clip(0, W - 1)
for a in (0, 1): 
    for b in (0, 1): m[(ia + a).clip(0, H - 1), (ib + b).clip(0, W - 1)] = True
m = binary_fill_holes(m) & True; m &= distance_transform_edt(~m) < 1; terra = distance_transform_edt(~m) * q * 4  # metros até a água
T = P[I.reshape(-1, 3)]; X = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); ar = np.linalg.norm(X, axis=1) / 2; plano = np.abs(X[:, 1]) / np.maximum(ar * 2, 1e-9)
def semeia(por_m2, longe, minimo):
    n = rng.poisson(ar * 16 * por_m2 * (plano > minimo)); t = np.repeat(np.arange(len(T)), n); w = rng.random((len(t), 2)); w = np.where(w.sum(1, keepdims=True) > 1, 1 - w, w); w = np.c_[1 - w.sum(1), w]; p = (T[t] * w[..., None]).sum(1)
    i, k = ((p[:, 2] - z0) / q).round().astype(int), ((p[:, 0] - x0) / q).round().astype(int); ok = (i >= 0) & (k >= 0) & (i < H) & (k < W); p, i, k = p[ok], i[ok], k[ok]; d = terra[i, k]; ok = (d > .6) & (d < longe) & (p[:, 1] < -10); return p[ok], d[ok]
onda = lambda p, s: .5 + .25 * np.sin(p[:, 0] * s + 2 * np.sin(p[:, 2] * s * .7)) + .25 * np.sin(p[:, 2] * s * 1.3 + 1.6 * np.sin(p[:, 0] * s * 1.1))
mata, dm = semeia(.34, 46, .4); largura = 13 + 27 * onda(mata, .55); fica = rng.random(len(mata)) < np.clip(1.15 - dm / largura, 0, 1); mata, dm = mata[fica], dm[fica]  # faixa de largura irregular, cerrada junto da água
enc, de = semeia(.022, 170, .55); ok = (de > 20) & (onda(enc, .8) > .38); enc, de = enc[ok][:2200], de[ok][:2200]; mata, dm = np.r_[mata, enc], np.r_[dm, de]  # e subindo a encosta, em manchas
g_ = .25 + np.pi / 2; mirante = np.array([-5 + (5 * np.cos(g_) + 24 * np.sin(g_)) / 4, -86 + (5 * np.sin(g_) - 24 * np.cos(g_)) / 4]); longe_ = np.hypot(mata[:, 0] - mirante[0], mata[:, 2] - mirante[1]) * 4 > 78  # de perto, vista de cima, a palmeira plana se denuncia: só ao longe
olhos = longe_ & (onda(mata, .31) > .62) & (dm < 18) & (rng.random(len(mata)) < .09); palmas = mata[olhos]; mata, dm = mata[~olhos], dm[~olhos]  # tamareiras em grupos, como num oásis
o = rng.permutation(len(mata))[:8600]; mata, dm = mata[o], dm[o]; alto = onda(mata, 1.7)
qual = rng.choice(["creosoto", "zimbro", "salvia", "capim"], len(mata), p=[.74, .05, .13, .08]); medida = dict(creosoto=(1.6, 5.2), zimbro=(2.4, 7), salvia=(.8, 1.8), capim=(.6, 1.3)); listas = {}
for nome, (a0, a1) in medida.items():
    e = qual == nome; h = a0 + (a1 - a0) * (.55 * alto[e] ** 1.4 + .45 * rng.random(e.sum()) ** 1.6) * np.clip(1.15 - dm[e] / 60, .4, 1); listas[nome] = np.c_[mata[e] - [0, .02, 0], 9 * 10 + np.minimum(h, 9.5), rng.random(e.sum())]
print("pés novos", {k: len(v) for k, v in listas.items()})
CENAS = [[0, 0, 5.244, 5.141, -4.859], [1, 0, 5.915, 5.141, -1.841], [2, 0, 5.814, 4.827, -2.536], [3, 0, 5.233, 4.827, -5.809], [0, 1, 5.49, 3.976, -.283], [1, 1, 5.522, 3.976, -1.206]]  # coluna, linha, lado do quadro, altura da planta, onde o quadro começa (medidas que a página mostra)
extra = pj["asset"]["extras"]; fo = Image.open(D + "plantas.webp").convert("RGBA").crop((0, 0, 2048, 2048)); alto_ = 3072; folha = Image.new("RGBA", (2048, alto_)); folha.paste(fo, (0, 0))
pal = Image.open(sys.argv[1]).convert("RGBA").resize((2048, 1024), Image.LANCZOS); a = np.asarray(pal).astype("f4"); ch = a[..., 3] / 255; ch2 = ch[..., None]
cinza = (a[..., :3] @ [.3, .6, .1])[..., None]; c = a[..., :3] * 1.05 - cinza * .05; c = c * [.52, .60, .36]  # do desenho para a folha de verdade: menos amarelo, mais escura
fundo_ = np.dstack([borra(c[..., e] * ch, 5) / (borra(ch, 5) + .02) for e in range(3)]); c = c * ch2 + fundo_ * (1 - ch2); folha.paste(Image.fromarray(np.dstack([c, a[..., 3]]).clip(0, 255).astype("u1")), (0, 2048)); folha.save(D + "plantas.webp", quality=80, alpha_quality=80, method=6)
# regrava o arquivo inteiro, trocando só as listas "em-<planta>-2" (as antigas ficam; as deste script vêm depois delas)
dados = {m_["name"]: peca(pj, pb, m_["name"])[1:] for m_ in pj["meshes"] if "tamareira" not in m_["name"]}; antes = extra.get("antes") or {}
if not extra.get("folhaAlta"): dados = {k: (v[0], v[1] if k.startswith("em-") else v[1] * [1, 2048 / alto_], v[2]) for k, v in dados.items()}
for n in range(3):
    V, UV_ = [], []
    for e, (k, l, lado, h, b0) in enumerate(CENAS[2 * n:2 * n + 2]):
        for x, y in ((0, 0), (1, 0), (1, 1), (0, 1)): d = (b0 + x * lado) / h; V.append((d, y * lado / h, 0) if e == 0 else (0, y * lado / h, -d if False else d)); UV_.append(((k + .004 + x * .992) * 512 / 2048, (2048 + (l + 1 - .004 - y * .992) * 512) / alto_))
    dados[f"tamareira{n + 1}-2"] = (np.array(V), np.array(UV_), np.array([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7])); v = palmas[n::3]; dados[f"em-tamareira{n + 1}-2"] = (v - [0, .02, 0], np.c_[90 + 5.2 + 4.2 * rng.random(len(v)), rng.random(len(v))], np.zeros(3, "i8")); print("tamareiras", len(v))
for nome, v in listas.items():
    k = f"em-{nome}-2"
    if k not in dados: dados[k] = (np.zeros((0, 3)), np.zeros((0, 2)), np.zeros(3, "i8"))
    n = antes.setdefault(k, len(dados[k][0])); dados[k] = (np.r_[dados[k][0][:n], v[:, :3]], np.r_[dados[k][1][:n], v[:, 3:]], np.zeros(3, "i8"))
J = dict(asset=dict(version="2.0", extras=dict(pj["asset"]["extras"], antes=antes, folhaAlta=True, tamareiras="Date palm and vegetation, borsh_and (https://sketchfab.com/borsh_and), CC-BY-4.0")), scene=0, scenes=[dict(nodes=list(range(len(dados))))], nodes=[], meshes=[], accessors=[], bufferViews=[]); B = b""
def bota(a, tipo, comp, alvo, mm=False):
    global B; B += b"\0" * (-len(B) % 4); J["bufferViews"].append(dict(buffer=0, byteOffset=len(B), byteLength=a.nbytes, target=alvo)); B += a.tobytes(); r = dict(bufferView=len(J["bufferViews"]) - 1, componentType=comp, count=len(a), type=tipo)
    if mm: r["min"] = a.min(0).tolist(); r["max"] = a.max(0).tolist()
    J["accessors"].append(r); return len(J["accessors"]) - 1
for k, (p, u, i) in dados.items():
    print(k, len(p), "pontos", len(i) // 3, "triângulos"); g = len(p) >= 65536; at = dict(POSITION=bota(p.astype("<f4"), "VEC3", 5126, 34962, True), TEXCOORD_0=bota(u.astype("<f4"), "VEC2", 5126, 34962)); x = bota(np.asarray(i).astype("<u4" if g else "<u2"), "SCALAR", 5125 if g else 5123, 34963)
    J["meshes"].append(dict(name=k, primitives=[dict(attributes=at, indices=x)])); J["nodes"].append(dict(name=k, mesh=len(J["meshes"]) - 1))
B += b"\0" * (-len(B) % 4); J["buffers"] = [dict(byteLength=len(B))]; s = json.dumps(J, separators=(",", ":")).encode(); s += b" " * (-len(s) % 4)
open(D + "plantas.glb", "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(s) + len(B)) + struct.pack("<II", len(s), 0x4E4F534A) + s + struct.pack("<II", len(B), 0x004E4942) + B)

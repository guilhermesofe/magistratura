# Símbolo "sentido formal": os 5 cacos do vaso do usuário, no lugar em que se encaixam, com a silhueta mudada para ÂNFORA (pé, bojo, pescoço fino, duas alças) e relevo gravado
# ("fino de rico", usuário, 26/12). Cada ponto do pote guarda sua altura na parede e sua fundura; só o perfil muda, por isso as quebras continuam encaixando.
# Uso: python3 scripts/vaso.py partes_de_um_vaso.glb
import json, struct, sys
import numpy as np
import cv2
from PIL import Image
d = open(sys.argv[1], "rb").read(); n = struct.unpack("<I", d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]
def le(i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; k = {"SCALAR": 1, "VEC3": 3}[a["type"]]; t = {5126: "f4", 5125: "u4", 5123: "u2"}[a["componentType"]]; o = v.get("byteOffset", 0) + a.get("byteOffset", 0); s = v.get("byteStride", k * int(t[1]))
    return np.ndarray((a["count"], k), "<" + t, b, o, (s, int(t[1]))).copy()
fecha = {}
for a in j["animations"]: # o vaso está fechado no meio da animação
    for c in a["channels"]: s = a["samplers"][c["sampler"]]; t = le(s["input"])[:, 0]; fecha[c["target"]["node"]] = le(s["output"])[np.abs(t - 5.6).argmin()]
cacos = [(i, x) for i, x in enumerate(j["nodes"]) if x.get("name", "").startswith("Plane_cell")]
partes = [(x["name"], [(q, le(p["attributes"]["POSITION"]) + (fecha[i] if i in fecha else np.array(x["translation"])), le(p["attributes"]["NORMAL"]), le(p["indices"])) for q, f in enumerate(x["children"]) for p in j["meshes"][j["nodes"][f]["mesh"]]["primitives"]]) for i, x in cacos]
tudo = np.vstack([p for _, m in partes for _, p, _, _ in m]); lo, hi = tudo.min(0), tudo.max(0); meio = (lo + hi) / 2; print("vaso fechado", hi - lo)
# --- perfil do pote (de fora, do fundo à boca) e perfil da ânfora
P = tudo - meio; r, y = np.hypot(P[:, 0], P[:, 2]), P[:, 1]
def liso(pts, n=700, voltas=2):
    q = np.array(pts, float)
    for _ in range(voltas): q = np.vstack([q[:1], np.stack([q[:-1] * .75 + q[1:] * .25, q[:-1] * .25 + q[1:] * .75], 1).reshape(-1, 2), q[-1:]]) # Chaikin
    a = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; t = np.linspace(0, a[-1], n); return np.stack([np.interp(t, a, q[:, 0]), np.interp(t, a, q[:, 1])], 1), a[-1]
hs = np.linspace(y.min(), y.max(), 40); fora = [(0, y.min()), (r[y < y.min() + .004].max() * .6, y.min())] + [(r[abs(y - h) < .012].max(), h) for h in hs]
A, _ = liso(fora)
B, comp = liso([(0, -.57), (.15, -.57), (.168, -.565), (.168, -.545), (.145, -.53), (.10, -.505), (.062, -.465), (.05, -.435), (.066, -.42), (.066, -.405), (.052, -.39), (.085, -.35), (.17, -.26), (.24, -.14), (.275, 0), (.27, .11), (.225, .2), (.155, .262), (.105, .305), (.085, .36), (.08, .43), (.09, .49), (.12, .53), (.158, .552), (.168, .56), (.168, .575), (.158, .582)])
def moldura(C): t = np.gradient(C, axis=0); t /= np.hypot(*t.T)[:, None]; return t, np.stack([t[:, 1], -t[:, 0]], 1) # ao longo e para fora
(TA, NA), (TB, NB) = moldura(A), moldura(B); FINO = .013 # parede da ânfora
def muda(p, n):
    ang = np.arctan2(p[:, 2], p[:, 0]); q = np.stack([np.hypot(p[:, 0], p[:, 2]), p[:, 1]], 1); k = np.concatenate([((c[:, None] - A[None]) ** 2).sum(2).argmin(1) for c in np.array_split(q, 60)])
    dentro = np.clip(-((q - A[k]) * NA[k]).sum(1), 0, None); novo = B[k] - NB[k] * (np.clip(dentro / PAREDE, 0, 1) * FINO)[:, None]
    c, s = np.cos(ang), np.sin(ang); nr, no = n[:, 0] * c + n[:, 2] * s, -n[:, 0] * s + n[:, 2] * c; a, b_ = nr * NA[k, 0] + n[:, 1] * NA[k, 1], nr * TA[k, 0] + n[:, 1] * TA[k, 1]
    fora_ = dentro < PAREDE * .5; reto = abs(a) > .7; a, b_, no = np.where(reto, np.where(fora_, 1, -1), a), np.where(reto, 0, b_), np.where(reto, 0, no); R, Y = a * NB[k, 0] + b_ * TB[k, 0], a * NB[k, 1] + b_ * TB[k, 1]; novo[:, 0] = np.maximum(novo[:, 0], 0)
    return np.stack([novo[:, 0] * c, novo[:, 1], novo[:, 0] * s], 1), np.stack([R * c - no * s, Y, R * s + no * c], 1), ang / (2 * np.pi) + .5, k / (len(A) - 1), fora_ & reto
q = np.stack([r, y], 1); dd = np.array([np.sqrt(((A - c) ** 2).sum(1).min()) for c in q]); PAREDE = np.percentile(dd, 70); print("parede do pote", PAREDE, "comprimento do perfil", comp)
def parte(p, n, ix): # cada triângulo vira quatro: curva lisa
    t = ix.reshape(-1, 3); e = np.sort(np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); e, inv = np.unique(e, axis=0, return_inverse=True); inv = inv.reshape(3, -1) + len(p)
    m = n[e].sum(1); m /= np.maximum(np.linalg.norm(m, axis=1), 1e-9)[:, None]; p = np.vstack([p, p[e].mean(1)]); n = np.vstack([n, m]); a, b_, c = t.T; x, y_, z = inv
    return p, n, np.vstack([np.stack(q, 1) for q in ((a, x, z), (x, b_, y_), (z, y_, c), (x, y_, z))])
partes2 = []
for nome, ms in partes:
    saida = []
    for q, p, n_, ix in ms:
        p, n_, t = parte(p - meio, n_, ix); p, n_, u, v, face = muda(p, n_)
        if q == 0: # a costura do desenho (u de 1 para 0): repete os pontos
            volta = (np.ptp(u[t], axis=1) > .5) & face[t].all(1); alvo = np.unique(t[volta][u[t[volta]] < .5]); novo = {a: len(p) + i for i, a in enumerate(alvo)}
            tv = t[volta]; t[volta] = np.where(u[tv] < .5, np.vectorize(lambda a: novo.get(a, a), otypes=[int])(tv), tv) if len(tv) else tv; p, n_, v, u = np.vstack([p, p[alvo]]), np.vstack([n_, n_[alvo]]), np.r_[v, v[alvo]], np.r_[u, u[alvo] + 1]
        lado_ = (np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]) * n_[t].sum(1)).sum(1) < 0; t[lado_] = t[lado_][:, ::-1]; uv = np.stack([u, v], 1) # a frente do triângulo acompanha a luz
        if q: saida.append((1, p, n_, t, uv)); continue
        gravado = np.r_[face, face[alvo]][t].all(1)
        for tipo, tt in ((0, t[gravado]), (2, t[~gravado])): # parede de fora: com relevo; de dentro e borda: lisa
            if len(tt): us, inv = np.unique(tt, return_inverse=True); saida.append((tipo, p[us], n_[us], inv.reshape(-1, 3), uv[us]))
    partes2.append((nome, saida))
# --- alças: fita grossa que sai do pescoço, sobe, abre e pousa no ombro; ponta enrolada
for lado in (1, -1):
    c, _ = liso([(.078, .455), (.11, .475), (.17, .485), (.225, .455), (.25, .39), (.245, .31), (.225, .25), (.215, .19)], 70, 3); t = np.gradient(c, axis=0); t /= np.hypot(*t.T)[:, None]; m = 16; an = np.arange(m) * 2 * np.pi / m
    f = np.linspace(0, 1, 70); g1 = .0105 + .006 * (np.exp(-((f - 0) / .06) ** 2) + np.exp(-((f - 1) / .07) ** 2)); g2 = g1 * 1.75; p, n_ = [], []
    for i in range(70):
        no = np.array([t[i, 1], -t[i, 0]])
        for a in an: ra = 1 - .16 * np.cos(3 * a) ** 8; e = no * np.cos(a) * g1[i] * ra; p.append([(c[i, 0] + e[0]) * lado, c[i, 1] + e[1], np.sin(a) * g2[i] * ra * lado]); w = no * np.cos(a) / g1[i]; w = np.array([w[0] * lado, w[1], np.sin(a) / g2[i] * lado]); n_.append(w / np.linalg.norm(w))
    t3 = [(i * m + k, i * m + (k + 1) % m, (i + 1) * m + k) for i in range(69) for k in range(m)] + [(i * m + (k + 1) % m, (i + 1) * m + (k + 1) % m, (i + 1) * m + k) for i in range(69) for k in range(m)]
    p, n_ = np.array(p), np.array(n_); t3 = np.array(t3); vira = (np.cross(p[t3[:, 1]] - p[t3[:, 0]], p[t3[:, 2]] - p[t3[:, 0]]) * n_[t3].sum(1)).sum(1) < 0; t3[vira] = t3[vira][:, ::-1]; partes2.append(("alca", [(2, p, n_, t3, None)]))
partes = partes2; meio = np.zeros(3)
# --- relevo gravado: altura pintada -> direção da luz (normal) e pátina (sulco escuro)
W, H = 2048, 1024; u, v = np.meshgrid(np.arange(W) / W, 1 - (np.arange(H) + .5) / H); rv = np.interp(v[:, 0], np.linspace(0, 1, len(B)), B[:, 0]); yv = np.interp(v[:, 0], np.linspace(0, 1, len(B)), B[:, 1]); alt = np.zeros((H, W)); sobe = np.arange(H)[::-1] / H
def faixa(y0, y1): return np.where((yv >= y0) & (yv <= y1) & (sobe > .1))[0]
def filete(yy, gros=.004, h=.004): alt[:] += (h * np.exp(-((yv - yy) / gros) ** 2) * (sobe > .1))[:, None]
def contas(yy, n, raio, h): d = np.sqrt((((u * n) % 1 - .5) * 2 * np.pi * np.maximum(rv, .02)[:, None] / n) ** 2 + ((yv - yy)[:, None]) ** 2) / raio; alt[:] += h * np.sqrt(np.clip(1 - d ** 2, 0, 1)) * (sobe > .1)[:, None]
k = faixa(-.37, -.075); f = (yv[k] + .37) / .295; x = abs(((u[k] * 28) % 1) - .5) * 2; ponta = np.clip((1 - f) / .16, 0, 1)[:, None]; larg = np.sqrt(np.clip(1 - (1 - ponta) ** 2, 0, 1)); alt[k] += .011 * np.sqrt(np.clip(1 - (x / np.maximum(.93 * larg, 1e-3)) ** 2, 0, 1)) * np.clip(f / .06, 0, 1)[:, None] # gomos do bojo
k = faixa(-.045, .055); g = np.array([[1,1,1,1,1,1,1,0],[1,0,0,0,0,0,1,0],[1,0,1,1,1,0,1,0],[1,0,1,0,1,0,1,0],[1,0,1,0,0,0,1,0],[1,0,1,1,1,1,1,1],[0,0,0,0,0,0,0,0]][:6]); lin = np.clip(((.055 - yv[k]) / .1 * 6).astype(int), 0, 5); col = ((u[k] * 20 % 1) * 8).astype(int); alt[k] += .006 * g[lin[:, None], col] # grega
for yy in (-.062, .072): filete(yy, .005, .006)
contas(.092, 90, .008, .007); filete(.112, .004, .005)
k = faixa(.13, .262); f = (yv[k] - .13) / .132; x = abs(((u[k] * 22) % 1) - .5) * 2; larg = np.sqrt(np.clip(1 - np.clip((f - .35) / .65, 0, 1) ** 2, 0, 1)) * np.clip(f / .12, 0, 1) ** .5; alt[k] += .008 * np.sqrt(np.clip(1 - (x / np.maximum(.9 * larg[:, None], 1e-3)) ** 2, 0, 1)) * (1 - .6 * np.exp(-(x / .1) ** 2)) # folhas do ombro
filete(.29, .006, .007); contas(.308, 40, .007, .007); filete(.326, .005, .006)
k = faixa(.345, .47); f = (yv[k] - .345) / .125; alt[k] -= .004 * (np.cos(u[k] * 2 * np.pi * 24) * .5 + .5) * np.clip(np.minimum(f, 1 - f) / .12, 0, 1)[:, None] ** .5 # caneluras do pescoço
filete(.485, .005, .006); contas(.571, 64, .0075, .007)
filete(-.412, .004, .004); contas(-.5, 40, .008, .006)
borra = lambda a, s: cv2.GaussianBlur(np.hstack([a[:, -64:], a, a[:, :64]]), (0, 0), s)[:, 64:-64]; al = borra(alt, 1.6)
du = (np.roll(al, -1, 1) - np.roll(al, 1, 1)) * W / 2 / (2 * np.pi * np.maximum(rv, .03)[:, None]); dv = -np.gradient(al, axis=0) * H / comp; nn = np.stack([-du, -dv, np.ones_like(du)], 2); nn /= np.linalg.norm(nn, axis=2)[:, :, None]
Image.fromarray(((nn * .5 + .5) * 255).round().astype("u1")).save("public/galerias/salas/vaso-relevo.webp", quality=90, method=6)
fundo = al - borra(al, 14); Image.fromarray((np.clip(.8 + fundo * 95, .16, 1) * 255).astype("u1")).resize((1024, 512), Image.LANCZOS).save("public/galerias/salas/vaso-patina.webp", quality=85, method=6)
bin_, acc, vs, nos, malhas = b"", [], [], [], []
def poe(a, tipo):
    global bin_; r = a.tobytes(); r += b"\0" * (-len(r) % 4); vs.append({"buffer": 0, "byteOffset": len(bin_), "byteLength": len(r)}); bin_ += r
    acc.append({"bufferView": len(vs) - 1, "componentType": {"f": 5126, "u": 5123}[a.dtype.kind], "count": len(a), "type": tipo} | ({"min": a.min(0).tolist(), "max": a.max(0).tolist()} if tipo == "VEC3" else {})); return len(acc) - 1
for nome, ms in partes:
    c = np.vstack([p for _, p, _, _, _ in ms]); c = (c.min(0) + c.max(0)) / 2; filhos = []
    for q, p, nn, ix, uv in ms:
        malhas.append({"primitives": [{"attributes": {"POSITION": poe((p - c).astype("<f4"), "VEC3"), "NORMAL": poe(nn.astype("<f4"), "VEC3")} | ({} if q else {"TEXCOORD_0": poe(uv.astype("<f4"), "VEC2")}), "indices": poe(ix.reshape(-1, 1).astype("<u2"), "SCALAR")}]}); nos.append({"name": ["face", "quebra", "liso"][q], "mesh": len(malhas) - 1}); filhos.append(len(nos) - 1)
    nos.append({"name": "caco", "children": filhos, "translation": (c - meio).tolist()})
g = {"asset": j["asset"], "scene": 0, "scenes": [{"nodes": [i for i, x in enumerate(nos) if x["name"] == "caco"]}], "nodes": nos, "meshes": malhas, "accessors": acc, "bufferViews": vs, "buffers": [{"byteLength": len(bin_)}]}
t = json.dumps(g, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4)
open("public/galerias/salas/vaso.glb", "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(bin_)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(bin_), 0x004E4942) + bin_)

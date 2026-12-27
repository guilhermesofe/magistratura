# Dama da Justiça (escultura do usuário, 4 milhões de triângulos) → peças leves para a esfera "Jurisprudência": corpo, ouro (balança e espada) e os dois pratos com as correntes, soltos para balançar.
# Uso: python3 scripts/dama-da-justica.py "Lady Justice.glb" pasta-temporaria && node scripts/dama-da-justica.mjs pasta-temporaria
import json, struct, sys
import numpy as np
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components
d = open(sys.argv[1], "rb").read(); n = struct.unpack("<I", d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]
def ac(i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; k = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}[a["type"]]
    return np.frombuffer(b, {5126: "f4", 5125: "u4", 5123: "u2"}[a["componentType"]], a["count"] * k, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, k)
ps = j["meshes"][0]["primitives"]; P = ac(ps[0]["attributes"]["POSITION"]).astype("f8")
I = np.concatenate([ac(p["indices"]).reshape(-1, 3) for p in ps]).astype("i8"); pr = np.concatenate([np.full(j["accessors"][p["indices"]]["count"] // 3, i) for i, p in enumerate(ps)])
nv = len(P); L = coo_matrix((np.ones(len(I) * 6, "f4"), (np.r_[I[:, 0], I[:, 1], I[:, 2], I[:, 1], I[:, 2], I[:, 0]], np.r_[I[:, 1], I[:, 2], I[:, 0], I[:, 0], I[:, 1], I[:, 2]])), (nv, nv)).tocsr()
nc, lab = connected_components(L, False); f = lab[I[:, 0]]
# normais do original (o detalhe fica nelas) e sulcos (escurecem um pouco: prata trabalhada)
fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); N = np.stack([sum(np.bincount(I[:, k], fn[:, c], nv) for k in range(3)) for c in range(3)], 1); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
A = diags(1 / np.maximum(1, np.asarray(L.sum(1)).ravel())) @ L; s = P.copy()
for _ in range(14): s = A @ s
sulco = ((s - P) * N).sum(1)
for _ in range(3): sulco = A @ sulco
sulco = np.clip(sulco / 0.45, -1, 1)
meio = np.stack([np.bincount(f, P[I[:, 0], c], nc) for c in range(3)], 1) / np.maximum(1, np.bincount(f, minlength=nc))[:, None]; maior = np.bincount(f).argmax(); solta = (f != maior)
prato = np.where(meio[f][:, 0] + meio[f][:, 2] < 62, 1, 2) * solta  # 1: o prato de trás; 2: o da frente
grupo = np.where(solta, prato + 1, np.where(np.isin(pr, [11, 12, 13, 14, 15, 16, 17]), 1, 0))
base = P[np.unique(I[np.isin(pr, [3, 4, 5])])]; chao = base[base[:, 1] < base[:, 1].min() + 1]; print("chão", chao.min(0), chao.max(0), len(chao))
best = min(((lambda q: (np.ptp(q[:, 0]) * np.ptp(q[:, 1]), a))(base[:, [0, 2]] @ np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])) for a in np.radians(np.arange(0, 90, 1)))); print("base girada", np.degrees(best[1]))
for g in (2, 3):
    m = np.unique(I[grupo == g]); q = P[m]; t = q[q[:, 1] > q[:, 1].max() - 2]; print("prato", g, len(m), q.min(0), q.max(0), "pendurado em", t.mean(0))
P.astype("<f4").tofile(sys.argv[2] + "/p.bin"); N.astype("<f4").tofile(sys.argv[2] + "/n.bin"); sulco.astype("<f4").tofile(sys.argv[2] + "/s.bin")
for g in range(4): I[grupo == g].astype("<u4").tofile(f"{sys.argv[2]}/i{g}.bin"); print(g, (grupo == g).sum())

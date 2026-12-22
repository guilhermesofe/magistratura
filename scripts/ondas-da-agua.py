"""Ondas reais do modelo "animated water surface" (Krivolap Denis, CC-BY 4.0; 36 MB) numa imagem leve que repete sem emenda:
vermelho e verde = inclinação, azul = altura.   python3 scripts/ondas-da-agua.py pasta-do-modelo (scene.gltf + scene.bin)"""
import json, sys
import numpy as np
from PIL import Image
D = sys.argv[1]; g = json.load(open(D + "/scene.gltf")); b = open(D + "/scene.bin", "rb").read()
def ac(i):
    a = g["accessors"][i]; v = g["bufferViews"][a["bufferView"]]
    return np.ndarray((a["count"], 3), np.float32, b, v.get("byteOffset", 0) + a.get("byteOffset", 0), (v.get("byteStride", 12), 4)).copy()
P = np.concatenate([ac(p["attributes"]["POSITION"]) + ac(p["targets"][3]["POSITION"]) for m in g["meshes"] for p in m["primitives"]])
G = 256; X = (P[:, 0] + 14) / 28 * G; Y = (P[:, 1] + 14) / 28 * G; m = (X >= 0) & (X < G) & (Y >= 0) & (Y < G)
s = np.zeros((G, G)); n = np.zeros((G, G)); np.add.at(s, (Y[m].astype(int), X[m].astype(int)), P[m, 2]); np.add.at(n, (Y[m].astype(int), X[m].astype(int)), 1)
for _ in range(20):  # preenche os vãos com os vizinhos
    if n.all(): break
    S = sum(np.roll(s, d, e) for d in (1, -1) for e in (0, 1)); K = sum(np.roll(n, d, e) for d in (1, -1) for e in (0, 1)); v = n == 0; s[v] = S[v]; n[v] = K[v]
h = s / n; h -= h.mean()
def emendar(h, e):  # funde a borda com o lado oposto (mantendo a força das ondas)
    N = len(h) - e; w = np.linspace(0, 1, e, endpoint=False)[:, None]; r = h[:N].copy(); r[:e] = (h[:e] * w + h[N:] * (1 - w)) / np.sqrt(w ** 2 + (1 - w) ** 2); return r
h = emendar(emendar(h, 56).T, 56).T; h = (h - h.mean()) / h.std(); T = 512
h = np.asarray(Image.fromarray(np.tile(h, (3, 3)).astype("float32")).resize((T * 3, T * 3), Image.BICUBIC))[T:2 * T, T:2 * T]
dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)); dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)); k = 3 * max(dx.std(), dy.std())
print("vãos", int((n == 0).sum()), "inclinação", k); f = lambda a: np.clip(127.5 + 127.5 * a, 0, 255)
Image.fromarray(np.stack([f(dx / k), f(dy / k), f(h / 3)], -1).astype("uint8")).save("public/galerias/salas/civica/ondas.jpg", quality=90, subsampling=0)

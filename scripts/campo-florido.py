"""Flores do campo (grass_1.glb, Georgeous): três touceiras, cada uma com o seu pedaço da foto. python3 -I scripts/campo-florido.py PASTA; depois node scripts/bichos.mjs PASTA/NOME 600"""
import json, struct, io, os, sys, numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"; d = open(R + "ferramentas/galeria/plantas/grass_1.glb", "rb").read(); n = struct.unpack("<I", d[12:16])[0]; g = json.loads(d[20:20 + n]); b = 28 + n
def le(i):
    a = g["accessors"][i]; v = g["bufferViews"][a["bufferView"]]; T = {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]]; c = {"VEC3": 3, "VEC2": 2, "SCALAR": 1}[a["type"]]; o = b + v.get("byteOffset", 0) + a.get("byteOffset", 0); s = v.get("byteStride") or c * int(T[-1])
    return np.array([np.frombuffer(d, T, c, o + k * s) for k in range(a["count"])])
p = g["meshes"][1]["primitives"][0]; P, U, I = le(p["attributes"]["POSITION"]), le(p["attributes"]["TEXCOORD_0"]), le(p["indices"]).reshape(-1, 3); par = list(range(len(P)))
def f(a):
    while par[a] != a: a = par[a]
    return a
for t in I: par[f(t[0])] = f(t[1]); par[f(t[1])] = f(t[2])
dono = np.array([f(k) for k in range(len(P))]); m = g["materials"][p["material"]]; i = g["images"][g["textures"][m["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; v = g["bufferViews"][i["bufferView"]]; foto = Image.open(io.BytesIO(d[b + v.get("byteOffset", 0):][:v["byteLength"]])).convert("RGBA")
for nome, linha, quantas in (("campo-amarelo", 0, 16), ("campo-azul", 1, 4), ("campo-laranja", 2, 4)):
    il = [k for k in np.unique(dono) if (lambda u: u[0] > 0.5 and int(u[1] * 4) == linha)(U[dono == k].mean(0))]; C = np.array([P[dono == k].mean(0)[:2] for k in il])
    c = C[np.argmin([np.sort(np.hypot(*(C - q).T))[:quantas].sum() for q in C])]; fica = [il[k] for k in np.argsort(np.hypot(*(C - c).T))[:quantas]]; vs = np.flatnonzero(np.isin(dono, fica)); novo = -np.ones(len(P), int); novo[vs] = range(len(vs)); T = novo[I[np.isin(dono[I[:, 0]], fica)]]
    Q = P[vs][:, [0, 2, 1]] * [1, 1, -1]; h = np.ptp(Q[:, 1]); Q = (Q - [(Q[:, 0].min() + Q[:, 0].max()) / 2, Q[:, 1].min(), (Q[:, 2].min() + Q[:, 2].max()) / 2]) / h; u = np.clip((U[vs] - [0.5, linha / 4]) * [2, 4], 0.002, 0.998)
    c0 = np.asarray(foto.crop((1024, linha * 512, 2048, linha * 512 + 512))).copy(); from scipy.ndimage import distance_transform_edt; ix = distance_transform_edt(c0[..., 3] < 128, return_distances=False, return_indices=True); c0[..., :3] = c0[ix[0], ix[1], :3]
    Image.fromarray(c0).save(f"{sys.argv[1]}/{nome}.webp", quality=90, exact=True); Q.astype("f4").tofile(f"{sys.argv[1]}/{nome}.pos"); u.astype("f4").tofile(f"{sys.argv[1]}/{nome}.uv"); T.astype("u4").tofile(f"{sys.argv[1]}/{nome}.tri"); json.dump({"n": len(vs), "trechos": {"pousa": [0, 1]}}, open(f"{sys.argv[1]}/{nome}.json", "w")); print(nome, len(vs), len(T), np.ptp(Q, 0).round(2))

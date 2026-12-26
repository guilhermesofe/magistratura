# Símbolo "sentido formal": os 5 cacos do vaso do usuário, no lugar em que se encaixam. Sem fotos nem animação (o ouro e o movimento são do app).
# Uso: python3 scripts/vaso.py partes_de_um_vaso.glb
import json, struct, sys
import numpy as np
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
bin_, acc, vs, nos, malhas = b"", [], [], [], []
def poe(a, tipo):
    global bin_; r = a.tobytes(); r += b"\0" * (-len(r) % 4); vs.append({"buffer": 0, "byteOffset": len(bin_), "byteLength": len(r)}); bin_ += r
    acc.append({"bufferView": len(vs) - 1, "componentType": {"f": 5126, "u": 5123}[a.dtype.kind], "count": len(a), "type": tipo} | ({"min": a.min(0).tolist(), "max": a.max(0).tolist()} if tipo == "VEC3" else {})); return len(acc) - 1
for nome, ms in partes:
    c = np.vstack([p for _, p, _, _ in ms]); c = (c.min(0) + c.max(0)) / 2; filhos = []
    for q, p, nn, ix in ms:
        malhas.append({"primitives": [{"attributes": {"POSITION": poe((p - c).astype("<f4"), "VEC3"), "NORMAL": poe(nn.astype("<f4"), "VEC3")}, "indices": poe(ix.astype("<u2"), "SCALAR")}]}); nos.append({"name": ["face", "quebra"][q], "mesh": len(malhas) - 1}); filhos.append(len(nos) - 1)
    nos.append({"name": "caco", "children": filhos, "translation": (c - meio).tolist()})
g = {"asset": j["asset"], "scene": 0, "scenes": [{"nodes": [i for i, x in enumerate(nos) if x["name"] == "caco"]}], "nodes": nos, "meshes": malhas, "accessors": acc, "bufferViews": vs, "buffers": [{"byteLength": len(bin_)}]}
t = json.dumps(g, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4)
open("public/galerias/salas/vaso.glb", "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(bin_)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(bin_), 0x004E4942) + bin_)

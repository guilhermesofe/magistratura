"""Ampulheta das esferas (usuário, 26/12): tira do modelo original as imagens (5 MB); a madeira vira ouro, o vidro e a areia ficam translúcidos no app (src/esferas.ts).
Fica a forma e a animação da areia. uso: python3 scripts/ampulheta.py public/modelos/esferas/ampulheta-original.glb public/galerias/salas/ampulheta.glb"""
import json, struct, sys
b = open(sys.argv[1], "rb").read(); n = struct.unpack("<I", b[12:16])[0]; g = json.loads(b[20:20 + n]); bin_ = b[28 + n:]
for m in g["materials"]: nome = m["name"]; m.clear(); m["name"] = nome
fora = {i["bufferView"] for i in g.pop("images", [])}; g.pop("textures", None); g.pop("samplers", None); g.pop("extensionsUsed", None); g.pop("extensionsRequired", None)
novo, vista, mapa = bytearray(), [], {}
for i, v in enumerate(g["bufferViews"]):
    if i in fora: continue
    while len(novo) % 4: novo.append(0)
    o = v.get("byteOffset", 0); mapa[i] = len(vista); vista.append({**v, "byteOffset": len(novo)}); novo += bin_[o:o + v["byteLength"]]
def troca(x):
    if isinstance(x, dict):
        if "bufferView" in x: x["bufferView"] = mapa[x["bufferView"]]
        for y in x.values(): troca(y)
    elif isinstance(x, list):
        for y in x: troca(y)
troca(g["accessors"]); g["bufferViews"] = vista
while len(novo) % 4: novo.append(0)
g["buffers"] = [{"byteLength": len(novo)}]; js = json.dumps(g, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4)
open(sys.argv[2], "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(novo)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(novo), 0x4E4942) + bytes(novo))
print(len(b), "->", 28 + len(js) + len(novo))

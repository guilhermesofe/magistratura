"""Gera um .glb com um quadro emoldurado a partir de uma imagem (obra de galeria).

Uso: python3 scripts/quadro-glb.py imagem.jpg saida.glb NUMERO [largura_m] [--sem-moldura]
--sem-moldura: tela esticada num bloco grosso, solto da parede; a pintura dobra pelas laterais (espelhada na quina).
  Nós: sculpture.<N>.tela (frente), sculpture.<N>.beirada (as quatro laterais) e sculpture.<N>.chassi (o apoio recuado, atrás).
Nós gerados: sculpture.<N>.tela (a pintura, de frente para +z), sculpture.<N>.moldura (madeira escura)
e sculpture.<N>.filete (filete dourado por dentro). A galeria acha a obra pelo nome "sculpture.<N>".
"""
import json, struct, sys
import numpy as np
from PIL import Image

SOLTA = "--sem-moldura" in sys.argv
if SOLTA: sys.argv.remove("--sem-moldura")
img_path, out, num = sys.argv[1], sys.argv[2], sys.argv[3]
W = float(sys.argv[4]) if len(sys.argv) > 4 else 3.0
iw, ih = Image.open(img_path).size
H = W * ih / iw
MOL, FIL, PROF = 0.17, 0.035, 0.09  # largura da moldura, do filete dourado e profundidade (m)


def caixa(x0, x1, y0, y1, z0, z1):
    """Caixa com normais por face: 24 vértices, 36 índices."""
    P, N, I = [], [], []
    faces = [((1, 0, 0), [(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)]),
             ((-1, 0, 0), [(x0, y0, z1), (x0, y1, z1), (x0, y1, z0), (x0, y0, z0)]),
             ((0, 1, 0), [(x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0)]),
             ((0, -1, 0), [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)]),
             ((0, 0, 1), [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]),
             ((0, 0, -1), [(x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0)])]
    for n, vs in faces:
        b = len(P); P += vs; N += [n] * 4; I += [b, b + 1, b + 2, b, b + 2, b + 3]
    return P, N, I


def juntar(partes):
    P, N, I = [], [], []
    for p, n, i in partes:
        b = len(P); P += p; N += n; I += [b + k for k in i]
    return P, N, I


w2, h2 = W / 2, H / 2
moldura = juntar([caixa(-w2 - FIL - MOL, w2 + FIL + MOL, h2 + FIL, h2 + FIL + MOL, -0.04, PROF - 0.04),
                  caixa(-w2 - FIL - MOL, w2 + FIL + MOL, -h2 - FIL - MOL, -h2 - FIL, -0.04, PROF - 0.04),
                  caixa(-w2 - FIL - MOL, -w2 - FIL, -h2 - FIL, h2 + FIL, -0.04, PROF - 0.04),
                  caixa(w2 + FIL, w2 + FIL + MOL, -h2 - FIL, h2 + FIL, -0.04, PROF - 0.04)])
filete = juntar([caixa(-w2 - FIL, w2 + FIL, h2, h2 + FIL, -0.02, 0.025),
                 caixa(-w2 - FIL, w2 + FIL, -h2 - FIL, -h2, -0.02, 0.025),
                 caixa(-w2 - FIL, -w2, -h2, h2, -0.02, 0.025),
                 caixa(w2, w2 + FIL, -h2, h2, -0.02, 0.025)])
tela = ([(-w2, -h2, 0.0), (w2, -h2, 0.0), (w2, h2, 0.0), (-w2, h2, 0.0)], [(0, 0, 1)] * 4, [0, 1, 2, 0, 2, 3])
uv_tela = [(0, 1), (1, 1), (1, 0), (0, 0)]

G, APOIO = 0.09, 0.05  # sem moldura: grossura do bloco e distância da parede (m)
u, v = G / W, G / H  # a faixa da pintura que dobra na lateral
P, N, I, UV = [], [], [], []
for n, vs, uvs in [((1, 0, 0), [(w2, -h2, 0), (w2, -h2, -G), (w2, h2, -G), (w2, h2, 0)], [(1, 1), (1 - u, 1), (1 - u, 0), (1, 0)]),
                   ((-1, 0, 0), [(-w2, -h2, -G), (-w2, -h2, 0), (-w2, h2, 0), (-w2, h2, -G)], [(u, 1), (0, 1), (0, 0), (u, 0)]),
                   ((0, 1, 0), [(-w2, h2, 0), (w2, h2, 0), (w2, h2, -G), (-w2, h2, -G)], [(0, 0), (1, 0), (1, v), (0, v)]),
                   ((0, -1, 0), [(-w2, -h2, -G), (w2, -h2, -G), (w2, -h2, 0), (-w2, -h2, 0)], [(0, 1 - v), (1, 1 - v), (1, 1), (0, 1)])]:
    b = len(P); P += vs; N += [n] * 4; UV += uvs; I += [b, b + 1, b + 2, b, b + 2, b + 3]
beirada = (P, N, I)
chassi = caixa(-w2 + 0.07, w2 - 0.07, -h2 + 0.07, h2 - 0.07, -G - APOIO, -G + 0.001)
PECAS = [("tela", tela, uv_tela, 0), ("beirada", beirada, UV, 3), ("chassi", chassi, None, 1)] if SOLTA else [("tela", tela, uv_tela, 0), ("moldura", moldura, None, 1), ("filete", filete, None, 2)]

buf = bytearray(); views = []; accs = []


def add_view(data, target=None):
    while len(buf) % 4: buf.append(0)
    views.append({"buffer": 0, "byteOffset": len(buf), "byteLength": len(data), **({"target": target} if target else {})})
    buf.extend(data); return len(views) - 1


def add_acc(arr, tipo, comp, target, minmax=False):
    a = np.asarray(arr, dtype=np.float32 if comp == 5126 else np.uint32)
    v = add_view(a.tobytes(), target)
    acc = {"bufferView": v, "componentType": comp, "count": len(a), "type": tipo}
    if minmax: acc["min"] = a.min(0).tolist(); acc["max"] = a.max(0).tolist()
    accs.append(acc); return len(accs) - 1


meshes, nodes = [], []
for nome, (P, N, I), uv, mat in PECAS:
    attrs = {"POSITION": add_acc(P, "VEC3", 5126, 34962, True), "NORMAL": add_acc(N, "VEC3", 5126, 34962)}
    if uv: attrs["TEXCOORD_0"] = add_acc(uv, "VEC2", 5126, 34962)
    ind = add_acc(I, "SCALAR", 5125, 34963)
    meshes.append({"name": nome, "primitives": [{"attributes": attrs, "indices": ind, "material": mat}]})
    nodes.append({"name": f"sculpture.{num}.{nome}", "mesh": len(meshes) - 1, "translation": [0, H / 2 + 0.3, 0]})

img_view = add_view(open(img_path, "rb").read())
gltf = {
    "asset": {"version": "2.0", "generator": "prumo quadro-glb"},
    "scene": 0, "scenes": [{"nodes": list(range(len(nodes)))}], "nodes": nodes, "meshes": meshes,
    "materials": [
        {"name": "tela", "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": 0, "roughnessFactor": 0.8}},
        {"name": "moldura", "pbrMetallicRoughness": {"baseColorFactor": [0.07, 0.05, 0.04, 1], "metallicFactor": 0.1, "roughnessFactor": 0.45}},
        {"name": "filete", "pbrMetallicRoughness": {"baseColorFactor": [0.78, 0.6, 0.3, 1], "metallicFactor": 0.9, "roughnessFactor": 0.3}},
        *([{"name": "beirada", "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "baseColorFactor": [0.55, 0.55, 0.55, 1], "metallicFactor": 0, "roughnessFactor": 0.85}}] if SOLTA else []),
    ],
    "textures": [{"source": 0, "sampler": 0}],
    "samplers": [{"magFilter": 9729, "minFilter": 9987}],
    "images": [{"bufferView": img_view, "mimeType": "image/jpeg"}],
    "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": len(buf)}],
}
js = json.dumps(gltf, separators=(",", ":")).encode()
js += b" " * (-len(js) % 4)
while len(buf) % 4: buf.append(0)
total = 12 + 8 + len(js) + 8 + len(buf)
with open(out, "wb") as f:
    f.write(struct.pack("<III", 0x46546C67, 2, total))
    f.write(struct.pack("<II", len(js), 0x4E4F534A)); f.write(js)
    f.write(struct.pack("<II", len(buf), 0x004E4942)); f.write(buf)
print(out, f"{W:.2f} x {H:.2f} m", total, "bytes")

"""A ANIMAÇÃO do modelo "Animated Water Animation" (M Salman alvi, CC-BY 4.0), enviado pelo usuário: os quadros viram uma imagem só,
em ladrilhos (12 por linha). Vermelho e verde = inclinação, azul = altura.   python3 scripts/animacao-da-agua.py modelo.glb [saída]
Mar da sala 20 (mar-vivo.png): o mesmo, com "Water Export" (Adelaide Essex, CC-BY 4.0)."""
import json, struct, sys
import numpy as np
from PIL import Image
b = open(sys.argv[1], "rb").read(); l = struct.unpack("<I", b[12:16])[0]; g = json.loads(b[20:20 + l]); o = 28 + l
T = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; K = {"SCALAR": 1, "VEC3": 3}
def ac(i):
    a = g["accessors"][i]; n = K[a["type"]]; t = np.dtype(T[a["componentType"]]); r = np.zeros((a["count"], n), t)
    if "bufferView" in a: v = g["bufferViews"][a["bufferView"]]; r = np.ndarray((a["count"], n), t, b, o + v.get("byteOffset", 0) + a.get("byteOffset", 0), (v.get("byteStride", n * t.itemsize), t.itemsize)).copy()
    if "sparse" in a:
        s = a["sparse"]; vi = g["bufferViews"][s["indices"]["bufferView"]]; vv = g["bufferViews"][s["values"]["bufferView"]]; ti = np.dtype(T[s["indices"]["componentType"]])
        r[np.frombuffer(b, ti, s["count"], o + vi.get("byteOffset", 0) + s["indices"].get("byteOffset", 0))] = np.frombuffer(b, t, s["count"] * n, o + vv.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, n)
    return r
p = g["meshes"][0]["primitives"][0]; P = ac(p["attributes"]["POSITION"]); D = [ac(t["POSITION"]) for t in p["targets"]]
an = g["animations"][0]; w = ac(an["samplers"][next(c["sampler"] for c in an["channels"] if c["target"]["path"] == "weights")]["output"]).reshape(-1, len(D)); F = np.stack([P + sum(k * d for k, d in zip(q, D) if k) for q in w])
if len(F) < 118:  # animação curta: completa com quadros intermediários
    F = F[np.ptp(F.reshape(len(F), -1), 1) > 0]; x = np.linspace(0, len(F) - 1, 120); i = np.minimum(x.astype(int), len(F) - 2); F = F[i] + (F[i + 1] - F[i]) * (x - i)[:, None, None]
eixo = int(np.argmin(np.ptp(P, 0))); ex = [i for i in range(3) if i != eixo]
print("quadros", len(F), "eixo", eixo, "tamanho", np.ptp(P, 0), "altura min/max", F[..., eixo].min(), F[..., eixo].max(), "desvio", F[..., eixo].std())
N = 32; U = (F[..., ex] - F[..., ex].min((0, 1))) / np.ptp(F[..., ex], (0, 1)); H = np.zeros((len(F), N, N)); gx = (np.arange(N) + .5) / N
for k in range(len(F)):  # média ponderada pelos vértices vizinhos
    for j in range(N):
        e = np.exp(-((U[k][:, None, 0] - gx[None]) ** 2 + (U[k][:, 1] - gx[j])[:, None] ** 2) * (N * 1.05) ** 2); H[k, j] = (e * F[k][:, eixo][:, None]).sum(0) / e.sum(0)
H = H[1:-1]  # o primeiro e o último quadro do modelo são a água parada
Q = 96; e = len(H) - Q; w = ((np.arange(e) + .5) / e)[:, None, None]; H -= H.mean((1, 2), keepdims=True)  # o fim se funde com o começo: laço sem salto (4 s)
H = np.concatenate([(H[:e] * w + H[Q:] * (1 - w)) / np.sqrt(w ** 2 + (1 - w) ** 2), H[e:Q]]); H -= H.mean((1, 2), keepdims=True); H /= H.std(); d = [np.abs(H[k] - H[(k + 1) % len(H)]).mean() for k in range(len(H))]; print("salto entre quadros: médio", np.mean(d[:-1]), "| do último para o primeiro", d[-1], "| do 1º para o 2º", d[0])
Hp = np.pad(H, ((0, 0), (1, 1), (1, 1)), "symmetric"); dx = np.gradient(Hp, axis=2); dy = np.gradient(Hp, axis=1); k = 3.2 * max(dx.std(), dy.std()); C = 12; L = -(-len(H) // C); A = np.full((L * (N + 2), C * (N + 2), 3), 127.5)
for q in range(len(H)): y, x = q // C * (N + 2), q % C * (N + 2); A[y:y + N + 2, x:x + N + 2] = 127.5 + 127.5 * np.stack([dx[q] / k, dy[q] / k, Hp[q] / 3.2], -1)
Image.fromarray(np.clip(A, 0, 255).astype("uint8")).save(f"public/galerias/salas/civica/{sys.argv[2] if len(sys.argv) > 2 else 'agua-viva'}.png", optimize=True); print(C, L, A.shape)

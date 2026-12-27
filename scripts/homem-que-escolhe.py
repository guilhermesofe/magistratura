"""Esfera "discricionariedade" (usuário, 27/12): o mesmo homem de estátua de scripts/corpo.py, de pé e andando (8 tempos do passo, como formas da malha: sem esqueleto no app).
uso: python3 scripts/homem-que-escolhe.py <makehuman/makehuman/data> public/galerias/salas/homem-que-escolhe.glb"""
import json, struct, sys
from pathlib import Path
SAIDA2 = sys.argv[2]; antes = Path(__file__).with_name("corpo.py").read_text().split("senta = {}")[0]; exec(antes) # corpo, pesos e poses
from mathutils import Vector
from mathutils.kdtree import KDTree
g = np.radians
def passo(f):
    """f: fase do passo (0 a 1). None: parado."""
    m = {}
    for l, sx, d in (("L", 1, 0), ("R", -1, 0.5)):
        w = 2 * np.pi * ((f or 0) + d); coxa = 0.0 if f is None else g(3 + 23 * np.sin(w)); joelho = g(3) if f is None else g(5 + 50 * max(0, np.cos(w + 0.35)) ** 1.6)
        for o in ("upperleg01", "upperleg02"): m[f"{o}.{l}"] = (0.045 * sx, -np.cos(coxa), np.sin(coxa))
        for o in ("lowerleg01", "lowerleg02"): m[f"{o}.{l}"] = (0.015 * sx, -np.cos(coxa - joelho), np.sin(coxa - joelho))
        q = 0 if f is None else -0.75 * (joelho - g(5)) + 0.35 * max(0, np.sin(w)) * g(35); b = ossos[f"foot.{l}"]; r = J[b["tail"]] - J[b["head"]]; c, s = np.cos(q), np.sin(q)
        m[f"foot.{l}"] = (r[0], r[1] * c + r[2] * s, r[2] * c - r[1] * s)
        br = g(4) if f is None else g(-22 * np.sin(w)); co = g(12) if f is None else g(24 + 10 * max(0, -np.sin(w)))
        for o in ("upperarm01", "upperarm02"): m[f"{o}.{l}"] = (0.17 * sx, -np.cos(br), np.sin(br))
        for o in ("lowerarm01", "lowerarm02"): m[f"{o}.{l}"] = (0.07 * sx, -np.cos(br + co), np.sin(br + co))
        mao = np.array((0.02 * sx, -np.cos(br + co + 0.1), np.sin(br + co + 0.1))); m[f"wrist.{l}"] = tuple(mao)
        for i in range(2, 6):
            for k in range(1, 4): a = 0.2 * k; m[f"finger{i}-{k}.{l}"] = tuple(mao * np.cos(a) + np.array((-sx, 0, 0)) * np.sin(a) + np.array((0, 0, (3.4 - i) * 0.05)))
    m |= {"neck01": (0, 0.96, 0.2), "head": (0, 0.985, 0.1)}; P = posa(m)[0]; P[:, 1] -= P[usados, 1].min(); return P
POSES = [passo(None)] + [passo(k / 8) for k in range(8)]
# malha lisa a partir da pose parada; cada ponto dela segue os pontos mais próximos do corpo
bpy.ops.wm.read_factory_settings(use_empty=True); mapa = {o: i for i, o in enumerate(usados)}; faces = [[mapa[i] for i in f] for f in F]
m = bpy.data.meshes.new("h"); m.from_pydata(POSES[0][usados].tolist(), [], faces); o = bpy.data.objects.new("h", m); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
for t, op in (("SUBSURF", {"levels": 1}), ("REMESH", {"mode": "VOXEL", "voxel_size": 0.006}), ("SMOOTH", {"factor": 0.5, "iterations": 2})):
    k = o.modifiers.new(t, t); [setattr(k, a, b) for a, b in op.items()]; bpy.ops.object.modifier_apply(modifier=k.name)
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.separate(type="LOOSE"); bpy.ops.object.mode_set(mode="OBJECT")
o = max(bpy.context.selected_objects, key=lambda q: len(q.data.vertices)); bpy.context.view_layer.objects.active = o
k = o.modifiers.new("d", "DECIMATE"); k.ratio = 13000 / sum(len(p.vertices) - 2 for p in o.data.polygons); bpy.ops.object.modifier_apply(modifier="d"); k = o.modifiers.new("t", "TRIANGULATE"); bpy.ops.object.modifier_apply(modifier="t")
X = np.array([v.co[:] for v in o.data.vertices]); T = np.array([p.vertices[:] for p in o.data.polygons]); print(len(X), len(T))
kd = KDTree(len(usados)); [kd.insert(Vector(POSES[0][i]), n) for n, i in enumerate(usados)]; kd.balance(); viz2 = [kd.find_n(Vector(x), 6) for x in X]
idx = np.array([[q[1] for q in l] for l in viz2]); dist = np.array([[q[2] for q in l] for l in viz2]); w = 1 / (dist + 1e-3) ** 2; w /= w.sum(1, keepdims=True); base = POSES[0][usados]
# arestas, para alisar o deslocamento e não enrugar nas dobras
A = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); A = np.concatenate([A, A[:, ::-1]]); gr = np.bincount(A[:, 0], minlength=len(X)).clip(1)
def normais(P): n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.stack([sum(np.bincount(T[:, a], n[:, c], len(P)) for a in range(3)) for c in range(3)], 1); return N / np.linalg.norm(N, axis=1, keepdims=True).clip(1e-9)
formas = []
for P in POSES[1:]:
    D = ((P[usados] - base)[idx] * w[:, :, None]).sum(1)
    for _ in range(3): D = 0.5 * D + 0.5 * np.stack([np.bincount(A[:, 0], D[A[:, 1], c], len(X)) for c in range(3)], 1) / gr[:, None]
    formas.append(X + D)
buf, vistas, ac = b"", [], []
def por(a, tipo, comp, alvo, norm=False, lim=False, passoB=None):
    global buf; buf += b"\0" * (-len(buf) % 4); v = {"buffer": 0, "byteOffset": len(buf), "byteLength": a.nbytes, "target": alvo}; v |= {"byteStride": passoB} if passoB else {}; vistas.append(v); buf += a.tobytes()
    q = {"bufferView": len(vistas) - 1, "componentType": comp, "count": len(a) if a.ndim > 1 else a.size, "type": tipo}; q |= {"normalized": True} if norm else {}; q |= {"min": a[:, :3].min(0).tolist(), "max": a[:, :3].max(0).tolist()} if lim else {}; ac.append(q); return len(ac) - 1
N0b = normais(X); e8 = lambda n: np.concatenate([np.round(n * 127).clip(-127, 127), np.zeros((len(n), 1))], 1).astype("i1"); e16 = lambda p: np.concatenate([np.round(p * 32767), np.zeros((len(p), 1))], 1).astype("<i2")
# posições em metros, divididas por 2 (cabem em 16 bits); o nó devolve o tamanho
pr = {"attributes": {"POSITION": por(e16(X / 2), "VEC3", 5122, 34962, True, True, 8), "NORMAL": por(e8(N0b), "VEC3", 5120, 34962, True, False, 4)}, "indices": por(T.astype("<u2").ravel(), "SCALAR", 5123, 34963), "targets": [{"POSITION": por(e16((Q - X) / 2), "VEC3", 5122, 34962, True, True, 8), "NORMAL": por(e8(normais(Q) - N0b), "VEC3", 5120, 34962, True, False, 4)} for Q in formas]}
J2 = json.dumps({"asset": {"version": "2.0"}, "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"], "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"name": "homem", "mesh": 0, "scale": [2, 2, 2]}], "meshes": [{"primitives": [pr]}], "accessors": ac, "bufferViews": vistas, "buffers": [{"byteLength": len(buf)}]}).encode(); J2 += b" " * (-len(J2) % 4); buf += b"\0" * (-len(buf) % 4)
Path(SAIDA2).write_bytes(struct.pack("<4sII", b"glTF", 2, 28 + len(J2) + len(buf)) + struct.pack("<I4s", len(J2), b"JSON") + J2 + struct.pack("<I4s", len(buf), b"BIN\0") + buf); print("altura", X[:, 1].max(), "bytes", 28 + len(J2) + len(buf))

# Projeta uma foto em alta sobre o escaneamento 3D (como um projetor): acha de onde a câmera fotografou (PnP), e as faces
# de uma região recebem a foto como textura nova, com cor igualada ao entorno. A forma 3D fica como está.
import bpy, bmesh, sys, os, math, numpy as np, cv2
from mathutils import Vector
from mathutils.bvhtree import BVHTree
A_ = sys.argv[sys.argv.index("--") + 1:]
FOTO, ORTO, VY0, VZ1, XC = A_[0], A_[1], float(A_[2]), float(A_[3]), float(A_[4])
REG = [tuple(map(float, r.split(","))) for r in A_[5].split(";")]      # regiões y0,y1,z0,z1
NOME, SAIDA = A_[6], A_[7]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath="vis/novo-d.glb")
t = bpy.data.objects["portal_teto_apollon"]
for o in list(bpy.data.objects):
    if o is not t: bpy.data.objects.remove(o, do_unlink=True)
me = t.data; mw = t.matrix_world.copy()
bm = bmesh.new(); bm.from_mesh(me); bm.transform(mw); bvh = BVHTree.FromBMesh(bm)
s = 1 if XC < -3.7 else -1
# 1) pontos em comum: vista frontal × foto
o = cv2.imread(ORTO, cv2.IMREAD_UNCHANGED); esc, al = o[..., :3], o[..., 3]
foto = cv2.imdecode(np.fromfile(FOTO, np.uint8), 1); Hf, Wf = foto.shape[:2]
k = 2000 / max(Hf, Wf); fs = cv2.resize(foto, None, fx=k, fy=k)
sift = cv2.SIFT_create(30000)
k1, d1 = sift.detectAndCompute(cv2.cvtColor(esc, cv2.COLOR_BGR2GRAY), (al > 200).astype(np.uint8) * 255)
k2, d2 = sift.detectAndCompute(cv2.cvtColor(fs, cv2.COLOR_BGR2GRAY), None)
m = [a for a, b in cv2.BFMatcher().knnMatch(d2, d1, k=2) if a.distance < 0.8 * b.distance]
P3, P2 = [], []
for x in m:
    u, v = k1[x.trainIdx].pt; y = VY0 + u / 1000; z = VZ1 - v / 1000
    hit = bvh.ray_cast(Vector((XC + s * 1.5, y, z)), Vector((-s, 0, 0)))
    if hit[0] is None: continue
    P3.append(tuple(hit[0])); P2.append((k2[x.queryIdx].pt[0] / k, k2[x.queryIdx].pt[1] / k))
P3 = np.float32(P3); P2 = np.float32(P2); print("correspondências 3D", len(P3))
# 2) câmera da foto: testa distâncias focais e fica com a de menor erro
melhor = None
for f in np.linspace(0.5, 3.0, 26) * max(Wf, Hf):
    K = np.float32([[f, 0, Wf / 2], [0, f, Hf / 2], [0, 0, 1]])
    ok, rv, tv, inl = cv2.solvePnPRansac(P3, P2, K, None, reprojectionError=6, iterationsCount=3000)
    if not ok or inl is None or len(inl) < 12: continue
    rv, tv = cv2.solvePnPRefineLM(P3[inl[:, 0]], P2[inl[:, 0]], K, None, rv, tv)
    pr, _ = cv2.projectPoints(P3[inl[:, 0]], rv, tv, K, None); e = np.median(np.linalg.norm(pr[:, 0] - P2[inl[:, 0]], axis=1))
    if melhor is None or (len(inl), -e) > (melhor[0], -melhor[1]): melhor = (len(inl), e, f, rv, tv, K)
n, e, f, rv, tv, K = melhor; print(f"câmera: {n} pontos, erro mediano {e:.1f} px, focal {f / max(Wf, Hf):.2f}")
R, _ = cv2.Rodrigues(rv); C = (-R.T @ tv).ravel()
# 2b) cor, brilho e temperatura da foto iguais às do escaneamento na região (amostras: pixel da vista frontal × ponto da foto)
amE, amF = [], []
for v_ in range(0, esc.shape[0], 6):
    for u_ in range(0, esc.shape[1], 6):
        y = VY0 + u_ / 1000; z = VZ1 - v_ / 1000
        if al[v_, u_] < 200 or not any(r[0] - 0.3 <= y <= r[1] + 0.3 and r[2] - 0.2 <= z <= r[3] + 0.2 for r in REG): continue
        h_ = bvh.ray_cast(Vector((XC + s * 1.5, y, z)), Vector((-s, 0, 0)))
        if h_[0] is None: continue
        q, _ = cv2.projectPoints(np.float32([tuple(h_[0])]), rv, tv, K, None); qx, qy = q[0][0]
        if 0 <= qx < Wf and 0 <= qy < Hf: amE.append(esc[v_, u_]); amF.append(foto[int(qy), int(qx)])
amE = cv2.cvtColor(np.uint8(amE)[None], cv2.COLOR_BGR2LAB)[0].astype(np.float32); amF = cv2.cvtColor(np.uint8(amF)[None], cv2.COLOR_BGR2LAB)[0].astype(np.float32)
lab = cv2.cvtColor(foto, cv2.COLOR_BGR2LAB).astype(np.float32)
for c_ in range(3): lab[..., c_] = (lab[..., c_] - amF[:, c_].mean()) * (amE[:, c_].std() / (amF[:, c_].std() + 1e-3)) + amE[:, c_].mean()
FOTO_COR = SAIDA[:-4] + "-foto.jpg"
cv2.imwrite(FOTO_COR, cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 92])
print("cor igualada com", len(amE), "amostras")
FOTO = FOTO_COR
# 3) faces da região que a foto enxerga: material novo com a foto; UV = projeção do vértice na foto
img = bpy.data.images.load(FOTO); mat = bpy.data.materials.new(NOME); mat.use_nodes = True
nt = mat.node_tree; b = nt.nodes["Principled BSDF"]; ti = nt.nodes.new("ShaderNodeTexImage"); ti.image = img
nt.links.new(ti.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.6
me.materials.append(mat); mi = len(me.materials) - 1
uvl = me.uv_layers.active.data; sel = 0
def dentro(p): return any(r[0] <= p.y <= r[1] and r[2] <= p.z <= r[3] for r in REG)
for pol in me.polygons:
    c = mw @ pol.center
    if not dentro(c): continue
    nw = (mw.to_3x3() @ pol.normal).normalized()
    if nw.dot(Vector(C) - c) <= 0: continue                     # face de costas para a câmera da foto
    hit = bvh.ray_cast(Vector(C), (c - Vector(C)).normalized())
    if hit[0] is not None and (hit[0] - c).length > 0.01: continue   # escondida atrás de outra coisa
    pts = np.float32([tuple(mw @ me.vertices[me.loops[li].vertex_index].co) for li in pol.loop_indices])
    pr, _ = cv2.projectPoints(pts, rv, tv, K, None)
    if not all(0 <= q[0][0] < Wf and 0 <= q[0][1] < Hf for q in pr): continue
    for li, q in zip(pol.loop_indices, pr): uvl[li].uv = (q[0][0] / Wf, 1 - q[0][1] / Hf)
    pol.material_index = mi; sel += 1
print("faces com a foto:", sel)
bpy.ops.object.select_all(action="DESELECT"); t.select_set(True)
bpy.ops.export_scene.gltf(filepath=SAIDA, use_selection=True, export_format="GLB")
np.save(SAIDA + ".camera.npy", np.concatenate([rv.ravel(), tv.ravel(), [f, Wf, Hf]]))

"""1ª parte da moldura dourada antiga (Ornate_Gold_Vintage_Frame.usdz): junta as peças da digitalização e passa a pátina da foto para os vértices.
python3 -I scripts/moldura-ouro.py modelo.usdz PASTA   depois   node scripts/moldura-ouro.mjs PASTA      (pip install usd-core numpy pillow)"""
import io, sys, zipfile
import numpy as np
from PIL import Image
from pxr import Usd, UsdGeom
arq, S = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(io.BytesIO(zipfile.ZipFile(arq).read("0/material_0_baseColor.jpg"))).convert("L")).astype(np.float32)
P, C, I, n = [], [], [], 0; s = Usd.Stage.Open(arq)
for p in s.Traverse():
    if not p.IsA(UsdGeom.Mesh): continue
    m = UsdGeom.Mesh(p); v = np.array(m.GetPointsAttr().Get(), np.float32); uv = np.array(UsdGeom.PrimvarsAPI(p).GetPrimvar("st0").ComputeFlattened(), np.float32)
    C.append(im[((1 - uv[:, 1]) % 1 * 2047).astype(int), (uv[:, 0] % 1 * 2047).astype(int)]); P.append(v); I.append(np.array(m.GetFaceVertexIndicesAttr().Get()) + n); n += len(v)
P, C, I = np.vstack(P), np.concatenate(C), np.concatenate(I)
k, inv = np.unique(np.round(P, 3), axis=0, return_inverse=True); inv = inv.ravel(); q = np.bincount(inv); c = np.bincount(inv, C) / q
I = inv[I].reshape(-1, 3); I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
k = k - (k.min(0) + k.max(0)) / 2; f = np.cross(k[I[:, 1]] - k[I[:, 0]], k[I[:, 2]] - k[I[:, 0]]); N = np.zeros_like(k)
for j in range(3): np.add.at(N, I[:, j], f)
N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
c = np.clip((c / np.percentile(c, 85)) ** 1.3, .12, 1)
np.c_[k, N, c].astype(np.float32).tofile(S + "/v.bin"); I.astype(np.uint32).tofile(S + "/i.bin"); print(len(k), len(I), k.min(0), k.max(0))
# abertura: onde a frente deixa de existir no meio
z = np.abs(k); print("x dentro, |y|<.2:", z[(z[:, 1] < .2)][:, 0].min(), "y dentro, |x|<.3:", z[(z[:, 0] < .3)][:, 1].min()); print("normal z média", (N[:, 2] > 0).mean())

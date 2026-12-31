"""Folha de desenhos do jardim (public/galerias/salas/civil/jardim.webp) e terra (terra.jpg), com o que o usuário já mandou:
casca com musgo e rocha com líquen (Poly Haven, CC0), hera com a folha da hera 3D do usuário (PlantCatalog, CC-BY), folhas secas do bordo (japanese_maple, CC-BY)
e o chão de folhas e gravetos (chaos-molhados, CC-BY). Só troca o canto da casca e as beiradas vazias do canto da samambaia. Rodar: python3 -I scripts/jardim-atlas.py"""
import io, json, math, os, random, struct
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import label, find_objects
Image.MAX_IMAGE_PIXELS = None
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"; V = R + "public/galerias/salas/civil/"
def foto(glb, mat=None, k=None):
    b = open(R + glb, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n])
    if k is None: k = j["textures"][next(m for m in j["materials"] if m["name"] == mat)["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    v = j["bufferViews"][j["images"][k]["bufferView"]]; return Image.open(io.BytesIO(b[28 + n + v.get("byteOffset", 0):][:v["byteLength"]])).convert("RGBA")
random.seed(5); A = Image.open(V + "jardim.webp").convert("RGBA")
# casca com musgo (bark_brown_02, Poly Haven, CC0): o miolo da foto, sem os nós claros; o contraste sobe porque nas salas a luz já vem pintada
P = R + "ferramentas/galeria/polyhaven/"; c = np.asarray(Image.open(P + "bark_brown_02-cor.webp").convert("RGB").crop((480, 0, 1504, 1024)), float); c = np.clip((c - c.mean((0, 1))) * 1.15 + c.mean((0, 1)) * 1.45, 0, 255); A.paste(Image.fromarray(c.astype("uint8")).convert("RGBA"), (1024, 1024))
r = np.asarray(Image.open(P + "mossy_rock-cor.webp").convert("RGB").resize((1024, 1024), Image.LANCZOS), float) / 255; r = np.clip(r ** 2.2 * np.array([1.62, 1.62, 2.0]), 0, 1) ** (1 / 2.2) * 255; Image.fromarray(r.astype("uint8")).save(V + "rocha-liquen.jpg", quality=84)  # clareada: a luz do jardim já vem pintada na pedra
sobra = Image.new("RGBA", (296, 1024))
# hera: um ramo pendente, folhas alternadas menores para a ponta
folha = foto("rose_bush_-_detailed.glb", "Material.006").rotate(-90, expand=True)  # cabo em cima
h = sobra.copy(); IVY = [foto("ferramentas/galeria/plantas/realistic_hd_green_ivy_bushy_210.glb", k=k) for k in (2, 4, 5)]  # a folha da hera de verdade (PlantCatalog, CC-BY)
eixo = lambda t: 148 + 34 * math.sin(t * 7.5) * (0.4 + t)
for y in range(0, 985): r = 4 - 2.4 * y / 985; x = eixo(y / 1000); h.paste((74, 62, 38, 255), (int(x - r), y, int(x + r) + 1, y + 1))
for i in range(38):
    t = 0.01 + i / 39.5; s = int((112 - 58 * t) * random.uniform(0.82, 1.12)); lado = 1 if i % 2 else -1; l = random.uniform(0.7, 1.1); s = int(s * 0.82); f = IVY[i % 3].resize((s, s), Image.LANCZOS); q = np.asarray(f, float).copy(); q[..., :3] = np.clip(q[..., :3] * np.array([1.0, 0.98, 0.85]) * l * 1.12 * np.linspace(0.62, 1.12, s)[:, None, None], 0, 255)
    f = Image.fromarray(q.astype("uint8")); W = Image.new("RGBA", (s * 3, s * 3)); W.paste(f, (int(s * 1.5 - f.width / 2), int(s * 1.5))); W = W.rotate(lado * random.uniform(28, 74), Image.BICUBIC); x, y = eixo(t), t * 1000; L = Image.new("RGBA", h.size); L.paste(W, (int(x - s * 1.5), int(y - s * 1.5))); so = Image.new('RGBA', L.size, (14, 22, 6, 0)); so.putalpha(L.getchannel('A').filter(ImageFilter.GaussianBlur(5)).point(lambda v: v * 0.6)); so = Image.composite(so, Image.new('RGBA', L.size), h.getchannel('A')); h = Image.alpha_composite(Image.alpha_composite(h, so), L)
A.paste(h, (728, 1024))
# folhas secas: quatro, uma por casa de 256 px
b = foto("japanese_maple.glb", "Material_0"); b = b.crop((int(b.width * 0.47), int(b.height * 0.5), b.width, b.height)); m = np.asarray(b); r = m.astype(int); so = (m[..., 3] > 120) & (r[..., 0] > 150); ls, n = label(so); cx = sorted(((o, k + 1) for k, o in enumerate(find_objects(ls))), key=lambda e: -(ls[e[0]] == e[1]).sum())
secas = Image.new("RGBA", (290, 1024)); serra = folha.resize((180, 210)); tons = [(1.0, 0.72, 0.42), (0.78, 0.55, 0.34), (0.95, 0.62, 0.3), (0.7, 0.52, 0.36)]
for k in range(4):
    f = serra if k % 2 == 0 else serra.resize((140, 225)); q = np.asarray(f, float).copy(); g = q[..., :3].mean(-1, keepdims=True); g = np.clip(g * 2.1, 40, 235); q[..., :3] = np.clip(g * np.array(tons[k]), 0, 255); secas.paste(Image.fromarray(q.astype("uint8")), (145 - f.width // 2, k * 256 + 14))
A.paste(secas, (0, 1024))
# a cor vaza por baixo do transparente: de longe a folha não ganha beirada preta
q = np.asarray(A).astype(float); cor, al = q[..., :3] * (q[..., 3:] / 255), q[..., 3] / 255
from scipy.ndimage import gaussian_filter
nv = q[..., :3].copy(); falta = al < 0.5
for s in (3, 12, 40): p = gaussian_filter(al, s); e = np.stack([gaussian_filter(cor[..., i], s) for i in range(3)], -1) / np.maximum(p, 1e-4)[..., None]; ok = falta & (p > 0.02); nv[ok] = e[ok]; falta = falta & ~ok
q[..., :3] = nv; Image.fromarray(np.clip(q, 0, 255).astype("uint8")).save(V + "jardim.webp", quality=88, exact=True, method=6)
foto("ferramentas/galeria/chaos-molhados/folhas-e-gravetos.glb", k=0).convert("RGB").crop((0, 0, 4096, 4096)).resize((1536, 1536), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.5, 60)).save(V + "terra.jpg", quality=84)
print("ok", os.path.getsize(V + "jardim.webp"), os.path.getsize(V + "terra.jpg"))

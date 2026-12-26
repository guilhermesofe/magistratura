# Fundo dos lagos de Constitucional: as pedras roladas do usuário ("Puddled Wet Rocks"), com o relevo já virado em luz e sombra (uma foto só: leve).
# Uso: python3 scripts/fundo-do-lago.py ferramentas/galeria/chaos-molhados/pedras-roladas.glb
import io, json, struct, sys
import numpy as np
from PIL import Image
d = open(sys.argv[1], "rb").read(); n = struct.unpack("<I", d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]; N = 1024
def foto(i): v = j["bufferViews"][j["images"][i]["bufferView"]]; o = v.get("byteOffset", 0); return np.asarray(Image.open(io.BytesIO(b[o:o + v["byteLength"]])).convert("RGB").resize((N, N), Image.LANCZOS), "f4") / 255
m = j["materials"][0]; t = lambda k: j["textures"][k["index"]]["source"]
cor, nor, orm = foto(t(m["pbrMetallicRoughness"]["baseColorTexture"])), foto(t(m["normalTexture"])) * 2 - 1, foto(t(m["occlusionTexture"]))
nor /= np.linalg.norm(nor, axis=2)[:, :, None]; luz = np.array([-.45, .55, .7]); luz /= np.linalg.norm(luz)
sombra = np.clip(.30 + .95 * np.clip((nor * luz).sum(2), 0, 1), 0, 1.35) * (.45 + .55 * orm[:, :, 0]); out = np.clip((cor ** 2.2) * sombra[:, :, None] * 1.25, 0, 1) ** (1 / 2.2)
Image.fromarray((out * 255).astype("u1")).save("public/galerias/salas/civica/fundo-pedras.webp", quality=84, method=6); print(out.mean((0, 1)))

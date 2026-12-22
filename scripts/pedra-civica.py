"""Pedras das salas de Constitucional (repetem sem emenda, 2,4 m por repetição), feitas das FOTOS enviadas pelo usuário
em public/modelos/superfícies/marmores:  python3 scripts/pedra-civica.py
travertino.jpg (paredes) = fire_pit | arenito.jpg (cubo, blocos, arcos; a listrada das lareiras parecia madeira),
marmore.jpg (piso, placas de 1,2 m) e noce.jpg (sala noturna) = travertine_bathroom_showroom"""
import io, json, struct
import numpy as np
from PIL import Image, ImageFilter
M = "public/modelos/superfícies/marmores/"; rng = np.random.default_rng(5)
def foto(arq, i):
    b = open(M + arq + ".glb", "rb").read(); l = struct.unpack("<I", b[12:16])[0]; g = json.loads(b[20:20 + l]); v = g["bufferViews"][g["images"][i]["bufferView"]]
    return Image.open(io.BytesIO(b[28 + l + v.get("byteOffset", 0):][:v["byteLength"]])).convert("RGB")
def plana(im, w, h, media, contraste=1., cor=1.):
    """tira a mancha de luz da foto e põe a cor média pedida, sem perder os veios. cor: quanto fica da cor própria dos veios"""
    a = np.asarray(im.resize((w, h), Image.LANCZOS)).astype(float); big = np.asarray(im.resize((w, h)).filter(ImageFilter.GaussianBlur(w // 4))).astype(float)
    r = a / np.maximum(big, 1); cinza = r.mean(-1, keepdims=True); r = cinza + (r - cinza) * cor
    r = 1 + (r / r.mean((0, 1)) - 1) * contraste; return r * np.array(media, float)
def montar(peca, N, cols, lins, nome, q, desloca, tom, junta=.8):
    h, w = N // lins, N // cols; out = np.zeros((N, N, 3)); usados = []
    for l in range(lins):
        for c in range(cols):
            k = (l * 3 + c) % 4; p = peca[::-1] if k & 1 else peca; p = p[:, ::-1] if k & 2 else p
            p = (p * (1 + rng.uniform(-tom, tom))).copy(); e = N // 1024; p[:e] *= junta; p[-e:] *= junta; p[:, :e] *= junta; p[:, -e:] *= junta
            out[l * h:(l + 1) * h, (np.arange(w) + c * w + (w // 2 if desloca and l % 2 else 0)) % N] = p
    Image.fromarray(np.clip(out, 0, 255).astype("uint8")).save(f"public/galerias/salas/civica/{nome}.jpg", quality=q, optimize=True, progressive=True)
def sem_mancha(im, x, y, r, dx, dy):  # cobre uma mancha que denunciaria a repetição com um pedaço vizinho da mesma pedra
    a = np.asarray(im).astype(float); Y, X = np.mgrid[y - r:y + r, x - r:x + r]; m = np.clip(1.6 - 1.6 * np.hypot(Y - y, X - x) / r, 0, 1)[..., None]
    a[y - r:y + r, x - r:x + r] = a[y - r:y + r, x - r:x + r] * (1 - m) + a[y + dy - r:y + dy + r, x + dx - r:x + dx + r] * m; return Image.fromarray(a.astype("uint8"))
montar(plana(sem_mancha(foto("fire_pit", 0), 318, 172, 62, 150, 40), 1024, 512, (231, 224, 210), 1.), 2048, 2, 4, "travertino", 80, True, .025, .62)
montar(plana(foto("travertine_bathroom_showroom", 0), 512, 256, (212, 197, 172), .85, .6), 1024, 2, 4, "arenito", 84, True, .03, .72)
montar(plana(foto("travertine_bathroom_showroom", 0), 1024, 1024, (236, 229, 216), .55, .45), 2048, 2, 2, "marmore", 80, False, .012, .86)
montar(plana(foto("travertine_bathroom_showroom", 3), 512, 256, (112, 92, 72), .9, .7), 1024, 2, 4, "noce", 84, True, .04)

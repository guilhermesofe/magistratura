# Furo 1 (oeste, y 1,091–2,326, z 2,995–3,313) — COLAGEM (método do usuário, 01/12): a foto do Louvre é encaixada
# milimetricamente em cima do escaneamento (pontos em comum SIFT + homografia) e preenche o furo; depois cor, brilho e
# temperatura são igualados aos do escaneamento numa faixa em volta do furo.
# Descoberta: o medalhão em cima do furo é o de MAIO (MAIVS), não o de Junho — a foto de Maio encaixa com 120 pontos.
# Entrada: escaneamento-frontal.png (vista de frente sem perspectiva, 1 px = 1 mm, y 0,85–2,65 × z 2,80–3,80, furo
# transparente; gerada por ../vista_frontal.py) e a foto de Maio. Saída: textura.jpg e relevo.npy no recorte do furo.
import os
import cv2, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))
R = os.path.abspath(os.path.join(AQUI, "..", "..", "..", ".."))
FOTO = R + "/public/modelos/obras/pavilhao-2/cornija/Medalhão_maio_Galeria_de_Apolo_Gervaise_Jacques.jpg"
VY0, VZ1 = 0.85, 3.80                                   # canto da vista frontal: y à esquerda, z no alto
Y0, Z0, W, H = 1.0906, 2.9953, 1240, 320                  # recorte do furo (igual ao peca_furo.py)

o = cv2.imread(AQUI + "/escaneamento-frontal.png", cv2.IMREAD_UNCHANGED); esc, alfa = o[..., :3], o[..., 3]
foto = cv2.imdecode(np.fromfile(FOTO, np.uint8), 1)
sift = cv2.SIFT_create(10000)
k1, d1 = sift.detectAndCompute(cv2.cvtColor(esc, cv2.COLOR_BGR2GRAY), (alfa > 200).astype(np.uint8) * 255)
k2, d2 = sift.detectAndCompute(cv2.cvtColor(foto, cv2.COLOR_BGR2GRAY), None)
m = [a for a, b in cv2.BFMatcher().knnMatch(d2, d1, k=2) if a.distance < 0.75 * b.distance]
Hm, ok = cv2.findHomography(np.float32([k2[x.queryIdx].pt for x in m]), np.float32([k1[x.trainIdx].pt for x in m]), cv2.RANSAC, 4)
print("pontos em comum:", int(ok.sum()))
h, w = esc.shape[:2]
fw = cv2.warpPerspective(foto, Hm, (w, h), flags=cv2.INTER_LANCZOS4)
cob = cv2.warpPerspective(np.full(foto.shape[:2], 255, np.uint8), Hm, (w, h)) > 128

# igualar cor/brilho/temperatura: média e desvio por canal (Lab) numa faixa de 6 cm em volta do furo
furo = alfa < 20
anel = cv2.dilate(furo.astype(np.uint8), np.ones((121, 121), np.uint8)).astype(bool) & ~furo & cob & (alfa > 200)
lab_f = cv2.cvtColor(fw, cv2.COLOR_BGR2LAB).astype(np.float32); lab_e = cv2.cvtColor(esc, cv2.COLOR_BGR2LAB).astype(np.float32)
for c in range(3):
    mf, sf = lab_f[..., c][anel].mean(), lab_f[..., c][anel].std() + 1e-3
    me, se = lab_e[..., c][anel].mean(), lab_e[..., c][anel].std()
    lab_f[..., c] = (lab_f[..., c] - mf) * (se / sf) + me
fw = cv2.cvtColor(np.clip(lab_f, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)

# colagem: escaneamento onde existe, foto no furo (borda macia de 4 mm para não marcar a emenda)
peso = cv2.GaussianBlur(furo.astype(np.float32), (0, 0), 2.0)
comp = (esc * (1 - peso[..., None]) + fw * peso[..., None]).astype(np.uint8)
faltou = furo & ~cob
if faltou.any(): comp = cv2.inpaint(comp, faltou.astype(np.uint8) * 255, 7, cv2.INPAINT_TELEA)
cv2.imwrite(AQUI + "/colagem-frontal.jpg", comp, [cv2.IMWRITE_JPEG_QUALITY, 92])

c0, r0 = int(round((Y0 - VY0) * 1000)), int(round((VZ1 - (Z0 + H / 1000)) * 1000))
tex = comp[r0:r0 + H, c0:c0 + W]
cv2.imwrite(AQUI + "/textura.jpg", tex, [cv2.IMWRITE_JPEG_QUALITY, 93])
lum = cv2.GaussianBlur(cv2.cvtColor(tex, cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 1.5) / 255
np.save(AQUI + "/relevo.npy", (lum - 0.5) * 2.0)        # relevo leve (±1 mm) só para a luz rasante; é pintura (regra do teto)
print("ok", tex.shape[1], "x", tex.shape[0], "mm | furo sem foto:", int(faltou.sum()), "px")

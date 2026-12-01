# Furo 1 (oeste, y 1,091–2,326, z 2,995–3,313; sob o medalhão de Junho) — COMO NO LOUVRE (decisão do usuário, 01/12).
# Foto: public/modelos/obras/pavilhao-2/cornija/Medalhão_junho_Galeria_de_Apolo_Gervaise_Jacques.jpg (758 × 568).
# De cima para baixo, no furo: pé do painel escuro do medalhão com a plaquinha JVNIVS encostada nele; degrau marfim liso;
# fileira de contas douradas (logo acima da cornija). Escala do teto: 0,36 do real (degrau ~14 cm e contas ~9 cm no
# Louvre → ~5,5 cm e ~3,2 cm aqui). Degrau e contas são tirados da própria foto e repetidos na horizontal sem emenda.
# Saída (1 px = 1 mm): textura.jpg e relevo.npy (mm, para a sala). Uso: python textura.py
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
AQUI = os.path.dirname(os.path.abspath(__file__))
R = os.path.abspath(os.path.join(AQUI, "..", "..", "..", ".."))
F = Image.open(R + "/public/modelos/obras/pavilhao-2/cornija/Medalhão_junho_Galeria_de_Apolo_Gervaise_Jacques.jpg").convert("RGB")
A = np.asarray(F, np.float32)

Y0, Y1, Z0, Z1 = 1.091, 2.331, 2.995, 3.315            # retângulo que cobre o furo (com folga)
W, H = int(round((Y1 - Y0) * 1000)), int(round((Z1 - Z0) * 1000))
H_CONTAS, H_DEGRAU = 32, 55                               # mm
PLACA_W, PLACA_H, PLACA_Y = 180, 75, 1.56                 # mm, mm, centro em y (m)

def sem_emenda(tira, largura):
    """Repete uma tira na horizontal sem emenda: as pontas se fundem (cruzamento de 25%)."""
    t = np.asarray(tira, np.float32); h, w, _ = t.shape; ov = max(4, w // 4)
    a = np.linspace(0, 1, ov)[None, :, None]
    base = t[:, : w - ov].copy(); base[:, :ov] = t[:, :ov] * a + t[:, w - ov:] * (1 - a)
    rep = np.concatenate([base] * (largura // base.shape[1] + 2), axis=1)[:, :largura]
    return rep

def periodo(linha):
    """Período (px) das contas por autocorrelação de uma linha da foto."""
    x = linha - linha.mean(); c = np.correlate(x, x, "full")[len(x) - 1:]
    return int(np.argmax(c[4:40]) + 4)

# --- contas: faixa y 466–481 da foto, cortada num número inteiro de contas (sem emenda)
faixa_c = A[466:481, 40:700]; per = periodo(faixa_c[7, :, 1])
n = (faixa_c.shape[1] // per) - 1; contas = Image.fromarray(faixa_c[:, : n * per].astype(np.uint8))
esc = H_CONTAS / contas.height; contas = contas.resize((int(contas.width * esc), H_CONTAS), Image.LANCZOS)
per_mm = per * esc
tira_contas = np.concatenate([np.asarray(contas, np.float32)] * (W // contas.width + 2), axis=1)[:, :W]

# --- degrau marfim liso: trecho limpo da foto (sem as luminárias), repetido sem emenda; leve sombra no alto
deg = F.crop((80, 436, 160, 458)).resize((int(80 * H_DEGRAU / 22), H_DEGRAU), Image.LANCZOS)
tira_deg = sem_emenda(deg, W)
tira_deg[:3] *= 0.72                                       # filete de sombra sob a plaquinha/painel

# --- pé do painel escuro: cor e textura fina do fundo pintado da foto (sem manchas grandes)
amostra = A[388:424, 262:290].reshape(-1, 3)
cor = np.median(amostra, 0)
rng = np.random.default_rng(3)
grao = np.asarray(Image.fromarray((rng.random((H, W)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
H_PAINEL = H - H_CONTAS - H_DEGRAU
painel = cor[None, None, :] * (0.92 + 0.16 * grao[:H_PAINEL, :, None])
painel *= np.linspace(1.0, 0.85, H_PAINEL)[:, None, None]  # escurece um pouco para baixo (sombra da plaquinha/degrau)

T = np.concatenate([painel, tira_deg, tira_contas], axis=0)
tex = Image.fromarray(np.clip(T, 0, 255).astype(np.uint8))

# --- plaquinha JVNIVS (foto), 18 × 7,5 cm, encostada no pé do painel, centrada em y = 1,56
pl = F.crop((167, 397, 252, 432)).resize((PLACA_W, PLACA_H), Image.LANCZOS)
px0 = int((PLACA_Y - Y0) * 1000) - PLACA_W // 2; py1 = H_PAINEL - 2; py0 = py1 - PLACA_H
tex.paste(pl, (px0, py0))

# --- relevo (mm, para a sala): painel 0; plaquinha +8 com borda arredondada; degrau +10 com quina chanfrada;
#     contas em meia-esfera saindo de um filete +10 (até +10 + raio)
alt = np.zeros((H, W), np.float32)
yd0 = H_PAINEL; yc0 = H_PAINEL + H_DEGRAU
alt[yd0:yc0] = 10.0
alt[yd0:yd0 + 4] = np.linspace(4, 10, 4)[:, None]         # chanfro no alto do degrau
r = H_CONTAS / 2 - 1
yy = np.arange(H_CONTAS)[:, None] - H_CONTAS / 2 + 0.5
xx = np.arange(W)[None, :]
cx = (np.floor(xx / per_mm) + 0.5) * per_mm
d2 = (xx - cx) ** 2 + yy ** 2
alt[yc0:] = 10.0 + np.sqrt(np.clip(r * r - d2, 0, None))
m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).rounded_rectangle([px0, py0, px0 + PLACA_W, py1], radius=10, fill=255)
alt = np.maximum(alt, 8.0 * np.asarray(m.filter(ImageFilter.GaussianBlur(2.5)), np.float32) / 255)

tex.save(AQUI + "/textura.jpg", quality=93)
np.save(AQUI + "/relevo.npy", alt)
print(f"ok {W}x{H} mm | contas: período {per} px da foto = {per_mm:.1f} mm | painel {H_PAINEL} mm, degrau {H_DEGRAU}, contas {H_CONTAS}")

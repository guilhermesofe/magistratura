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
H_CONTAS, H_DEGRAU = 0, 55                                # mm (sem contas: a cornija 3D já tem a fileira de óvulos; com elas parecia cornija dupla)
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
esc = 32 / contas.height; contas = contas.resize((int(contas.width * esc), 32), Image.LANCZOS)   # (contas desligadas: H_CONTAS = 0)
per_mm = per * esc
tira_contas = np.concatenate([np.asarray(contas, np.float32)] * (W // contas.width + 2), axis=1)[:, :W][:H_CONTAS]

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

# --- galos e flores pintados, EM ALTA (pedido do usuário: boa qualidade). Foto vao-cancer-painel-grades-hd.jpg
#     (1536 × 1679): o galo da esquerda do medalhão de Junho, virado para ele, com as flores pintadas em cima.
#     Escala ~0,43 mm/px (galo de ~21 cm, como na foto de Junho). O da direita não tem foto em alta (fica atrás da
#     estátua): entra o mesmo galo espelhado, virado para o medalhão, como no Louvre.
HD = Image.open(R + "/public/modelos/obras/pavilhao-2/cornija/vao-cancer-painel-grades-hd.jpg").convert("RGB")
MMPX_HD = 0.43
HX0, HX1, HY0, HY1 = 1180, 1488, 940, 1525            # bloco: folhagem + flores + galo (da borda dourada até o medalhão, sem os refletores)
galo = HD.crop((HX0, HY0, HX1, HY1))
gw, gh = int((HX1 - HX0) * MMPX_HD), H_PAINEL
galo = np.asarray(galo.resize((gw, gh), Image.LANCZOS), np.float32)
# a foto em alta é mais escura: acerta o tom pelo fundo pintado da foto de Junho (mesmo painel, outra exposição)
fundo_hd = np.median(np.asarray(HD.crop((1300, 1420, 1370, 1500)), np.float32).reshape(-1, 3), 0)
fundo_jun = np.median(A[388:424, 262:290].reshape(-1, 3), 0)
ganho = np.clip(fundo_jun / np.maximum(fundo_hd, 1), 0.8, 2.5)
galo = np.clip(galo * ganho[None, None, :], 0, 255)
# folhas de pedra da escultura vizinha (canto de baixo, à esquerda do galo): somem no escuro
fy = np.linspace(HY0, HY1, galo.shape[0])[:, None]; fx = np.linspace(HX0, HX1, galo.shape[1])[None, :]
pedra = np.clip(((fy - 1415) / 40), 0, 1) * np.clip(((1310 - fx) / 40), 0, 1)
galo = galo * (1 - pedra[..., None]) + np.median(galo[:40, :40].reshape(-1, 3), 0)[None, None, :] * pedra[..., None]
cor = fundo_jun
# fundo do painel no tom escuro da própria pintura em alta (assim as bordas dos recortes somem)
cor = np.median(np.asarray(HD.crop((1190, 1300, 1290, 1420)), np.float32).reshape(-1, 3), 0) * ganho
painel = cor[None, None, :] * (0.94 + 0.12 * grao[:H_PAINEL, :, None])
painel *= np.linspace(1.05, 0.85, H_PAINEL)[:, None, None]
RAIO_MED = 0.215                                          # medalhão de ~43 cm, centro y = 1,56
FUS = 25                                                  # mm de fusão (bordas sem emenda)
def cola(img, y_borda_medalhao, espelhar):
    g = img[:, ::-1] if espelhar else img
    h, w, _ = g.shape
    x0 = int(round((y_borda_medalhao - Y0) * 1000)) - (0 if espelhar else w) + (-10 if espelhar else 10)   # quase encosta no medalhão
    al = np.ones((h, w), np.float32)                                              # funde os quatro lados no escuro
    al[:, :FUS*2] *= np.linspace(0, 1, FUS*2)[None, :]; al[:, -FUS:] *= np.linspace(1, 0, FUS)[None, :]
    al[:FUS, :] *= np.linspace(0, 1, FUS)[:, None]; al[-8:, :] *= np.linspace(1, 0.6, 8)[:, None]
    xa, xb = max(0, x0), min(W, x0 + w)
    painel[:, xa:xb] = painel[:, xa:xb] * (1 - al[:, xa - x0:xb - x0, None]) + g[:, xa - x0:xb - x0] * al[:, xa - x0:xb - x0, None]
cola(galo, PLACA_Y - RAIO_MED, espelhar=False)            # galo da esquerda (foto em alta)
cola(galo, PLACA_Y + RAIO_MED, espelhar=True)             # galo da direita (o mesmo, espelhado)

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
if H_CONTAS: alt[yc0:] = 10.0 + np.sqrt(np.clip(r * r - d2, 0, None))
m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).rounded_rectangle([px0, py0, px0 + PLACA_W, py1], radius=10, fill=255)
alt = np.maximum(alt, 8.0 * np.asarray(m.filter(ImageFilter.GaussianBlur(2.5)), np.float32) / 255)

tex.save(AQUI + "/textura.jpg", quality=93)
np.save(AQUI + "/relevo.npy", alt)
print(f"ok {W}x{H} mm | contas: período {per} px da foto = {per_mm:.1f} mm | painel {H_PAINEL} mm, degrau {H_DEGRAU}, contas {H_CONTAS}")

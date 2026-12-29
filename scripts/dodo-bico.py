# Trava o BICO do dodô no clipe `anda` (29/12): o bico dava um tranco para a frente no fim de cada ciclo.
#   python3 scripts/dodo-bico.py public/galerias/salas/bichos/dodo.bicho [fração=0.9]
# Para cada quadro do `anda`, move a cabeça (pesos pela altura no modelo parado) para cancelar o desvio do bico em relação à média do ciclo.
# NÃO é idempotente: rode uma vez (guarde a cópia antes). Os quadros de `anda` continuam em laço (o desvio médio é zero).
import sys, json, struct, numpy as np
arq = sys.argv[1]; k = float(sys.argv[2]) if len(sys.argv) > 2 else 0.9
b = bytearray(open(arq, 'rb').read()); h = struct.unpack('<I', b[:4])[0]; c = json.loads(bytes(b[4:4 + h])); n, q = c['n'], c['q']
D = np.frombuffer(bytes(b[4 + h:4 + h + n * q * 8]), dtype=np.int16).reshape(q, n, 4).copy()
P = D[:, :, :3].astype(np.float64) / 8192
r0 = c['trechos']['pousa'][0]; a, m = c['trechos']['anda']
x0, y0 = P[r0, :, 0], P[r0, :, 1]
bico = np.where(x0 > x0.max() - 0.03)[0]
w = np.clip((y0 - 0.45) / 0.2, 0, 1); w = w * w * (3 - 2 * w); w = np.where(x0 > 0.1, w, 0)   # só da cabeça e do pescoço alto
desvio = np.stack([P[a + f, bico].mean(0) for f in range(m)]); desvio -= desvio.mean(0)
print('curso do bico antes (x,y,z):', np.ptp(desvio, 0).round(3))
for f in range(m): P[a + f] -= (k * desvio[f])[None, :] * w[:, None]
novo = np.stack([P[a + f, bico].mean(0) for f in range(m)]); print('depois:', np.ptp(novo, 0).round(3))
D[:, :, :3] = np.clip(np.round(P * 8192), -32768, 32767).astype(np.int16)
b[4 + h:4 + h + n * q * 8] = D.tobytes(); open(arq, 'wb').write(b)

# 2ª parte (29/12): a MANDÍBULA abria e fechava sozinha no andar (abertura do bico entre 5,7 e 10,2 cm; parado: 7,1). Fecha no valor parado.
#   (rodar só uma vez, depois da 1ª parte; já está rodada no dodo.bicho do repositório)
if len(sys.argv) > 3 and sys.argv[3] == 'mandibula':
    D = np.frombuffer(bytes(b[4 + h:4 + h + n * q * 8]), dtype=np.int16).reshape(q, n, 4).copy(); P = D[:, :, :3].astype(np.float64) / 8192
    ponta = np.where(x0 > x0.max() - 0.12)[0]; ym = np.median(y0[ponta]); cima = ponta[y0[ponta] >= ym]; baixo = ponta[y0[ponta] < ym]
    repouso = P[r0, cima, 1].mean() - P[r0, baixo, 1].mean()
    wl = np.clip((x0 - (x0.max() - 0.25)) / 0.2, 0, 1) * (y0 < ym + 0.01) * (y0 > ym - 0.12)   # só o bico de baixo, mais forte na ponta
    qs = list(range(a, a + m)) + [r0]
    for f in range(m):
        gap = P[a + f, cima, 1].mean() - P[a + f, baixo, 1].mean(); P[a + f, :, 1] += (gap - repouso) * wl
    gaps = [P[a + f, cima, 1].mean() - P[a + f, baixo, 1].mean() for f in range(m)]; print('abertura depois (min..max):', round(min(gaps), 3), round(max(gaps), 3), 'parado', round(repouso, 3))
    D[:, :, :3] = np.clip(np.round(P * 8192), -32768, 32767).astype(np.int16); b[4 + h:4 + h + n * q * 8] = D.tobytes(); open(arq, 'wb').write(b)

# 3ª parte (29/12): a cabeça inteira acenava (nuca subia e descia 7 cm em torno do bico). Trava a cabeça como um BLOCO: em cada quadro do andar,
# acha a rotação+translação que leva a cabeça (peso ~1) à sua pose média no ciclo e aplica ao pescoço alto e à cabeça (pesos suaves no pescoço).
#   python3 scripts/dodo-bico.py ARQ 0 cabeca     (rodar só uma vez; já rodada no dodo.bicho do repositório)
if len(sys.argv) > 3 and sys.argv[3] == 'cabeca':
    D = np.frombuffer(bytes(b[4 + h:4 + h + n * q * 8]), dtype=np.int16).reshape(q, n, 4).copy(); P = D[:, :, :3].astype(np.float64) / 8192
    cab = np.where(w > 0.99)[0]; media = np.mean([P[a + f, cab] for f in range(m)], axis=0); mc = media.mean(0)
    for f in range(m):
        X = P[a + f, cab]; xc = X.mean(0); U, _, Vt = np.linalg.svd((X - xc).T @ (media - mc)); d = np.sign(np.linalg.det(Vt.T @ U.T)); R = Vt.T @ np.diag([1, 1, d]) @ U.T
        novo = (P[a + f] - xc) @ R.T + mc; P[a + f] = P[a + f] + (k if k > 0 else 0.9) * w[:, None] * (novo - P[a + f])
    cur = np.array([np.ptp(P[a:a + m, v], 0) for v in cab]); print('curso médio da cabeça depois:', np.linalg.norm(cur, axis=1).mean().round(3))
    D[:, :, :3] = np.clip(np.round(P * 8192), -32768, 32767).astype(np.int16); b[4 + h:4 + h + n * q * 8] = D.tobytes(); open(arq, 'wb').write(b)

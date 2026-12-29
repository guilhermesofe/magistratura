# Dodô: a cabeça fica quase parada no andar (usuário, 29/12: "paradinha, no máximo igual uma galinha, bem suave").
# Troca, em cada ponto da cabeça e do pescoço, o balanço do passo pela média do ciclo, deixando só uma fração (1 - K).
#   python3 -I scripts/dodo-cabeca.py public/galerias/salas/bichos/dodo.bicho [K=0.85]     (roda uma vez só: guarde cópia antes)
import sys, json, struct, numpy as np
arq = sys.argv[1]; K = float(sys.argv[2]) if len(sys.argv) > 2 else 0.85
b = bytearray(open(arq, 'rb').read()); h = struct.unpack('<I', b[:4])[0]; c = json.loads(bytes(b[4:4 + h])); n, q = c['n'], c['q']; o = 4 + h
F = np.frombuffer(bytes(b[o:o + n * q * 8]), dtype='<i2').reshape(q, n, 4).copy(); a, t = c['trechos']['anda']
P = F[:, :, :3].astype('f8') / 8192; r = c['trechos']['pousa'][0]; y = P[r][:, 1]
suave = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1)); cab = suave((y - 0.68) / 0.2)   # mesma faixa de altura do passo feito no bichos.py
A = P[a:a + t]; media = A.mean(0); ptp0 = np.ptp(A[:, cab > 0.99, 0].mean(1)); 
A2 = A * (1 - K * cab)[None, :, None] + media[None] * (K * cab)[None, :, None]
print('vai e vem da cabeça (comprimentos do corpo): antes %.3f  depois %.3f' % (ptp0, np.ptp(A2[:, cab > 0.99, 0].mean(1))))
F[a:a + t, :, :3] = np.clip(np.round(A2 * 8192), -32767, 32767).astype('<i2'); b[o:o + n * q * 8] = F.tobytes(); open(arq, 'wb').write(b)

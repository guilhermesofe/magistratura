# Fonte de três taças (enviada pelo usuário, original em public/modelos/fontes): separa malha e fotos para a versão leve.
#   python3 scripts/fonte-tres-tacas.py PASTA && node scripts/fonte-tres-tacas.mjs PASTA
import io, json, struct, sys, numpy as np
from PIL import Image
S = sys.argv[1]; b = open('public/modelos/fontes/fonte-tres-tacas.glb', 'rb').read(); l = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + l]); o = 28 + l
def le(k):
    a = g['accessors'][k]; v = g['bufferViews'][a['bufferView']]; n = {'VEC3': 3, 'VEC2': 2, 'SCALAR': 1}[a['type']]
    return np.frombuffer(b, {5126: '<f4', 5125: '<u4'}[a['componentType']], a['count'] * n, o + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, n)
P, N, U, I = le(1 - 1), le(1), le(3), le(4)
gira = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)  # z para cima -> y para cima
np.concatenate([gira(P), gira(N), U], 1).astype('<f4').tofile(S + '/v.bin'); I.astype('<u4').tofile(S + '/i.bin')
for k, nome, q in ((0, 'cor', 88), (2, 'normal', 90)):
    v = g['bufferViews'][g['images'][k]['bufferView']]; im = Image.open(io.BytesIO(b[o + v['byteOffset']:][:v['byteLength']])).convert('RGB'); im = im.resize((1024, 1024), Image.LANCZOS)
    if nome == 'cor':  # mármore claro, como no original iluminado: clareia e segura o amarelo, guardando os veios
        c = np.asarray(im, float) / 255; print('média', c.mean((0, 1))); c = c ** 0.42; cz = c.mean(2, keepdims=True); c = cz + (c - cz) * 0.8; c *= 0.86 / c.mean(); print('->', c.mean((0, 1))); im = Image.fromarray((np.clip(c, 0, 1) * 255).astype('uint8'))
    im.save(f'{S}/{nome}.jpg', quality=q)

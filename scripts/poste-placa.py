# Tira de public/modelos/pedestais/poste-cordao-veludo.glb só o POSTE COM PLAQUINHA (sem o cordão de veludo) e grava leve:
# duas malhas ("poste" e "placa"), sem texturas (o dourado é o ouro único de src/ouro.ts). Pé no chão, no centro; placa de frente para +z.
import json, struct, sys, numpy as np
b = open('public/modelos/pedestais/poste-cordao-veludo.glb', 'rb').read(); L = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + L]); B = b[28 + L:]
T = {5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def le(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; n = NC[a['type']]; t = np.dtype(T[a['componentType']]); o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride', t.itemsize * n)
    return np.array([np.frombuffer(B, t, n, o + k * s) for k in range(a['count'])])
mundo = {}
def anda(n, M):
    N = j['nodes'][n]; M = M @ (np.array(N['matrix']).reshape(4, 4).T if 'matrix' in N else np.eye(4))
    if 'mesh' in N: mundo[N['mesh']] = M
    for c in N.get('children', []): anda(c, M)
anda(0, np.eye(4)); pecas = {}
for nome, m in (('placa', 1), ('poste', 2)):
    p = j['meshes'][m]['primitives'][0]; M = mundo[m]; P = le(p['attributes']['POSITION']) @ M[:3, :3].T + M[:3, 3]; N = le(p['attributes']['NORMAL']) @ np.linalg.inv(M[:3, :3]); N /= np.linalg.norm(N, axis=1)[:, None]
    I = le(p['indices']).ravel(); pecas[nome] = [P, N, I if np.linalg.det(M[:3, :3]) > 0 else I.reshape(-1, 3)[:, ::-1].ravel()]
P = pecas['poste'][0]; pe = P[P[:, 1] < P[:, 1].min() + .02]; c = (pe.min(0) + pe.max(0)) / 2; c[1] = P[:, 1].min()
for v in pecas.values(): v[0] = v[0] - c
for k, v in pecas.items(): print(k, len(v[0]), len(v[2]) // 3, v[0].min(0).round(3), v[0].max(0).round(3))
q = pecas['placa']; print('normais da placa', sorted({tuple(x) for x in q[1].round(2).tolist()}))
bv, ac, me, no, buf = [], [], [], [], b''
def poe(a, tipo, alvo, **k):
    global buf; d = a.tobytes(); bv.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(d), 'target': alvo}); buf += d + b'\0' * (-len(d) % 4)
    ac.append({'bufferView': len(bv) - 1, 'componentType': 5126 if a.dtype == np.float32 else 5123, 'count': len(a), 'type': tipo, **k}); return len(ac) - 1
for nome, (P, N, I) in pecas.items():
    P = P.astype(np.float32); me.append({'name': nome, 'primitives': [{'attributes': {'POSITION': poe(P, 'VEC3', 34962, min=P.min(0).tolist(), max=P.max(0).tolist()), 'NORMAL': poe(N.astype(np.float32), 'VEC3', 34962)}, 'indices': poe(I.astype(np.uint16), 'SCALAR', 34963)}]}); no.append({'mesh': len(me) - 1, 'name': nome})
J = json.dumps({'asset': {'version': '2.0', 'extras': {'title': 'Grand entrance, a pole with a sign. Gold, velour', 'author': 'Rylae Shylna (risteralline)', 'license': 'CC-BY-4.0'}}, 'scene': 0, 'scenes': [{'nodes': [0, 1]}], 'nodes': no, 'meshes': me, 'accessors': ac, 'bufferViews': bv, 'buffers': [{'byteLength': len(buf)}]}).encode(); J += b' ' * (-len(J) % 4)
f = b'glTF' + struct.pack('<III', 2, 28 + len(J) + len(buf), len(J)) + b'JSON' + J + struct.pack('<I', len(buf)) + b'BIN\0' + buf; open('public/galerias/salas/poste-placa.glb', 'wb').write(f); print(len(f), 'bytes')

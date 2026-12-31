"""Árvores de verão do pacote do usuário (gravel_rally_tree_pack_27_trees_3_seasons.glb, deni_spa, CC-BY 4.0) para o fundo do jardim.
Cada uma vira um atlas: à esquerda a folha, à direita a casca já repetida (no arquivo ela se repete no tronco).
python3 -I scripts/arvores-pacote.py PACOTE.glb PASTA   depois: node scripts/bichos.mjs PASTA/arvore-NOME 9000"""
import json, struct, sys, io, numpy as np
from PIL import Image, ImageFilter
arq, pasta = sys.argv[1:3]; QUAIS = {'arvore-platano': 'Plane', 'arvore-faia': 'Beech', 'arvore-nogueira': 'Walnut', 'arvore-betula': 'Birch', 'arvore-pinheiro': 'Tall black pine'}
b = open(arq, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); N = j['nodes']; B = 28 + n
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = B + v.get('byteOffset', 0) + a.get('byteOffset', 0); c = {'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'SCALAR': 1}[a['type']]; t = np.dtype({5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: 'u1'}[a['componentType']]); st = v.get('byteStride') or t.itemsize * c
    x = np.ndarray((a['count'], c), t, b, o, (st, t.itemsize)).astype('f8'); return x / np.iinfo(t).max if a.get('normalized') else x
def matriz(nd):
    if 'matrix' in nd: return np.array(nd['matrix']).reshape(4, 4).T
    x, y, z, w = nd.get('rotation', [0, 0, 0, 1]); M = np.eye(4); M[:3, :3] = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]) * nd.get('scale', [1, 1, 1]); M[:3, 3] = nd.get('translation', [0, 0, 0]); return M
partes = {}
def anda(i, M, nome):
    nd = N[i]; M = M @ matriz(nd); m = nd.get('name', '')
    for q, sp in QUAIS.items():
        if m.startswith(sp + ' (summer)'): nome = q
    if nome and 'mesh' in nd:
        for p in j['meshes'][nd['mesh']]['primitives']: partes.setdefault(nome, []).append((p, M))
    for c in nd.get('children', []): anda(c, M, nome)
for r in j['scenes'][0]['nodes']: anda(r, np.eye(4), None)
def imagem(mat):
    t = j['textures'][j['materials'][mat]['pbrMetallicRoughness']['baseColorTexture']['index']]; v = j['bufferViews'][j['images'][t['source']]['bufferView']]; o = B + v.get('byteOffset', 0); return Image.open(io.BytesIO(b[o:o + v['byteLength']])).convert('RGBA')
S = 1024
for nome, ps in partes.items():
    V, U, I, atlas, base = [], [], [], Image.new('RGBA', (2 * S, S)), 0
    for p, M in ps:
        casca = j['materials'][p['material']]['name'].startswith('bark'); P = acc(p['attributes']['POSITION']) @ M[:3, :3].T + M[:3, 3]; uv = acc(p['attributes']['TEXCOORD_0']); im = imagem(p['material'])
        cor = acc(p['attributes']['COLOR_0'])[:, :3].mean(0) ** (1 / 2.2) if 'COLOR_0' in p['attributes'] else np.ones(3)
        a = np.asarray(im).astype('f4'); a[..., :3] *= cor; im = Image.fromarray(a.clip(0, 255).astype('u1'), 'RGBA')
        if casca:
            u0 = np.floor(uv.min(0)); K = np.maximum(1, np.ceil(uv.max(0) - u0)).astype(int); w, h = max(8, S // K[0]), max(8, S // K[1]); t = im.resize((w, h), Image.LANCZOS); faixa = Image.new('RGBA', (w * K[0], h * K[1]))
            for x in range(K[0]):
                for y in range(K[1]): faixa.paste(t, (x * w, y * h))
            faixa = faixa.resize((S, S), Image.LANCZOS); faixa.putalpha(255); atlas.paste(faixa, (S, 0)); uv = (uv - u0) / K; uv[:, 0] = 0.5 + uv[:, 0] / 2
        else:
            from scipy.ndimage import distance_transform_edt
            a = np.asarray(im.resize((S, S), Image.LANCZOS)).copy(); ix = distance_transform_edt(a[..., 3] < 128, return_distances=False, return_indices=True); a[..., :3] = a[ix[0], ix[1], :3]; im2 = Image.fromarray(a, 'RGBA'); im2.putalpha(im2.getchannel('A').filter(ImageFilter.MaxFilter(5 if nome == 'arvore-pinheiro' else 3))) # folha fina some de longe e vira tracinho (serrilhado): engrossa o recorte
            atlas.paste(im2, (0, 0)); uv = uv.copy(); uv[:, 0] /= 2
        I.append(acc(p['indices']).astype(int).reshape(-1, 3) + base); V.append(P); U.append(uv); base += len(P)
    V = np.concatenate(V); U = np.concatenate(U); I = np.concatenate(I); y0 = V[:, 1].min(); H = V[:, 1].max() - y0; tronco = V[V[:, 1] < y0 + 0.05 * H]; V = (V - [tronco[:, 0].mean(), y0, tronco[:, 2].mean()]) / H
    V.astype('f4').tofile(f'{pasta}/{nome}.pos'); U.astype('f4').tofile(f'{pasta}/{nome}.uv'); I.astype('u4').tofile(f'{pasta}/{nome}.tri'); atlas.save(f'{pasta}/{nome}.webp', quality=86, exact=True); json.dump({'n': len(V), 'trechos': {'pousa': [0, 1]}}, open(f'{pasta}/{nome}.json', 'w')); print(nome, len(V), len(I), 'larg', np.ptp(V[:, 0]).round(2), 'alt real', H.round(1))

"""Esfera "cogente" (usuário, 27/12): o mesmo homem de estátua de homem-que-escolhe.py, agora como PARTE do negócio, puxando a corrente.
Formas: 0 segurando · 1 puxando com força.
uso: python3 scripts/duas-partes.py <makehuman/makehuman/data> public/galerias/salas/duas-partes.glb"""
from pathlib import Path
_a, _b = Path(__file__).with_name("homem-que-escolhe.py").read_text().split("POSES = [passo(None)] + [passo(k / 8) for k in range(8)]\n"); exec(_a)
def parte(dois=0.0):
    m = {}
    for l, sx in (("L", 1), ("R", -1)):
        q = dois; coxa, joelho = g(3 + 26 * q), g(3 + 34 * q); pe = -g(13) * q
        for o in ("upperleg01", "upperleg02"): m[f"{o}.{l}"] = ((0.045 + 0.09 * q) * sx, -np.cos(coxa), np.sin(coxa))
        for o in ("lowerleg01", "lowerleg02"): m[f"{o}.{l}"] = ((0.015 + 0.03 * q) * sx, -np.cos(coxa - joelho), np.sin(coxa - joelho))
        b = ossos[f"foot.{l}"]; r = J[b["tail"]] - J[b["head"]]; c, s = np.cos(pe), np.sin(pe); m[f"foot.{l}"] = (r[0], r[1] * c + r[2] * s, r[2] * c - r[1] * s)
        e = q; br = g(4 + 58 * e); co = g(12 + 16 * e); dentro = -sx * 0.2 * e
        for o in ("upperarm01", "upperarm02"): m[f"{o}.{l}"] = (0.17 * sx * (1 - e) + 0.4 * dentro, -np.cos(br), np.sin(br))
        for o in ("lowerarm01", "lowerarm02"): m[f"{o}.{l}"] = (0.07 * sx * (1 - e) + 1.5 * dentro, -np.cos(br + co), np.sin(br + co))
        mao = np.array((0.02 * sx * (1 - e) + 0.6 * dentro, -np.cos(br + co + 0.1), np.sin(br + co + 0.1))); m[f"wrist.{l}"] = tuple(mao)
        for i in range(2, 6):
            for k in range(1, 4): a = (0.2 + 0.42 * q) * k; m[f"finger{i}-{k}.{l}"] = tuple(mao * np.cos(a) + np.array((-sx, 0, 0)) * np.sin(a) * (1 - q) + np.array((0, -1, 0)) * np.sin(a) * q + np.array((0, 0, (3.4 - i) * 0.05)))
    m |= {"neck01": (0, 0.96, 0.2 - 0.1 * dois), "head": (0, 0.985, 0.1)}; P = posa(m)[0]; P[:, 1] -= P[usados, 1].min(); return P
POSES = [parte(), parte(dois=0.5), parte(dois=1)]
for _i, _P in enumerate(POSES): _m = _P[[j for j in usados if _P[j, 2] > _P[usados, 2].max() - 0.05]].mean(0); print("mao", _i, _m.round(3))
exec(_b)

"""Esfera "cogente" (usuário, 27/12): o mesmo homem de estátua de homem-que-escolhe.py, agora como PARTE do negócio, puxando a corrente.
"Movimento mais natural, inclusive da pegada das mãos" (usuário): pés plantados no chão, punhos fechados em volta da corrente (uma mão adiante da outra),
e o corpo que senta para trás com o peso. Formas, de 0 (segurando) a 4 (toda a força): 0 · 0,25 · 0,5 · 0,75 · 1. No fim escreve onde a corrente passa em cada mão (vai para PEGA, em esferas.ts).
uso: python3 scripts/duas-partes.py <makehuman/makehuman/data> public/galerias/salas/duas-partes.glb"""
from pathlib import Path
_a, _b = Path(__file__).with_name("homem-que-escolhe.py").read_text().split("POSES = [passo(None)] + [passo(k / 8) for k in range(8)]\n"); exec(_a)
un = lambda v: np.array(v, float) / np.linalg.norm(v)
def monta(mira, certo):
    """Como posa(), mas "certo" dá o giro inteiro do osso (mão e pé não podem rolar)."""
    R, O = {}, {}
    def faz(n):
        if n in R: return
        b = ossos[n]; h, t = J[b["head"]], J[b["tail"]]
        if b["parent"] is None: Rp, o = np.eye(3), h
        else: faz(b["parent"]); p = b["parent"]; Rp = R[p]; o = O[p] + Rp @ (h - J[ossos[p]["head"]])
        R[n], O[n] = (certo[n] if n in certo else gira(Rp @ (t - h), np.array(mira[n], float)) @ Rp if n in mira else Rp), o
    for n in nomes: faz(n)
    return R, O
def pele(R, O):
    P = np.zeros_like(V)
    for i, n in enumerate(nomes):
        k = np.nonzero(W[:, i])[0]
        if len(k): P[k] += W[k, i:i + 1] * ((V[k] - J[ossos[n]["head"]]) @ R[n].T + O[n])
    return P
cab = lambda n: J[ossos[n]["head"]]; rabo = lambda n: J[ossos[n]["tail"]]
def junta(H, T, l1, l2, polo):
    """Coxa e perna, ou braço e antebraço: as duas direções para a ponta chegar em T."""
    d = T - H; L = min(np.linalg.norm(d), (l1 + l2) * 0.995); d = un(d); p = un(polo - d * (polo @ d)); a = np.arccos(np.clip((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)); j = d * np.cos(a) + p * np.sin(a); return j, un(d * L - j * l1)
suv = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); mix = lambda a, b, k: np.array(a) * (1 - k) + np.array(b) * k
eixoZ = lambda a: eixo((0, 1, 0), a); LADOS = (("L", 1), ("R", -1)); PES = {"L": ((0.12, 0.27), 12), "R": ((-0.15, -0.21), -38)}; ALTO_PE = cab("foot.L")[1]; PISO = np.array((0, V[usados, 1].min(), 0))
def parte(q):
    a, f = suv(0, 0.5, q), suv(0.3, 1, q) # a: recolhe a folga; f: senta para trás com o peso
    d = mix((0, -0.035, 0.0), (0, -0.075, -0.09), a) + mix((0, 0, 0), (0, -0.125, -0.2), f); inc = 2 + 5 * a + 19 * f; mira, certo = {}, {}
    for n in ("spine05", "spine04", "spine03", "spine02", "spine01"): v = rabo(n) - cab(n); certo[n] = eixo((1, 0, 0), -inc * {"5": 0.3, "4": 0.55, "3": 0.8, "2": 1, "1": 0.95}[n[-1]]) @ eixo((0, 1, 0), -7 * a - 5 * f)
    mira |= {"neck01": (0, 0.97, 0.12 + 0.06 * f), "head": (0, 0.98, 0.17 - 0.12 * f)}
    maos = {"L": mix((0.012, 1.0, 0.415), (0.012, 1.05, 0.15), a) + f * np.array((0, 0.0, -0.05)), "R": mix((-0.012, 0.975, 0.225), (-0.012, 1.04, -0.05), a) + f * np.array((0, 0.0, -0.05))}
    maos = {l: m + PISO for l, m in maos.items()}; pega = {}
    for l, sx in LADOS: # mão por baixo e por fora da corrente, palma para dentro e para cima; os dedos passam por cima e o polegar fecha
        w, m0 = cab(f"wrist.{l}"), cab(f"finger3-1.{l}"); f0 = un(m0 - w); t0 = cab(f"finger2-1.{l}") - cab(f"finger5-1.{l}"); t0 = un(t0 - f0 * (t0 @ f0)); n0 = np.cross(f0, t0); n0 = n0 if n0[1] < 0 else -n0
        f1 = un((-0.74 * sx, -0.12, 0.62)); n1 = np.array((-0.34 * sx, 0.94, 0.0)); n1 = un(n1 - f1 * (n1 @ f1)); t1 = np.cross(f1, n1) * np.sign(np.cross(f0, n0) @ t0) # t1: do mindinho para o indicador, rumo ao cadeado
        M = np.stack([f1, n1, t1], 1) @ np.stack([f0, n0, t0], 1).T; certo[f"wrist.{l}"] = M; volta = un(un(np.cross(f1, n1)) + np.sign(np.cross(f1, n1)[2]) * np.array((0, 0, 0.7)))
        for i in range(2, 6):
            for k, g0 in ((1, 52), (2, 132), (3, 192)): certo[f"finger{i}-{k}.{l}"] = eixo(volta, g0) @ M
        for k, v in ((1, 0.7 * n1 + 0.4 * t1 + 0.45 * f1), (2, 0.45 * n1 + 0.8 * f1 - 0.35 * t1), (3, 0.55 * f1 - 0.85 * t1 - 0.12 * n1)): n = f"finger1-{k}.{l}"; certo[n] = gira(M @ un(rabo(n) - cab(n)), un(v)) @ M
        pega[l] = f1 * np.linalg.norm(m0 - w) * 0.72 + n1 * 0.024 # do punho até o meio do que ela segura
    R, O = monta(mira, certo)
    for l, sx in LADOS:
        (px, pz), giro = PES[l]; certo[f"foot.{l}"] = eixoZ(giro); certo[f"toe1-1.{l}"] = eixoZ(giro)
        n1, n2 = f"upperleg01.{l}", f"lowerleg01.{l}"; j, k = junta(O[n1], np.array((px, ALTO_PE, pz)) - d, np.linalg.norm(rabo(n1) - cab(n1)) + np.linalg.norm(rabo(f"upperleg02.{l}") - cab(f"upperleg02.{l}")), np.linalg.norm(rabo(n2) - cab(n2)) + np.linalg.norm(rabo(f"lowerleg02.{l}") - cab(f"lowerleg02.{l}")), eixoZ(giro * 0.8) @ np.array((0, 0, 1.0)))
        for o in ("upperleg01", "upperleg02"): mira[f"{o}.{l}"] = j
        for o in ("lowerleg01", "lowerleg02"): mira[f"{o}.{l}"] = k
        n1, n2 = f"upperarm01.{l}", f"lowerarm01.{l}"; alvo_ = maos[l] - pega[l] - d; j, k = junta(O[n1], alvo_, np.linalg.norm(cab(n2) - cab(n1)), np.linalg.norm(cab(f"wrist.{l}") - cab(n2)), np.array((0.6 * sx, -0.9, -0.2)))
        for o in ("upperarm01", "upperarm02"): mira[f"{o}.{l}"] = j
        for o in ("lowerarm01", "lowerarm02"): mira[f"{o}.{l}"] = k
    R, O = monta(mira, certo); P = pele(R, O) + d; base = P[usados, 1].min(); P[:, 1] -= base
    print("pega", q, [[round(float(x), 3) for x in O[f"wrist.{l}"] + pega[l] + d - np.array((0, base, 0))] for l in "LR"], "faltou", [round(float(np.linalg.norm(O[f"wrist.{l}"] + pega[l] + d - maos[l])), 3) for l in "LR"], "pe", [[round(float(x), 3) for x in O[f"foot.{l}"] + d] for l in "LR"]); return P
POSES = [parte(q) for q in (0, 0.25, 0.5, 0.75, 1)]
if len(sys.argv) > 3: # só olhar as poses, sem fazer a malha
    np.savez(sys.argv[3], P=np.stack(POSES), F=np.array([f for f in F if len(f) == 4])); sys.exit()
exec(_b.replace("13000 /", "20000 /"))

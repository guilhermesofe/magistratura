# RETOQUE DO GATO PRETO na malha já convertida (usuário, 30/12).
#   python3 scripts/gato-retoque.py ENTRADA.bicho SAIDA.bicho [anca_deitado] [anca_sentado] [sobe] [mao]
# 1) MÃOS IGUAIS ("padronizar", "tamanhos diferentes das mãozinhas"): a perna da frente de um lado saiu ~1 cm mais fina de frente para trás (mesma largura). Engrossa essa, em todos os quadros; a sola não desce.
# 2) ANCA CHEIA ("a parte de trás fica reta e sem carne"): nas fotos de gatos deitados e sentados a coxa dobrada faz um volume redondo. Só nos quadros deitado/sentado; andar, escada e pulo não mudam.
# 3) UMA PATA NÃO ENTRA NA OUTRA ("dois corpos não ocupam o mesmo espaço"): em cada quadro mede quanto uma passa para dentro da outra e afasta as duas para os lados até só encostarem.
# 4) BARRIGA SEM MANCHA: o pedaço rosado do desenho que aparece sentado vira pelo claro.
# 5) LOMBO CURVO no deitado ("tem partes que deveria estar mais arredondada e está muito reta"): as costas do pãozinho saíam numa linha reta.
# 6) PONTA DA ORELHA: saía cortada reta; afina um pouco. (A cor de dentro é pintada pelo app, em companheiro.ts.)
# Roda UMA vez só (marca no cabeçalho). O movimento dos clipes não muda, só a grossura.
import struct, json, math, sys, io
from PIL import Image
ent, sai, *f = sys.argv[1:]; DEITADO, SENTADO = (float(f[0]) if f else 0.05), (float(f[1]) if len(f) > 1 else 0.028); MAO = float(f[3]) if len(f) > 3 else 0.0056
b = open(ent, 'rb').read(); h = struct.unpack('<I', b[:4])[0]; m = json.loads(b[4:4 + h]); n, q, t = m['n'], m['q'], m['tri']; o = 4 + h
if 'retoque' in m: sys.exit('este arquivo já foi retocado')
D = list(struct.unpack('<%dh' % (n * q * 4), b[o:o + n * q * 8])); resto = b[o + n * q * 8:]; I = struct.unpack('<%dH' % (t * 3), resto[n * 4:n * 4 + t * 6])
chave = {}; dono = [chave.setdefault(tuple(D[k * 4:k * 4 + 3]), k) for k in range(n)] # na emenda da foto, pontos no mesmo lugar andam juntos
base = [[D[k * 4 + i] / 8192 for i in range(3)] for k in range(n)]
liso = lambda a, c, x: (lambda u: u * u * (3 - 2 * u))(max(0, min(1, (x - a) / (c - a))))
def peso(p): # na pose em pé: em volta da coxa e da garupa; não pega pés, barriga, rabo nem peito
    d = math.sqrt(((p[0] + 0.27) / 0.19) ** 2 + ((p[1] - 0.33) / 0.17) ** 2 + ((abs(p[2]) - 0.075) / 0.16) ** 2)
    rabo = 1 - liso(-0.43, -0.37, p[0]) if abs(p[2]) < 0.04 and p[1] > 0.3 else 0
    return (1 - d * d) ** 2 * liso(0.13, 0.25, p[1]) * (1 - rabo) if d < 1 else 0
def topo(p): # o alto da garupa: sobe um pouco, para o lombo fazer a curva por cima da coxa
    d = math.sqrt(((p[0] + 0.25) / 0.2) ** 2 + ((p[1] - 0.45) / 0.14) ** 2)
    rabo = liso(-0.44, -0.36, p[0]) if p[1] > 0.3 else 1
    return (1 - d * d) ** 2 * rabo if d < 1 else 0
def lombo(p): # o alto das costas, do fim do pescoço à garupa: um arco
    u = (p[0] + 0.12) / 0.3
    return (1 - u * u) * liso(0.32, 0.46, p[1]) * (1 - liso(0.09, 0.16, abs(p[2]))) if abs(u) < 1 else 0
M_ = [lombo(base[dono[k]]) for k in range(n)]; LOMBO = 0.045
def alto_(p): # onde a linha das costas é alisada: sem bico no alto da garupa
    return liso(0.34, 0.42, p[1]) * liso(-0.42, -0.34, p[0]) * (1 - liso(0.08, 0.16, p[0])) * (1 - liso(0.09, 0.14, abs(p[2])))
A_ALTO = [alto_(base[dono[k]]) for k in range(n)]
viz = [set() for _ in range(n)]
for i in range(0, t * 3, 3):
    a_, c_, d_ = (dono[x] for x in I[i:i + 3])
    for x, y in ((a_, c_), (c_, d_), (d_, a_)): viz[x].add(y); viz[y].add(x)
W = [peso(base[dono[k]]) for k in range(n)]; C = [topo(base[dono[k]]) for k in range(n)]; SOBE = float(f[2]) if len(f) > 2 else 0.55; LADO = float(f[4]) if len(f) > 4 else 0.45
def normais(P):
    N = [[0.0, 0.0, 0.0] for _ in range(n)]
    for i in range(0, t * 3, 3):
        a, c, d = I[i:i + 3]; u = [P[c][e] - P[a][e] for e in range(3)]; v = [P[d][e] - P[a][e] for e in range(3)]; x = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])
        for k in (a, c, d):
            for e in range(3): N[dono[k]][e] += x[e]
    return N
def octa(v):
    s = sum(map(abs, v)) or 1; u, w = v[0] / s, v[1] / s
    if v[2] < 0: u, w = (1 - abs(w)) * (-1 if u < 0 else 1), (1 - abs(u)) * (-1 if w < 0 else 1)
    return int(math.floor((u * 0.5 + 0.5) * 255 + 0.5)) * 256 + int(math.floor((w * 0.5 + 0.5) * 255 + 0.5)) - 32768
def pernas(): # as duas pernas da frente: pedaços ligados abaixo do peito, na pose em pé
    pai = list(range(n))
    def raiz(a):
        while pai[a] != a: pai[a] = pai[pai[a]]; a = pai[a]
        return a
    for i in range(0, t * 3, 3):
        a, c, d = (dono[x] for x in I[i:i + 3])
        for x, y in ((a, c), (c, d), (d, a)):
            if base[x][1] < 0.16 and base[y][1] < 0.16: pai[raiz(x)] = raiz(y)
    G = {}
    for k in range(n):
        if base[dono[k]][1] < 0.16: G.setdefault(raiz(dono[k]), []).append(k)
    return sorted((g for g in sorted(G.values(), key=len, reverse=True)[:4] if base[g[0]][0] > 0), key=lambda g: sum(base[k][2] for k in g) / len(g))
def fundo(g): return max(base[k][0] for k in g if base[k][1] < 0.02) - min(base[k][0] for k in g if base[k][1] < 0.02)
duas = pernas(); assert len(duas) == 2; fina = min(duas, key=fundo); print('pata de cada perna, de frente para trás:', [round(fundo(g) * 100, 1) for g in duas])
F = [0.0] * n
for k in fina: F[k] = 1 - liso(0.09, 0.16, base[dono[k]][1])
for r in range(q): # as mãos: a perna fina engrossa de frente para trás (no plano do corpo, nunca para os lados), em todos os quadros
    P = [[D[(r * n + k) * 4 + i] / 8192 for i in range(3)] for k in range(n)]; N = normais(P); Q = [p[:] for p in P]
    for k in fina:
        v = N[dono[k]]; L = math.sqrt(sum(x * x for x in v)) or 1; w = F[k] * MAO
        Q[k][0] = P[k][0] + v[0] / L * w; Q[k][1] = P[k][1] + max(0.0, v[1] / L) * w
    NQ = normais(Q)
    for k in range(n):
        o_ = (r * n + k) * 4
        for e in range(3): D[o_ + e] = max(-32767, min(32767, int(math.floor(Q[k][e] * 8192 + 0.5))))
        D[o_ + 3] = octa(NQ[dono[k]])
# (trecho, quanto, sobe junto com o trecho: começa em pé)
for nome, A, rampa in (('pao', DEITADO, True), ('leao', DEITADO, True), ('rosca', DEITADO, False), ('senta', SENTADO, True), ('lava', SENTADO, False), ('patinha', SENTADO, False), ('sentapao', (DEITADO, SENTADO), False)):
    if nome not in m['trechos']: continue
    r0, nq = m['trechos'][nome]
    for j in range(nq):
        r = r0 + j; k_ = liso(0, 1, j / (nq - 1)) if rampa else 1; A_ = A[0] + (A[1] - A[0]) * j / (nq - 1) if isinstance(A, tuple) else A
        if k_ <= 0: continue
        P = [[D[(r * n + k) * 4 + i] / 8192 for i in range(3)] for k in range(n)]; N = normais(P)
        for _ in range(2): # normal alisada com os vizinhos: a anca incha redonda, sem pontas
            M2 = [v[:] for v in N]
            for i in range(0, t * 3, 3):
                a, c, d = (dono[x] for x in I[i:i + 3])
                for x, y in ((a, c), (c, d), (d, a), (c, a), (d, c), (a, d)):
                    for e in range(3): M2[x][e] += N[y][e] * 0.5
            N = M2
        Q = [p[:] for p in P]
        for k in range(n):
            w = W[k] * k_
            u_ = C[k] * k_
            Q[k][1] += A_ * SOBE * u_
            if w <= 0: continue
            v = N[dono[k]]; L = math.sqrt(sum(x * x for x in v)) or 1
            for e in range(3): Q[k][e] = P[k][e] + v[e] / L * A_ * w * (LADO if e == 2 else 1) # pouco para os lados: inchado para os lados a anca virava uma asa (usuário, 30/12)
            Q[k][1] = max(Q[k][1], min(P[k][1], 0.006)) # nunca entra no chão
        liga = k_ * (1 if nome in ('pao', 'leao', 'rosca') else 1 - j / (nq - 1) if nome == 'sentapao' else 0)
        for _ in range(8 if liga else 0): # primeiro tira o bico da garupa (só na altura: a largura fica)
            h = [Q[k][1] for k in range(n)]
            for k in range(n):
                o_k = dono[k]; w_ = A_ALTO[o_k] * liga
                if w_ > 0 and viz[o_k]: Q[k][1] += (sum(h[v] for v in viz[o_k]) / len(viz[o_k]) - h[o_k]) * 0.5 * w_
        for k in range(n): Q[k][1] += LOMBO * M_[k] * liga # depois faz o arco das costas
        NQ = normais(Q)
        for k in range(n):
            o_ = (r * n + k) * 4
            for e in range(3): D[o_ + e] = max(-32767, min(32767, int(math.floor(Q[k][e] * 8192 + 0.5))))
            D[o_ + 3] = octa(NQ[dono[k]])
# 6) as pontas das orelhas: o alto de cada uma se junta em volta do próprio eixo, em todos os quadros
orelha = [[k for k in range(n) if base[dono[k]][0] > 0.3 and base[dono[k]][2] * s_ > 0.03 and base[dono[k]][1] > 0.495] for s_ in (-1, 1)]
media_ = lambda P, l: [sum(P[k][e] for k in l) / len(l) for e in range(3)]
for r in range(q):
    P = [[D[(r * n + k) * 4 + i] / 8192 for i in range(3)] for k in range(n)]; Q = [p[:] for p in P]
    for G in orelha:
        ponta, pe_ = media_(P, [k for k in G if base[dono[k]][1] > 0.53]), media_(P, [k for k in G if base[dono[k]][1] < 0.512])
        a = [ponta[e] - pe_[e] for e in range(3)]; L = math.sqrt(sum(x * x for x in a)); a = [x / L for x in a]
        for k in G:
            d_ = [P[k][e] - ponta[e] for e in range(3)]; t_ = sum(d_[e] * a[e] for e in range(3)); w = 0.32 * liso(0.497, 0.54, base[dono[k]][1])
            for e in range(3): Q[k][e] = P[k][e] - (d_[e] - t_ * a[e]) * w
        topo_ = [k for k in G if base[dono[k]][1] > 0.522]; lado_ = {}
        for k in topo_:
            d_ = [Q[k][e] - ponta[e] for e in range(3)]; t_ = sum(d_[e] * a[e] for e in range(3)); lado_[k] = math.sqrt(sum((d_[e] - t_ * a[e]) ** 2 for e in range(3)))
        maior_ = max(lado_.values()) or 1
        for k in topo_: # os cantos do alto descem: a ponta fica redonda, não cortada reta
            desce = 0.012 * (lado_[k] / maior_) ** 2
            for e in range(3): Q[k][e] -= a[e] * desce
    NQ = normais(Q)
    for G in orelha:
        for k in G:
            o_ = (r * n + k) * 4
            for e in range(3): D[o_ + e] = max(-32767, min(32767, int(math.floor(Q[k][e] * 8192 + 0.5))))
            D[o_ + 3] = octa(NQ[dono[k]])
# 3) separa as patas
CEL = 0.004
def quatro(corte): # os quatro pedaços de perna abaixo do corte, na pose em pé
    pai = list(range(n))
    def raiz(a):
        while pai[a] != a: pai[a] = pai[pai[a]]; a = pai[a]
        return a
    for i in range(0, t * 3, 3):
        a, c, d = (dono[x] for x in I[i:i + 3])
        for x, y in ((a, c), (c, d), (d, a)):
            if base[x][1] < corte and base[y][1] < corte: pai[raiz(x)] = raiz(y)
    G = {}
    for k in range(n):
        if base[dono[k]][1] < corte: G.setdefault(raiz(dono[k]), []).append(k)
    g4 = sorted(G.values(), key=len, reverse=True)[:4]; z_ = lambda g: sum(base[k][2] for k in g) / len(g)
    return [sorted((g for g in g4 if (base[g[0]][0] > 0) == frente), key=z_) for frente in (True, False)]
def mapa(P, T, menor): # de lado: para cada pontinho (x, y), até onde a perna vai em z
    M = {}
    for a_, c_, d_ in T:
        a, c, d = P[a_], P[c_], P[d_]; L = max(math.dist(a[:2], c[:2]), math.dist(a[:2], d[:2]), math.dist(c[:2], d[:2])); N_ = max(1, int(L / CEL * 1.5))
        for i in range(N_ + 1):
            for j in range(N_ + 1 - i):
                u, v = i / N_, j / N_; x, y, z = (a[e] + (c[e] - a[e]) * u + (d[e] - a[e]) * v for e in range(3)); k = (int(x / CEL), int(y / CEL)); w = M.get(k)
                if w is None or (z < w if menor else z > w): M[k] = z
    return M
def entra(P, TA, TB): # quanto a perna A (lado -z) passa para dentro da B (lado +z)
    A, B = mapa(P, TA, False), mapa(P, TB, True); v = sorted(A[k] - B[k] for k in A.keys() & B.keys() if A[k] > B[k]); return v[int(len(v) * 0.98)] if len(v) > 4 else 0.0
pares = []
for i_, (A, B) in enumerate(quatro(0.16)):
    baixo = quatro(0.085)[i_]; T = [[(I[i], I[i + 1], I[i + 2]) for i in range(0, t * 3, 3) if I[i] in S and I[i + 1] in S and I[i + 2] in S] for S in (set(A), set(B))]
    y0, y1 = (0.09, 0.19) if i_ == 0 else (0.09, 0.22); w = [{k: 1 - liso(y0, y1, base[dono[k]][1]) for k in G} for G in (A, B)]; pares.append((T, w))
maior = 0.0; TETO = 0.04
for r in range(q):
    P = [[D[(r * n + k) * 4 + i] / 8192 for i in range(3)] for k in range(n)]; Q = [p[:] for p in P]; mexeu = False
    for T, w in pares:
        meio = lambda lado: (lambda g: sum(Q[k][2] for k in g) / len(g))([k for k in lado if base[dono[k]][1] > 0.11] or list(lado)) # pelo ombro/quadril: de barriga para cima as pernas trocam de lado
        ordem = 1 if meio(w[0]) <= meio(w[1]) else -1
        for _ in range(4):
            s_ = entra(Q, T[0], T[1]) if ordem > 0 else entra(Q, T[1], T[0])
            if s_ <= 0.0015: break
            mexeu = True; maior = max(maior, s_); passo = min(s_ / 2 + 0.0006, TETO)
            for sinal, lado in ((-1, w[0]), (1, w[1])):
                for k, p_ in lado.items(): Q[k][2] += sinal * ordem * passo * p_
    if not mexeu: continue
    NQ = normais(Q)
    for k in range(n):
        o_ = (r * n + k) * 4
        D[o_ + 2] = max(-32767, min(32767, int(math.floor(Q[k][2] * 8192 + 0.5)))); D[o_ + 3] = octa(NQ[dono[k]])
print('patas separadas; o máximo que uma entrava na outra (cm do modelo):', round(maior * 100, 1))
# 4) sentado, a barriga mostrava um pedaço rosado do desenho (virava uma mancha escura entre as patas): vira pelo claro, só nesses retalhos da foto
o_ = len(resto) - 1; ini = n * 4 + t * 6; ini += (4 - (t * 6) % 4) % 4
foto = Image.open(io.BytesIO(resto[ini:])).convert('RGB'); W_, H_ = foto.size; px = foto.load()
for u0, v0, u1, v1 in ((0.312, 0.392, 0.366, 0.474), (0.096, 0.296, 0.152, 0.330), (0.349, 0.296, 0.386, 0.330)):
    for y in range(int(v0 * H_), int(v1 * H_)):
        for x in range(int(u0 * W_), int(u1 * W_)):
            r_, g_, b_ = px[x, y]
            if r_ > g_ + 6: c = min(255, int((r_ + g_ + b_) / 3 * 1.3)); px[x, y] = (c, c, c)
for u0, u1 in ((0.012, 0.082), (0.126, 0.196)): # borda e ponta das orelhas: pelo preto (vinham cinza-claro, como um risco branco)
    for y in range(int(0.31 * H_), int(0.385 * H_)):
        for x in range(int(u0 * W_), int(u1 * W_)):
            r_, g_, b_ = px[x, y]
            ponta_ = max(0.0, min(1.0, (0.350 * H_ - y) / (0.012 * H_)))
            clara = 1.0 if r_ <= g_ + 12 and (r_ + g_ + b_) / 3 > 45 else 0.0
            u = max(ponta_, clara)
            if u: px[x, y] = tuple(int(round(c * (1 - u) + d * u)) for c, d in zip((r_, g_, b_), (24, 20, 19)))
saida = io.BytesIO(); foto.save(saida, 'WEBP', quality=90, method=6); resto = resto[:ini] + saida.getvalue()
m['retoque'] = [DEITADO, SENTADO, SOBE, MAO]; cab = json.dumps(m, separators=(',', ':')).encode(); cab += b' ' * ((4 - len(cab) % 4) % 4)
open(sai, 'wb').write(struct.pack('<I', len(cab)) + cab + struct.pack('<%dh' % len(D), *D) + resto)
print('retoque:', sai, 'anca', sum(w > 0 or c > 0 for w, c in zip(W, C)), 'pontos; mão', sum(w > 0 for w in F))

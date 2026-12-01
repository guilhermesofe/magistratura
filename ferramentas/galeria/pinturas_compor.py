# Compõe as pinturas em alta sobre as vistas do escaneamento (vistas_teto.py): para cada foto, acha por SIFT a vista que melhor
# casa, encaixa por homografia só onde os pontos conferem, iguala a cor (LAB) e cola com borda suave.
# Gera comp-<nome>.jpg, mask-<nome>.png, ver-<nome>.jpg (antes|depois) e pinturas.json, lidos por pinturas.py no Blender.
# uso (da raiz do projeto): python ferramentas/galeria/pinturas_compor.py [nome ...]   (sem nomes: todas)
import cv2, numpy as np, json, sys, os
W = 'acervo/galerias/constitucional/trabalho/'; P = 'public/modelos/obras/pavilhao-2/cornija/'
FONTES = {                                    # nome: (foto, vistas candidatas)
    'primavera': ('primavera-callet-frente-inteira-2000.jpg', 'lado_'),
    'primavera_b': ('primavera-frente-famas-inteiras-1500.jpg', ('lado_oeste_-7.4',)),   # parte esquerda, na vista vizinha
    'primavera_anjo': ('primavera-callet-frente-inteira-2000.jpg', ('lado_oeste_-7.4',)),   # anjinho inteiro
    'primavera_aguia': ('primavera-famas-1600.jpg', ('lado_oeste_-7.4',)),   # cabeça da águia inteira
    'primavera_moldura': ('primavera-callet-frente-inteira-2000.jpg', ('lado_oeste_-7.4',)),   # moldura e mármores com cor natural
    'primavera_esq': ('primavera-callet-frente-inteira-2000.jpg', ('lado_oeste_-7.4',)),   # faixa à esquerda (falha do escaneamento)
    'primavera_famas': ('primavera-famas-1600.jpg', ('lado_oeste_-7.4',)),   # Famas inteiras (braço e cabeça)
    'primavera_braco': ('fama-esq-braco-erguido.png', ('lado_oeste_-7.4',)),   # cabeça e braço erguido da Fama esquerda
    'primavera_famas_d': ('primavera-famas-1600.jpg', ('lado_oeste_-7.4',)),   # Fama direita
    'primavera_fama_g': ('fama-esq-inteira-gemini.jpg', ('lado_oeste_-7.4',)),   # Fama esquerda inteira (feita pelo usuário no Gemini)
    'primavera_pe': ('fama-esq-pe-faixa-ref.jpg', ('lado_oeste_-7.4',)),   # pé e faixa de baixo (imagem do usuário)
    'outono':    ('outono-frente-2000-b.jpg', ('lado_oeste_+1.6',)),   # base larga: cobre o entorno (cantos, laterais de cima)
    'outono_canto': ("Detail_of_the_Galerie_d'Apollon_(24).jpg", ('lado_oeste_+1.6',)),   # canto de cima à direita (foto de baixo, 3714 px)
    'outono_larga': ("Detail_of_the_Galerie_d'Apollon_(24).jpg", ('lado_oeste_+1.6',)),   # foto de baixo larga: entorno (laterais) onde só havia escaneamento
    'outono_blarga': ("Detail_of_the_Galerie_d'Apollon_(24).jpg", ('lado_oeste_-1.4',)),
    'outono_bfama': ("Detail_of_the_Galerie_d'Apollon_(24).jpg", ('lado_oeste_-1.4',)),   # Fama da esquerda inteira por cima (pé não duplica)
    'outono_c':  ('outono-cromo-frente-inteira.jpg', ('lado_oeste_+1.6',)),   # cromo por cima: pintura, moldura, Famas
    'outono_b':  ('outono-frente-2000-b.jpg', ('lado_oeste_-1.4',)),
    'outono_bc': ('outono-cromo-frente-inteira.jpg', ('lado_oeste_-1.4',)),
    'outono_topo_a': ('3579473663_192ffd9154_o.jpg', ('lado_oeste_+1.6',)),   # faixa de cima na outra vista (águia inteira)
    'outono_topo': ('3579473663_192ffd9154_o.jpg', ('lado_oeste_-1.4',)),   # faixa de cima e Fama esquerda (foto de 2592 px)
    'verao':     ('verao-durameau-frente-musas-2000.jpg', ('lado_leste_+1.6',)),
    'verao_b':   ('verao-durameau-frente-musas-2000.jpg', ('lado_leste_-1.4',)),   # a pintura passa da borda da vista: a outra parte
    'inverno':   ('inverno-eolo-frente-musas-hd-2000.jpg', 'lado_'),
    'cibele':    ('cibele-inteira-1500.jpg', ('baixo_-10.4', 'ponta_sul')),
}
CORTE = {   # na foto: retângulo da pintura até a borda de fora da moldura e, embaixo, até a divisão (friso de pérolas)
    'verao': (100, 170, 1860, 1215), 'verao_b': (100, 170, 1995, 1215), 'outono': [(0, 0, 1955, 1180)], 'outono_b': [(45, 0, 2000, 1180)], 'outono_canto': [(1900, 250, 3400, 900)], 'outono_bfama': [(450, 350, 1150, 1050)], 'outono_larga': [(90, 90, 3620, 2400)], 'outono_blarga': [(90, 90, 3620, 2400)], 'outono_c': [(20, 290, 1440, 1060), (20, 0, 1200, 290)], 'outono_bc': [(20, 290, 1440, 1060), (20, 0, 1200, 290)], 'outono_topo': [(0, 0, 2592, 300)], 'outono_topo_a': [(0, 0, 2592, 300)], 'outono_fama': [(0, 0, 500, 270)], 'inverno': (70, 85, 1890, 1085),
    'cibele': (90, 100, 1395, 1240), 'primavera_b': (0, 0, 1500, 1022), 'primavera_moldura': (0, 0, 1, 1), 'primavera_anjo': (30, 900, 320, 1185), 'primavera_braco': [(150, 0, 275, 115)], 'primavera_fama_g': [(0, 0, 1500, 1120)], 'primavera_pe': [(230, 840, 1000, 1120), [(820, 640), (1691, 640), (1691, 930), (1610, 1040), (1500, 1170), (1360, 1280), (1190, 1375), (1080, 1423), (820, 1423)]], 'primavera_famas': [(0, 0, 360, 300)], 'primavera_famas_d': [(1240, 0, 1600, 320)], 'primavera_esq': [(95, 340, 215, 760), (0, 340, 120, 650)], 'primavera_aguia': (700, 0, 1000, 150)}
POS = set(); ORDEM_1 = {'primavera_b': 'primavera_moldura'}   # 1ª camada fora da tela zera a cobertura
EXCLUI = {}
ZONA = {'outono_blarga': (1600, 930, 2120, 1320), 'outono_larga': [(1062, 850, 1600, 2100), (820, 850, 1062, 1215)]}
FORA = {'outono_larga': ['outono', 'outono_c', 'outono_canto'], 'outono_blarga': ['outono_b', 'outono_bc']}
TIRAV = {'outono_blarga': [(1250, 900, 1800, 1182)]}   # painel do troféu: uma fonte só (a foto não cobre ele inteiro)
CLIP = {'outono_bfama': (1640, 930, 2090, 1300), 'outono_canto': (700, 820, 1400, 1250)}   # limite na vista (a foto de baixo extrapolava sobre a pintura)
SO_JUNTA = set()
FLUXO = {}
JUNTA = {'outono_bfama', 'outono_larga', 'outono_canto', 'outono_b', 'outono_c', 'outono_bc', 'outono_topo', 'outono_topo_a'}
POLI = {'outono_bfama', 'outono_larga', 'outono_blarga', 'outono_canto', 'verao', 'verao_b', 'outono_b', 'outono_c', 'outono_bc', 'outono_topo', 'outono_topo_a'}
TIRA = {}   # Fama esquerda sai da moldura (vem deslocada de outra foto)
DESLOC = {}
LOCAL = {'outono_fama': None, 'primavera_fama_g': [(440, 0, 1100, 700)],  }   # None: os recortes de CORTE; afim: pode esmagar/subir
SO_TELA = {'primavera_b'}
SO_MARMORE = {'outono_fama', 'primavera_fama_g', 'primavera_famas_d', 'primavera_anjo', 'primavera_famas', 'primavera_braco'}
FUNDO = {'primavera_fama_g': [(440, 0, 1000, 250)]}
SUAVE = {'outono_bfama', 'outono_larga', 'outono_blarga', 'outono_canto', 'outono_c', 'outono_bc', 'primavera_pe', 'outono_topo', 'outono_topo_a'}                       # cor igualada só globalmente (sem manchas)
CHEIA = {'primavera_fama_g'}
ESC_TODAS = {'primavera_fama_g', 'primavera_famas', 'primavera_famas_d'}
MUSAS = {'primavera_moldura': [(560, 1185), (560, 820), (720, 790), (900, 840), (1080, 840), (1180, 900), (1300, 860),
    (1380, 880), (1390, 1060), (1640, 1140), (1640, 1185)]}
FORA_DA_TELA = {'primavera_moldura': ([(300, 420), (360, 410), (450, 360), (540, 300), (575, 282), (1520, 282), (1560, 300),
    (1650, 360), (1760, 410), (1830, 420), (1830, 1045), (300, 1045)], (560, 860, 1620, 1185), 1300)}
SOBRE = {'outono_bfama': 'outono_b', 'outono_larga': 'outono', 'outono_blarga': 'outono_b', 'outono_canto': 'outono', 'outono_c': 'outono', 'outono_bc': 'outono_b', 'outono_topo_a': 'outono', 'outono_topo': 'outono_b', 'primavera_pe': 'primavera_b', 'primavera_fama_g': 'primavera_b', 'primavera_famas_d': 'primavera_b', 'primavera_braco': 'primavera_b', 'primavera_moldura': 'primavera_b', 'primavera_famas': 'primavera_b', 'primavera_esq': 'primavera_b', 'primavera_anjo': 'primavera_b', 'primavera_aguia': 'primavera_b'}
ESCULT = {'primavera_moldura': (560, 780, 1640, 1185)}   # faixa das Musas e harpa sobre a tela
TELA = {'outono_bfama': (0, 0, 1, 1), 'outono_larga': (0, 0, 1, 1), 'outono_blarga': (0, 0, 1, 1), 'outono_canto': (0, 0, 1, 1), 'outono_c': (0, 0, 1, 1), 'outono_bc': (0, 0, 1, 1), 'outono_topo_a': (0, 0, 1, 1), 'outono_topo': (0, 0, 1, 1), 'outono_fama': (0, 0, 1, 1), 'primavera_pe': (0, 0, 1, 1), 'primavera_fama_g': (0, 0, 1, 1), 'primavera_famas_d': (0, 0, 1, 1), 'primavera_braco': (0, 0, 1, 1), 'primavera_famas': (0, 0, 1, 1), 'primavera_esq': (0, 0, 1, 1), 'primavera_esq': (0, 0, 1, 1), 'primavera_moldura': [(300, 420), (360, 410), (450, 360), (540, 300), (575, 282), (1520, 282), (1560, 300),
    (1650, 360), (1760, 410), (1830, 420), (1830, 1045), (300, 1045)], 'primavera_anjo': (0, 0, 1, 1), 'primavera_aguia': (0, 0, 1, 1), 'primavera_b': [(95, 330), (150, 325), (230, 290), (330, 225), (370, 212), (1150, 212), (1190, 225), (1290, 290), (1370, 325), (1415, 330), (1415, 875), (95, 875)]}   # retângulo da tela pintada na foto
PONTE = {'outono_bfama': 'outono-taraval-frente-musas-2000.jpg', 'outono_larga': 'outono-taraval-frente-musas-2000.jpg', 'outono_blarga': 'outono-taraval-frente-musas-2000.jpg', 'outono_canto': 'outono-taraval-frente-musas-2000.jpg', 'outono': 'outono-taraval-frente-musas-2000.jpg', 'outono_b': 'outono-taraval-frente-musas-2000.jpg', 'outono_c': 'outono-taraval-frente-musas-2000.jpg', 'outono_bc': 'outono-taraval-frente-musas-2000.jpg', 'outono_topo_a': 'outono-taraval-frente-musas-2000.jpg', 'outono_topo': 'outono-taraval-frente-musas-2000.jpg', 'primavera_pe': 'primavera-famas-1600.jpg', 'primavera_fama_g': 'primavera-famas-1600.jpg', 'primavera_famas_d': 'primavera-callet-frente-inteira-2000.jpg', 'primavera_braco': 'primavera-famas-1600.jpg', 'primavera_famas': 'primavera-callet-frente-inteira-2000.jpg', 'primavera_aguia': 'primavera-callet-frente-inteira-2000.jpg', 'primavera_b': 'primavera-callet-frente-inteira-2000.jpg'}
TUDO = {'primavera', 'primavera_b'}                          # pinturas onde a foto cobre o rasgo do escaneamento
VISTAS = [v['nome'] for v in json.load(open(W + 'vistas/vistas.json'))]
sift = cv2.SIFT_create(20000); bf = cv2.BFMatcher()
_cache = {}
def vista(vn):
    if vn not in _cache:
        v = cv2.imread(W + f'vistas/{vn}.png', cv2.IMREAD_UNCHANGED); vb = v[..., :3]; va = v[..., 3] > 0
        k, d = sift.detectAndCompute(cv2.cvtColor(vb, cv2.COLOR_BGR2GRAY), va.astype(np.uint8) * 255)
        _cache[vn] = (vb, va, k, d)
    return _cache[vn]
def encaixe(s, ks, ds, vn):
    vb, va, k2, d2 = vista(vn)
    g = [a for a, b in bf.knnMatch(ds, d2, k=2) if a.distance < 0.75 * b.distance]
    if len(g) < 30: return None
    A = np.float32([ks[x.queryIdx].pt for x in g]); B = np.float32([k2[x.trainIdx].pt for x in g])
    H, inl = cv2.findHomography(A, B, cv2.RANSAC, 5.0)
    return (int(inl.sum()), H, B[inl.ravel() > 0]) if H is not None else None
pj = W + 'pinturas.json'
out = {j['nome']: j for j in json.load(open(pj))} if os.path.exists(pj) else {}
for nome in (sys.argv[1:] or FONTES):
    f, cand = FONTES[nome]
    vs = [v for v in VISTAS if (v.startswith(cand) if isinstance(cand, str) else v in cand)]
    s = cv2.imdecode(np.fromfile(P + f, np.uint8), 1)
    ks, ds = sift.detectAndCompute(cv2.cvtColor(s, cv2.COLOR_BGR2GRAY), None)
    if nome in PONTE:                          # foto que não casa direto com o escaneamento: encaixa numa foto-ponte que casa
        pb = cv2.imdecode(np.fromfile(P + PONTE[nome], np.uint8), 1)
        kp, dp = sift.detectAndCompute(cv2.cvtColor(pb, cv2.COLOR_BGR2GRAY), None)
        g = [a for a, b in bf.knnMatch(ds, dp, k=2) if a.distance < 0.75 * b.distance]
        Hp, _ = cv2.findHomography(np.float32([ks[x.queryIdx].pt for x in g]), np.float32([kp[x.trainIdx].pt for x in g]), cv2.RANSAC, 4.0)
        res = []
        for vn in vs:
            r = encaixe(pb, kp, dp, vn)
            if r: res.append(((r[0], r[1] @ Hp, r[2]), vn))
    else:
        res = [(r, vn) for vn in vs if (r := encaixe(s, ks, ds, vn))]
    if not res: print(nome, 'não encaixou'); continue
    (n, H, pts), vn = max(res, key=lambda x: x[0][0])
    vb, va = vista(vn)[:2]; S = vb.shape[0]
    if nome in SOBRE:                          # compõe por cima do resultado de outra pintura
        vb = cv2.imread(W + f'comp-{SOBRE[nome]}.jpg')
    if nome in CORTE:                          # ajuste fino (ECC) da foto inteira sobre o escaneamento, em 1/4 da resolução
        q = 0.25; Sq = int(S * q); Q = np.diag([q, q, 1.0])
        w0 = cv2.warpPerspective(s, Q @ H, (Sq, Sq)); m0 = cv2.warpPerspective(np.full(s.shape[:2], 255, np.uint8), Q @ H, (Sq, Sq))
        m0 = (cv2.erode(m0, np.ones((15, 15))) > 0) & (cv2.resize(va.astype(np.uint8), (Sq, Sq)) > 0)
        def gs(im):                            # geometria: encaixa pelas linhas e contornos (gradiente), não pela cor
            g_ = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 1.5)
            return cv2.GaussianBlur(g_ - cv2.GaussianBlur(g_, (0, 0), 25), (0, 0), 1.5)   # realça linhas, tira a diferença de luz
        Wc = np.eye(3, dtype=np.float32)
        try:
            _, Wc = cv2.findTransformECC(gs(w0), gs(cv2.resize(vb, (Sq, Sq))), Wc, cv2.MOTION_HOMOGRAPHY,
                                         (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6), m0.astype(np.uint8), 5)
            H = np.linalg.inv(Q) @ Wc.astype(np.float64) @ Q @ H; print(nome, 'ECC ajustou', np.round(Wc[:2, 2] / q, 1))
        except cv2.error as e: print(nome, 'ECC falhou')
    if nome in DESLOC:                         # posição definida pela referência (braço erguido): desloca a camada
        H = np.array([[1, 0, DESLOC[nome][0]], [0, 1, DESLOC[nome][1]], [0, 0, 1.]]) @ H
    wp = cv2.warpPerspective(s, H, (S, S), flags=cv2.INTER_LANCZOS4)
    a = np.zeros((S, S), np.uint8); cv2.fillConvexPoly(a, cv2.convexHull(pts.astype(np.int32)), 255)   # só onde os pontos conferem
    if nome in CORTE:                         # escaneamento rasgado: a foto inteira cobre (até a borda da foto)
        cob = np.zeros(s.shape[:2], np.uint8)
        if nome in FORA_DA_TELA:                 # tudo menos a tela (moldura, esculturas, ornatos), com as Musas por cima
            pol, (ex0, ey0, ex1, ey1), ylim = FORA_DA_TELA[nome]
            cob[:ylim] = 255; cv2.fillPoly(cob, [np.int32(pol)], 0)
            cob[470:, :74] = 0                       # medalhão do mês fica com o escaneamento (evita duplicar)
            for (fx0, fy0, fx1, fy1) in TIRA.get(nome, []): cob[fy0:fy1, fx0:fx1] = 0   # figuras que vêm de outra camada
            cv2.fillPoly(cob, [np.int32(MUSAS[nome])], 255)   # Musas e harpa inteiras desta foto (uma cor só)
            tp_ = np.zeros_like(cob); cv2.fillPoly(tp_, [np.int32(pol)], 255)          # dentro da tela: só mármore quente
            hs2 = cv2.cvtColor(s, cv2.COLOR_BGR2HSV); lb2 = cv2.cvtColor(s, cv2.COLOR_BGR2LAB)[..., 2]
            mw_ = ((hs2[..., 2] > 100) & (hs2[..., 1] < 100) & (lb2 > 134)).astype(np.uint8)
            mw_ = cv2.morphologyEx(cv2.morphologyEx(mw_, cv2.MORPH_OPEN, np.ones((13, 13))), cv2.MORPH_CLOSE, np.ones((15, 15)))
            zz_ = np.zeros_like(cob, bool); zz_[840:1000, 1230:1420] = True   # só à direita da mão da Musa (céu)
            zz_[900:, :] = False                       # abaixo disso a camada da tela não cobre: cortar deixava preto
            cob[(tp_ > 0) & zz_] = 0                 # ali a pintura é só a do cromo (sem manchas claras)
            cv2.fillPoly(cob, [np.int32([(1322, 920), (1337, 920), (1345, 936), (1343, 960), (1333, 981), (1321, 1007), (1303, 1037),
                (1283, 1057), (1266, 1036), (1270, 1020), (1286, 1008), (1308, 983), (1312, 966), (1313, 934)])], 255)   # braço da Musa inteiro
            hsv = cv2.cvtColor(s, cv2.COLOR_BGR2HSV); mm = np.zeros_like(cob)
            mm[ey0:ey1, ex0:ex1] = ((hsv[ey0:ey1, ex0:ex1, 2] > 95) & (hsv[ey0:ey1, ex0:ex1, 1] < 95)).astype(np.uint8)
            mm = cv2.morphologyEx(cv2.morphologyEx(mm, cv2.MORPH_OPEN, np.ones((3, 3))), cv2.MORPH_CLOSE, np.ones((11, 11)))
        for it_ in ([] if nome in FORA_DA_TELA else (CORTE[nome] if isinstance(CORTE[nome], list) else [CORTE[nome]])):
            if np.isscalar(it_[0]): cob[it_[1]:it_[3], it_[0]:it_[2]] = 255
            else: cv2.fillPoly(cob, [np.int32(it_)], 255)
        if nome in SO_TELA:                     # só a tela pintada (a moldura vem de outra camada: uma fonte por parte)
            cob = np.zeros_like(cob); cv2.fillPoly(cob, [np.int32(TELA[nome])], 255); cob = cv2.dilate(cob, np.ones((15, 15)))   # só a tela; a moldura (cantos) vem da foto de 2000 px
        if nome in SO_MARMORE:                  # só a escultura (mármore), não a moldura em volta
            hs_ = cv2.cvtColor(s, cv2.COLOR_BGR2HSV); mm_ = ((hs_[..., 2] > 85) & (hs_[..., 1] < 90)).astype(np.uint8)
            mm_ = cv2.morphologyEx(cv2.morphologyEx(mm_, cv2.MORPH_OPEN, np.ones((5, 5))), cv2.MORPH_CLOSE, np.ones((15, 15)))
            n_, lb_, st_, _ = cv2.connectedComponentsWithStats(mm_ & (cob > 0))
            if nome in CHEIA:                    # silhueta inteira (sombras do braço incluídas), sem buracos
                mm_ = ((hs_[..., 2] > 95) & (hs_[..., 1] < 70)).astype(np.uint8) & (cob > 0)
                mm_ = cv2.morphologyEx(mm_, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21)))
                n_, lb_, st_, _ = cv2.connectedComponentsWithStats(mm_); mm_ = (lb_ == 1 + np.argmax(st_[1:, 4])).astype(np.uint8)
                ff = mm_.copy(); cv2.floodFill(ff, None, (0, 0), 1); mm_ = mm_ | (1 - ff)
                mm_ = cv2.morphologyEx(mm_, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
                mm_[950:, 1150:] = 0; mm_[975:, 280:] = 0; mm_[1000:, :] = 0                # não invade o canto da pintura
                for (gx0, gy0, gx1, gy1) in FUNDO.get(nome, []): mm_[gy0:gy1, gx0:gx1] = 1   # fundo em volta do braço (faixas, louros)
                n_, lb_, st_, _ = cv2.connectedComponentsWithStats(mm_)
            if n_ > 1 and nome in ESC_TODAS: cob = (np.isin(lb_, 1 + np.nonzero(st_[1:, 4] > 3000)[0]) * 255).astype(np.uint8)
            elif n_ > 1: cob = ((lb_ == 1 + np.argmax(st_[1:, 4])) * 255).astype(np.uint8)
        for (ex0_, ey0_, ex1_, ey1_) in EXCLUI.get(nome, []): cob[ey0_:ey1_, ex0_:ex1_] = 0   # fica o escaneamento (relevo que a foto não encaixa)
        a = (cv2.warpPerspective(cob, H, (S, S)) > 128).astype(np.uint8) * 255
    if nome in LOCAL:                          # esculturas em relevo: cada uma ajustada sozinha (rígido) sobre o escaneamento
        for (rx0, ry0, rx1, ry1) in (LOCAL[nome] or CORTE[nome]):
            q_ = cv2.perspectiveTransform(np.float32([[[rx0, ry0], [rx1, ry0], [rx1, ry1], [rx0, ry1]]]), H)[0]
            bx0, by0 = np.maximum(q_.min(0).astype(int) - 40, 0); bx1, by1 = np.minimum(q_.max(0).astype(int) + 40, S)
            hpf = lambda im: cv2.GaussianBlur(im, (0, 0), 1.5) - cv2.GaussianBlur(im, (0, 0), 15)
            tg = hpf(cv2.cvtColor(vb[by0:by1, bx0:bx1], cv2.COLOR_BGR2GRAY).astype(np.float32))
            ip = hpf(cv2.cvtColor(wp[by0:by1, bx0:bx1], cv2.COLOR_BGR2GRAY).astype(np.float32))
            try:
                _, Wl = cv2.findTransformECC(tg, ip, np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE if LOCAL[nome] else cv2.MOTION_EUCLIDEAN, (3, 300, 1e-6),
                                             (a[by0:by1, bx0:bx1] > 0).astype(np.uint8), 5)
                # aplica na camada inteira (não só na caixa: senão as bordas da caixa viram degraus)
                T_ = np.array([[1, 0, bx0], [0, 1, by0], [0, 0, 1.]]); Wg = (T_ @ np.vstack([Wl, [0, 0, 1]]) @ np.linalg.inv(T_))[:2].astype(np.float32)
                fl_ = cv2.INTER_LANCZOS4 | cv2.WARP_INVERSE_MAP
                wp = cv2.warpAffine(np.ascontiguousarray(wp), Wg, (S, S), flags=fl_, borderMode=cv2.BORDER_REPLICATE)
                a = cv2.warpAffine(np.ascontiguousarray(a), Wg, (S, S), flags=cv2.INTER_NEAREST | cv2.WARP_INVERSE_MAP)
                print(nome, 'ajuste local', np.round(Wl, 3).tolist(), 'giro', round(float(np.degrees(np.arctan2(Wl[1, 0], Wl[0, 0]))), 2))
            except cv2.error:                     # alternativa: procura escala e posição que melhor casam (correlação)
                tgn = cv2.normalize(tg, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8); mk_ = (a[by0:by1, bx0:bx1] > 0)
                ys_, xs_ = np.nonzero(mk_); ipc = ip[ys_.min():ys_.max(), xs_.min():xs_.max()]
                best = None
                for e_ in np.linspace(0.85, 1.25, 17):
                    t_ = cv2.normalize(cv2.resize(ipc, None, fx=e_, fy=e_), None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
                    if t_.shape[0] >= tgn.shape[0] or t_.shape[1] >= tgn.shape[1]: continue
                    r_ = cv2.matchTemplate(tgn, t_, cv2.TM_CCOEFF_NORMED); _, mv, _, ml = cv2.minMaxLoc(r_)
                    if best is None or mv > best[0]: best = (mv, e_, ml)
                if best:
                    mv, e_, ml = best; cx0, cy0 = bx0 + xs_.min(), by0 + ys_.min()
                    M = np.float32([[e_, 0, bx0 + ml[0] - e_ * cx0], [0, e_, by0 + ml[1] - e_ * cy0]])
                    wp = cv2.warpAffine(np.ascontiguousarray(wp), M, (S, S), flags=cv2.INTER_LANCZOS4)
                    a = cv2.warpAffine(np.ascontiguousarray(a), M, (S, S), flags=cv2.INTER_NEAREST)
                    print(nome, 'ajuste por correlação', round(mv, 2), 'escala', round(e_, 2), 'desloc', ml)
    if nome in POLI:                           # abóbada curva: corrige o resto com uma deformação suave (polinômio cúbico),
        hp = lambda im: cv2.normalize(cv2.GaussianBlur(im, (0, 0), 1.5) - cv2.GaussianBlur(im, (0, 0), 20), None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
        gv = hp(cv2.cvtColor(vb, cv2.COLOR_BGR2GRAY).astype(np.float32)); gw2 = hp(cv2.cvtColor(wp, cv2.COLOR_BGR2GRAY).astype(np.float32))
        fl = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(gv, gw2, None)
        tx = cv2.GaussianBlur(np.abs(cv2.Laplacian(gv.astype(np.float32), cv2.CV_32F)), (0, 0), 3)
        ok_ = (a > 0) & va & (tx > np.percentile(tx[(a > 0) & va], 70))
        ys_, xs_ = np.nonzero(ok_); sel = np.random.default_rng(0).choice(len(ys_), min(40000, len(ys_)), replace=False)
        ys_, xs_ = ys_[sel], xs_[sel]; X = xs_ / S; Y = ys_ / S
        base_ = lambda X, Y: np.stack([X ** i * Y ** j for i in range(4) for j in range(4 - i)], 1)
        A_ = base_(X, Y); co = []
        for ch in range(2):
            b_ = fl[ys_, xs_, ch]; m_ = np.ones(len(b_), bool)
            for _ in range(3):                    # robusto: tira os pontos que não conferem
                c_, *_ = np.linalg.lstsq(A_[m_], b_[m_], rcond=None); r_ = np.abs(A_ @ c_ - b_); m_ = r_ < max(3 * np.median(r_), 1.5)
            co.append(c_)
        gx, gy = np.meshgrid(np.arange(S, dtype=np.float32), np.arange(S, dtype=np.float32))
        B_ = base_(gx.ravel() / S, gy.ravel() / S).astype(np.float32)
        fx = (B_ @ co[0].astype(np.float32)).reshape(S, S); fy = (B_ @ co[1].astype(np.float32)).reshape(S, S)
        if nome in SO_JUNTA: fx = np.zeros_like(fx); fy = np.zeros_like(fy)   # sem polinômio (entortava), só a junção
        wp = cv2.remap(wp, gx + fx, gy + fy, cv2.INTER_LANCZOS4); a = cv2.remap(a, gx + fx, gy + fy, cv2.INTER_NEAREST)
        print(nome, 'polinômio: desloc. médio', round(float(np.abs(fx[ok_]).mean()), 1), round(float(np.abs(fy[ok_]).mean()), 1))
        if nome in FLUXO:                     # foto de baixo (paralaxe): alinha cada faixa à geometria reta do escaneamento
            gv2 = hp(cv2.cvtColor(vb, cv2.COLOR_BGR2GRAY).astype(np.float32)); gw3 = hp(cv2.cvtColor(wp, cv2.COLOR_BGR2GRAY).astype(np.float32))
            f3 = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(gv2, gw3, None)
            zx0, zy0, zx1, zy1 = FLUXO[nome]; bd = np.zeros((S, S), np.float32); bd[zy0:zy1, zx0:zx1] = 1; bd *= ((a > 0) & va)
            for ch in range(2): f3[..., ch] = cv2.GaussianBlur(f3[..., ch] * bd, (0, 0), 9) / (cv2.GaussianBlur(bd, (0, 0), 9) + 1e-3)
            f3 = np.clip(f3, -22, 22) * cv2.GaussianBlur(bd, (0, 0), 12)[..., None]
            wp = cv2.remap(wp, gx + f3[..., 0], gy + f3[..., 1], cv2.INTER_LANCZOS4)
            print(nome, 'fluxo nas faixas', round(float(np.abs(f3[bd > 0]).mean()), 1))
        if nome in JUNTA:                     # junção exata: na faixa junto à borda, segue o fluxo fino até casar com o que está embaixo
            gv2 = hp(cv2.cvtColor(vb, cv2.COLOR_BGR2GRAY).astype(np.float32)); gw3 = hp(cv2.cvtColor(wp, cv2.COLOR_BGR2GRAY).astype(np.float32))
            f2 = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(gv2, gw3, None)
            dt = cv2.distanceTransform((a > 0).astype(np.uint8), cv2.DIST_L2, 5)
            band = ((dt > 3) & (dt < 70) & va).astype(np.float32)
            for ch in range(2):
                f2[..., ch] = cv2.GaussianBlur(f2[..., ch] * band, (0, 0), 18) / (cv2.GaussianBlur(band, (0, 0), 18) + 1e-3)
            f2 = np.clip(f2, -25, 25) * np.clip(1 - dt / 160, 0, 1)[..., None]
            wp = cv2.remap(wp, gx + f2[..., 0], gy + f2[..., 1], cv2.INTER_LANCZOS4)
            print(nome, 'junção: ajuste médio na borda', round(float(np.abs(f2[band > 0]).mean()), 1))
    if False and nome in FORA_DA_TELA:         # (desligado: entorta as retas) fluxo denso (linhas/padrões) foto→escaneamento, suavizado, corrige o resto
        hp = lambda im: cv2.normalize(cv2.GaussianBlur(im, (0, 0), 1.2) - cv2.GaussianBlur(im, (0, 0), 20), None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
        gv = hp(cv2.cvtColor(vb, cv2.COLOR_BGR2GRAY).astype(np.float32)); gw2 = hp(cv2.cvtColor(wp, cv2.COLOR_BGR2GRAY).astype(np.float32))
        fl = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(gv, gw2, None)
        ok_ = (a > 0) & va
        for c in range(2):                     # só onde há escaneamento confiável; suaviza para não deformar as figuras
            f = np.where(ok_, fl[..., c], 0).astype(np.float32); w8 = ok_.astype(np.float32)
            fl[..., c] = cv2.GaussianBlur(f, (0, 0), 35) / (cv2.GaussianBlur(w8, (0, 0), 35) + 1e-3)
        fl = np.clip(fl, -40, 40)
        gx, gy = np.meshgrid(np.arange(S, dtype=np.float32), np.arange(S, dtype=np.float32))
        mx, my = gx + fl[..., 0], gy + fl[..., 1]
        wp = cv2.remap(wp, mx, my, cv2.INTER_LANCZOS4); a = cv2.remap(a, mx, my, cv2.INTER_NEAREST)
        print(nome, 'fluxo médio', np.round(np.abs(fl[ok_]).mean(0), 1), 'máx', np.round(np.abs(fl[ok_]).max(0), 1))
    if nome in CLIP: x0_, y0_, x1_, y1_ = CLIP[nome]; cl_ = np.zeros_like(a); cl_[y0_:y1_, x0_:x1_] = 255; a = np.minimum(a, cl_)
    for o_ in FORA.get(nome, []):            # só onde as outras fotos não cobrem (o entorno)
        mo_ = cv2.imread(W + f'dbg-{o_}.png', 0)
        if mo_ is not None:
            ex_ = cv2.erode(mo_, np.ones((15, 15))) > 0
            for zx0, zy0, zx1, zy1 in (ZONA[nome] if isinstance(ZONA.get(nome), list) else [ZONA[nome]] if nome in ZONA else []): ex_[zy0:zy1, zx0:zx1] = False   # aqui esta foto fica por cima (Fama + faixas)
            a[ex_] = 0
    for tx0, ty0, tx1, ty1 in TIRAV.get(nome, []): a[ty0:ty1, tx0:tx1] = 0   # fica o que está embaixo (na vista)
    if nome in CORTE: af = cv2.GaussianBlur(cv2.erode(a, np.ones((9, 9))).astype(np.float32) / 255, (0, 0), 5)   # corte seco na divisão
    else: a = cv2.erode(a, np.ones((25, 25))); af = cv2.GaussianBlur(a.astype(np.float32) / 255, (0, 0), 15)
    ov = (af > 0.9) & va
    lw = cv2.cvtColor(wp, cv2.COLOR_BGR2LAB).astype(np.float32); lv = cv2.cvtColor(vb, cv2.COLOR_BGR2LAB).astype(np.float32)
    for c in range(3): lw[..., c] = (lw[..., c] - lw[..., c][ov].mean()) / (lw[..., c][ov].std() + 1e-3) * lv[..., c][ov].std() + lv[..., c][ov].mean()
    wp_c = cv2.cvtColor(np.clip(lw, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
    if nome in TELA and nome not in SUAVE:                           # pintura com a cor da foto; moldura e esculturas com a cor do teto em volta
        tm = np.zeros(s.shape[:2], np.uint8); T_ = TELA[nome]
        if len(T_) == 4 and np.isscalar(T_[0]): tm[T_[1]:T_[3], T_[0]:T_[2]] = 255
        else: cv2.fillPoly(tm, [np.int32(T_)], 255)      # tela com cantos recortados
        if nome in ESCULT:                       # mármore e harpa que avançam sobre a tela saem da tela (cor do teto)
            ex0, ey0, ex1, ey1 = ESCULT[nome]; hsv = cv2.cvtColor(s, cv2.COLOR_BGR2HSV)
            mm = ((hsv[..., 2] > 120) & (hsv[..., 1] < 70) & (cv2.cvtColor(s, cv2.COLOR_BGR2LAB)[..., 2] > 134))
            zz = np.zeros_like(tm); zz[ey0:ey1, ex0:ex1] = 1
            mm = cv2.morphologyEx((mm & (zz > 0)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3)))
            mm = cv2.morphologyEx(mm, cv2.MORPH_CLOSE, np.ones((9, 9)))
            tm[mm > 0] = 0
        tw = cv2.GaussianBlur((cv2.warpPerspective(tm, H, (S, S)) > 128).astype(np.float32), (0, 0), 3)[..., None]
        fora = (af > 0.9) & va & (tw[..., 0] < 0.1)
        lo = cv2.cvtColor(wp, cv2.COLOR_BGR2LAB).astype(np.float32); lo0 = lo.copy()
        # por classe: dourado (saturado) casa com o dourado do teto; mármore (claro, pouco saturado) com o mármore do teto
        hw = cv2.cvtColor(wp, cv2.COLOR_BGR2HSV); hv = cv2.cvtColor(vb, cv2.COLOR_BGR2HSV); sw = hw[..., 1]
        ouro_w = cv2.GaussianBlur((sw > 70).astype(np.float32), (0, 0), 2); ouro_v = ~((hv[..., 2] > 165) & (hv[..., 1] < 110))   # no teto o mármore/creme é claro e bege
        for cls_w, cls_v, peso in ((sw > 70, ouro_v, ouro_w), (sw <= 70, ~ouro_v, 1 - ouro_w)):
            fw = fora & cls_w; fv = fora & cls_v
            if fw.sum() < 500 or fv.sum() < 500: continue
            for c in range(3):
                t = (lo0[..., c] - lo0[..., c][fw].mean()) / (lo0[..., c][fw].std() + 1e-3) * lv[..., c][fv].std() + lv[..., c][fv].mean()
                lo[..., c] = lo[..., c] * (1 - peso) + t * peso if cls_w is not None and peso is not ouro_w or True else t
        lo = sum(0 for _ in ()) + lo
        wo = cv2.cvtColor(np.clip(lo, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
        wp = wp.astype(np.float32) * tw + wo * (1 - tw)
    else: wp = wp_c
    comp = np.clip(vb.astype(np.float32) * (1 - af[..., None]) + wp * af[..., None], 0, 255).astype(np.uint8)
    if nome in CLIP: x0_, y0_, x1_, y1_ = CLIP[nome]; cl_ = np.zeros_like(a); cl_[y0_:y1_, x0_:x1_] = 255; a = np.minimum(a, cl_)   # na vista
    nm = SOBRE.get(nome, nome)
    if os.environ.get('DBG'): cv2.imwrite(W + f'dbg-{nome}.png', a); np.save(W + f'dbg-H-{nome}.npy', H)
    if nome in SOBRE:                          # cobertura das camadas fora da tela (para igualar cores no fim)
        _ep = W + f'fora-{nm}.png'; _e = cv2.imread(_ep, 0) if os.path.exists(_ep) and nome != ORDEM_1.get(nm) else None
        cv2.imwrite(_ep, a if _e is None else np.maximum(_e, a)); POS.add(nm)
    if nome in SOBRE: a = np.maximum(a, cv2.imread(W + f'mask-{nm}.png', 0))
    cv2.imwrite(W + f'comp-{nm}.jpg', comp, [cv2.IMWRITE_JPEG_QUALITY, 95])
    cv2.imwrite(W + f'mask-{nm}.png', a if nome in SOBRE else cv2.dilate(a, np.ones((41, 41))))
    ys, xs = np.nonzero(a); y0, y1, x0, x1 = max(ys.min() - 80, 0), ys.max() + 80, max(xs.min() - 80, 0), xs.max() + 80
    cv2.imwrite(W + f'ver-{nome}.jpg', np.hstack([vb[y0:y1, x0:x1], comp[y0:y1, x0:x1]]), [cv2.IMWRITE_JPEG_QUALITY, 90])
    print(nome, 'vista', vn, 'pontos', n, 'área', round((a > 0).mean(), 3), 'outras:', sorted([(r[0], v) for r, v in res], reverse=True)[1:3])
    if nome not in SOBRE: out[nome] = {'nome': nome, 'vista': vn}
json.dump(list(out.values()), open(pj, 'w'), indent=1)

# Fim: todas as esculturas no tom do mármore das Famas (figuras que voam) e o ouro num tom só.
# Campo suave de correção (sem classes duras, sem manchas): mármore pesa pela pouca saturação, ouro pela muita.
for nm in POS:
    if not nm.startswith('primavera'): continue   # (ajuste de cor das esculturas feito para a Primavera)
    c = cv2.imread(W + f'comp-{nm}.jpg'); fo = cv2.imread(W + f'fora-{nm}.png', 0) > 0
    hs = cv2.cvtColor(c, cv2.COLOR_BGR2HSV).astype(np.float32); lab = cv2.cvtColor(c, cv2.COLOR_BGR2LAB).astype(np.float32)
    S_ = cv2.GaussianBlur(hs[..., 1], (0, 0), 3); V_ = hs[..., 2]
    pm = np.clip((120 - S_) / 50, 0, 1) * (V_ > 90) * fo * np.clip((lab[..., 2] - 128) / 8, 0, 1)                   # quanto é mármore
    po = np.clip((S_ - 110) / 50, 0, 1) * (V_ > 60) * fo                    # quanto é ouro
    if nm == 'primavera_b': pm[1690:1800, 2500:2720] = 0   # céu escuro junto à mão da Musa (senão vira manchas claras)
    ys = np.nonzero(pm > 0.9)[0]; ref = (pm > 0.9) & (np.arange(c.shape[0])[:, None] < np.percentile(ys, 20))   # Famas e águia
    out = lab.copy()
    for peso, rf, chs, sg in ((pm, ref, (0, 1, 2), 45), (po, po > 0.9, (1, 2), 60)):
        for ch in chs:
            loc = cv2.GaussianBlur(lab[..., ch] * peso, (0, 0), sg) / (cv2.GaussianBlur(peso, (0, 0), sg) + 1e-3)
            alvo = np.median(lab[..., ch][rf])
            if ch == 0: out[..., 0] += (alvo - loc) * peso * 0.8
            else: out[..., ch] += (alvo - loc) * peso
    c = cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    cv2.imwrite(W + f'comp-{nm}.jpg', c, [cv2.IMWRITE_JPEG_QUALITY, 95]); print(nm, 'cores igualadas')

# Emendas finais: faixas do escaneamento (acima) e da foto (abaixo) deslocadas para seguirem uma na outra.
# Cada pixel usa o deslocamento da sua origem (foto da moldura ou escaneamento), pela cobertura da camada da moldura.
EMENDAS = {'primavera_b': ('primavera_moldura', 800, 1170, 1585, 1725, 16, -8)}   # camada, y0, y1, x0, x1, dx escaneamento, dx foto
for nm, (cam, y0, y1, x0, x1, dxe, dxf) in EMENDAS.items():
    if nm not in POS: continue
    c = cv2.imread(W + f'comp-{nm}.jpg'); o = c.copy()
    mf = cv2.imread(W + f'dbg-{cam}.png', 0)
    if mf is None: print('emenda: rode com DBG=1'); continue
    f = cv2.GaussianBlur((mf[y0:y1, x0:x1] > 0).astype(np.float32), (0, 0), 1.5)[..., None]
    src = c[y0:y1, x0 + dxe:x1 + dxe] * (1 - f) + c[y0:y1, x0 + dxf:x1 + dxf] * f
    w = np.ones((y1 - y0, x1 - x0), np.float32); r = 12
    w[:, :r] *= np.linspace(0, 1, r); w[:, -r:] *= np.linspace(1, 0, r); w[:r] *= np.linspace(0, 1, r)[:, None]; w[-r:] *= np.linspace(1, 0, r)[:, None]
    o[y0:y1, x0:x1] = (c[y0:y1, x0:x1] * (1 - w[..., None]) + src * w[..., None]).astype(np.uint8)
    cv2.imwrite(W + f'comp-{nm}.jpg', o, [cv2.IMWRITE_JPEG_QUALITY, 95])

# Retoques: restos de outras partes do teto colados pelo escaneamento (manchas rosadas) são preenchidos pelo entorno
RETOQUE = {'primavera_b': [(1474, 1478, 1604, 1578)]}   # x0, y0, x1, y1
for nm, lst in RETOQUE.items():
    if nm not in POS: continue
    c = cv2.imread(W + f'comp-{nm}.jpg')
    for x0, y0, x1, y1 in lst:
        r = c[y0:y1, x0:x1]; h = cv2.cvtColor(r, cv2.COLOR_BGR2HSV)
        m = (((h[..., 0] > 125) | (h[..., 0] < 12)) & (h[..., 1] > 18) & (h[..., 2] > 60)).astype(np.uint8)
        m = cv2.dilate(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7))), np.ones((5, 5)))
        c[y0:y1, x0:x1] = cv2.inpaint(r, m, 7, cv2.INPAINT_TELEA)
    cv2.imwrite(W + f'comp-{nm}.jpg', c, [cv2.IMWRITE_JPEG_QUALITY, 95])

# Friso de volutas em volta da tela: na foto saiu prateado; leva para o dourado do resto da moldura (mantém o relevo)
for nm in POS:
    if not nm.startswith('primavera'): continue   # friso prateado só na Primavera
    tl = cv2.imread(W + f'dbg-{nm}.png', 0)
    if tl is None: continue
    c = cv2.imread(W + f'comp-{nm}.jpg'); lab = cv2.cvtColor(c, cv2.COLOR_BGR2LAB).astype(np.float32)
    t0 = cv2.erode(tl, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (111, 111))) > 0   # o friso fica dentro da borda da camada da tela
    faixa = (cv2.dilate(tl, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (91, 91))) > 0) & ~t0
    faixa[1180:1330, 1950:2800] = False           # topo da tela: ali é céu (senão ficam manchas laranja)
    faixa[1600:, :] = False                       # o friso é o do alto; embaixo estão a pintura e as Musas (faixa alaranjada)
    hs = cv2.cvtColor(c, cv2.COLOR_BGR2HSV)
    ouro = (hs[..., 1] > 130) & (hs[..., 2] > 90) & ~faixa
    cinza = faixa & (hs[..., 1] < 110) & (hs[..., 0] < 40) & (hs[..., 1] > 25)   # só o friso (não o céu azul nem figuras claras)
    m = cv2.GaussianBlur(cinza.astype(np.float32), (0, 0), 2)
    for ch in (1, 2): lab[..., ch] = lab[..., ch] * (1 - m) + np.median(lab[..., ch][ouro]) * m
    lab[..., 0] = lab[..., 0] * (1 - m) + (lab[..., 0] * 0.9 + 10) * m
    cv2.imwrite(W + f'comp-{nm}.jpg', cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 95])

# Degrau da emenda vertical à esquerda: as faixas do escaneamento descem até encontrarem as da foto (desnível medido por altura),
# com o efeito sumindo para a esquerda; depois a cor é igualada na emenda.
nm = 'primavera_b'; mf = cv2.imread(W + 'dbg-primavera_moldura.png', 0)
if nm in POS and mf is not None:
    c = cv2.imread(W + f'comp-{nm}.jpg'); S_ = c.shape[0]
    y0, y1, xa, xb = 860, 1430, 1104, 1500
    yy, xx = np.mgrid[y0:y1, xa:xb].astype(np.float32)
    seam = np.array([1200 + np.argmax(mf[y, 1200:1650] > 0) for y in range(y0, y1)], np.float32)
    seam = np.where(np.abs(seam - 1480) < 8, seam, 1480)
    # pares marcados pelo usuário (altura na foto, à direita) → (altura da mesma faixa no escaneamento, à esquerda)
    novo_y = [860, 900, 925, 950, 986, 1028, 1105, 1182, 1220, 1271, 1315, 1340, 1400, 1430]
    orig_y = [860, 924, 955, 979, 1005, 1039, 1108, 1173, 1216, 1267, 1308, 1336, 1398, 1430]
    desl = (np.interp(yy, novo_y, orig_y) - yy).astype(np.float32)
    w = np.clip((xx - 1110) / 340, 0, 1); w = w * w * (3 - 2 * w)
    if os.environ.get("ANTES"): cv2.imwrite(W + "antes-degrau.png", c)
    LARG = 26                                  # largura da transição escaneamento → foto (as faixas já estão na mesma altura)
    base = c.copy(); esc_ = vista('lado_oeste_-7.4')[0]
    for i, s_ in enumerate(seam.astype(int)): base[y0 + i, s_ - 3:xb + 60] = esc_[y0 + i, s_ - 3:xb + 60]
    novo = cv2.remap(base, xx, yy + desl * w, cv2.INTER_LANCZOS4).astype(np.float32)
    foto = c[y0:y1, xa:xb].astype(np.float32)
    t = np.clip((xx - seam[:, None] - 1) / LARG, 0, 1); t = t * t * (3 - 2 * t)
    # cor: o escaneamento assume o tom da foto ao chegar perto da transição
    ln = cv2.cvtColor(np.clip(novo, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
    lf = cv2.cvtColor(foto.astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
    med = np.stack([(lf[i, int(s_) - xa + 2:int(s_) - xa + LARG].mean(0) - ln[i, int(s_) - xa + 2:int(s_) - xa + LARG].mean(0))
                    if int(s_) - xa + 2 < xb - xa else np.zeros(3) for i, s_ in enumerate(seam)]).astype(np.float32)
    med = cv2.GaussianBlur(med[:, None, :], (1, 0), sigmaX=0.1, sigmaY=14)[:, 0, :]
    fim = np.clip(np.minimum(yy - y0, y1 - yy) / 30, 0, 1)
    wc = np.clip((xx - (seam[:, None] - 170)) / 170, 0, 1) * fim
    ln += med[:, None, :] * wc[..., None]
    novo = cv2.cvtColor(np.clip(ln, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
    t = np.maximum(t, (1 - np.clip(np.minimum(yy - y0, y1 - 1 - yy) / 8, 0, 1)) * (xx > seam[:, None]))
    c[y0:y1, xa:xb] = np.clip(novo * (1 - t[..., None]) + foto * t[..., None], 0, 255).astype(np.uint8)
    cv2.imwrite(W + f'comp-{nm}.jpg', c, [cv2.IMWRITE_JPEG_QUALITY, 95]); print('degrau da esquerda corrigido')

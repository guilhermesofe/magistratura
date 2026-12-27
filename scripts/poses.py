# POSES DE CACHORRO COM OSSOS, pelas fotos do usuário (27/12): senta, leao (deitado alerta), convite (chama para brincar), esticado, delado, barriga, rosca.
#   python3 scripts/poses.py MODELO.blend [pasta-das-fotos]   (o .blend que passo.py gravou; as ações entram nele)
# Cada pose é uma ação de QUADROS quadros, que vai da pose anterior (DE) até ela girando os OSSOS: deitar e levantar são movimento de verdade. O corpo gira nos ossos, ASSENTA no chão medindo a própria pele, e só depois cada pata procura o seu lugar.
import bpy, sys, math, numpy as np
from mathutils import Matrix, Vector as V
arq, *fotos = sys.argv[1:]; so = [f[3:].split(',') for f in fotos if f.startswith('so=')]; fotos = [f for f in fotos if not f.startswith('so=')]; bpy.ops.wm.open_mainfile(filepath=arq); cena = bpy.context.scene
a = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); M = a.matrix_world.copy(); Mi = M.inverted(); q = bpy.data.actions['parado']; a.animation_data.action = q; a.animation_data.action_slot = q.slots[0]; cena.frame_set(1); bpy.context.view_layer.update()
B = a.pose.bones; acha = lambda *p: next((b for b in B if all(k in b.name for k in p)), None); onde = lambda b: M @ b.head
if acha('BackLeg.L') and not acha('Joelho'): # o labrador veio sem joelho atrás (a coxa e a canela eram um osso só): ganha um, na altura certa, e a pele da canela passa para ele
    L_ = lambda x, de, ate: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - de) / (ate - de)))); novos = {}
    for l in 'lr': h, k1, q0 = acha(l + '_HindLeg', 'Hip'), acha(l + '_HindLeg', 'Knee1'), onde(acha('BackLeg.' + l.upper())); H = q0.z; t = V((onde(k1).x, q0.y - 0.22 * H, 0.63 * H)); novos[l + '_HindLeg_Joelho'] = (h.name, k1.name, h.bone.matrix_local @ h.matrix.inverted() @ Mi @ t, H)
    dg = bpy.context.evaluated_depsgraph_get()
    for o in bpy.data.objects:
        if o.type != 'MESH' or not any(m.type == 'ARMATURE' for m in o.modifiers): continue
        Z_ = [(o.matrix_world @ v.co).z for v in o.evaluated_get(dg).data.vertices]
        for n, (h, k1, t, H) in novos.items():
            g = o.vertex_groups.get(h)
            if not g: continue
            j = o.vertex_groups.new(name=n)
            for v in o.data.vertices:
                for q in v.groups:
                    if q.group == g.index: w, c = q.weight, L_(Z_[v.index], 0.78 * H, 0.5 * H); j.add([v.index], w * c, 'REPLACE'); g.add([v.index], w * (1 - c), 'REPLACE'); break
    bpy.context.view_layer.objects.active = a; a.hide_set(False); bpy.ops.object.mode_set(mode='EDIT')
    for n, (h, k1, t, H) in novos.items(): e = a.data.edit_bones; j = e.new(n); j.head = t; j.tail = e[k1].head; j.parent = e[h]; e[k1].use_connect = False; e[k1].parent = j
    bpy.ops.object.mode_set(mode='OBJECT'); bpy.context.view_layer.update(); B = a.pose.bones
local = {b.name: b.matrix_basis.copy() for b in B}; pe0 = {b.name: (M @ b.matrix).to_3x3().normalized() for b in B}; a.animation_data.action = None
RAIZ = acha('DogROOT') or acha('Back') or acha('ROOTSH'); GATO = acha('ROOTSH') is not None; CAO = acha('DogROOT') is not None or acha('BackLeg.L') is not None # atenção: GATO vale também para o filhote (mesmo tipo de esqueleto); CAO é quem é cachorro de verdade
LAB = acha('BackLeg.L') is not None; esp = []; b = acha('Neck_Top')
while b != RAIZ: esp.insert(0, b); b = b.parent
costas, pescoco = [b for b in esp if 'Neck' not in b.name], [b for b in esp if 'Neck' in b.name]; rabo = [b for b in B if 'Tail' in b.name]; rabo = rabo[1:] if LAB else rabo; rabo0 = rabo[0]
J = {}
for l in 'lr': J[l + 'F'] = [acha(l + '_FrontLeg', k) for k in ('Hip', 'Knee', 'Ankle', 'Ball')]; J[l + 'T'] = [acha('BackLeg.' + l.upper()), acha(l + '_HindLeg', 'Joelho'), acha(l + '_HindLeg', 'Knee1'), acha(l + '_HindLeg', 'Knee2')] if LAB else [acha(l + '_HindLeg', k) for k in ('Hip', 'Knee1', 'Knee2', 'Ankle')]
X_ = V((1, 0, 0))
for l in 'lr': J[l + 'T'][1].bone.inherit_scale = 'NONE'
def zera():
    for b in B: b.rotation_mode = 'QUATERNION'; b.matrix_basis = local[b.name]
    bpy.context.view_layer.update()
def poe(b, T): b.matrix = Mi @ T @ M @ b.matrix; bpy.context.view_layer.update() # T: movimento no mundo
def gira(b, ang, eixo, em=None): p = em or onde(b); poe(b, Matrix.Translation(p) @ Matrix.Rotation(ang, 4, V(eixo)) @ Matrix.Translation(-p))
def mira(b, filho, alvo): p = onde(b); poe(b, Matrix.Translation(p) @ (onde(filho) - p).rotation_difference(alvo - p).to_matrix().to_4x4() @ Matrix.Translation(-p))
zera(); O0 = {k: [onde(b) for b in j] for k, j in J.items()}; U = O0['lT'][0].z; LF = O0['lF'][0].z; chao0 = 0
malhas = [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers) and 'hair' not in o.name]; dono = []
for o in malhas: # de quem é cada ponto da pele: tronco, cabeça, rabo ou perna
    n = {g.index: ('p' if any(k in g.name for k in ('Leg', 'Clavicle', 'BackShoulder')) else 'r' if 'Tail' in g.name else 'c' if any(k in g.name for k in ('Neck_Top', 'Head', 'Ear', 'Neck_02', 'Neck2', 'Neck3')) else 't') for g in o.vertex_groups}
    for v in o.data.vertices: s = {}; [s.__setitem__(n[g.group], s.get(n[g.group], 0) + g.weight) for g in v.groups]; dono.append(max(s, key=s.get) if s and max(s.values()) > 0.6 else '-')
dono = np.array(dono)
def pele():
    dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in malhas: m = o.evaluated_get(dg); d = m.to_mesh(); v = np.empty(len(d.vertices) * 3, 'f4'); d.vertices.foreach_get('co', v); W = np.array(o.matrix_world); P.append(v.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3]); m.to_mesh_clear()
    return np.concatenate(P)
zera(); P0 = pele(); chao0 = float(P0[:, 2].min()); pr, pf = onde(rabo0), onde(rabo[-1]); ponta = (dono == 'r') & (np.linalg.norm(P0 - np.array(pr), axis=1) > 0.4 * (pf - pr).length) # do rabo, só o que está longe da raiz
def assenta(quem='t', folga=-0.012): z = pele()[np.isin(dono, list(quem))][:, 2]; poe(RAIZ, Matrix.Translation(V((0, 0, chao0 + folga * U - float(np.percentile(z, 0.4))))))
def junta(e, b, mole): # pata solta: os dedos ficam juntos (oval), não abertos como mão
    if mole is not None and CAO: e[max(range(3), key=lambda i: abs(pe0[b.name].col[i].x))] *= 0.66 if LAB else 0.85; e[max(range(3), key=lambda i: abs(pe0[b.name].col[i].y))] *= 0.84 if LAB else 0.95
def perna(k, pe, cano, polo, gx=0, gy=0, gz=0, mole=None): # mole: a pata segue a canela, caída sem força (quanto dobra)
    # pe: onde a pata encosta; cano: do pé para o jarrete/pulso; polo: para onde aponta o joelho/cotovelo
    j = J[k]; o = O0[k]; l1, l2, l3 = (o[1] - o[0]).length, (o[2] - o[1]).length, (o[3] - o[2]).length; p0 = onde(j[0]); b3 = V(pe); b2 = b3 + V(cano).normalized() * l3; d = b2 - p0; D = max(abs(l1 - l2) * 1.03, min(d.length, (l1 + l2) * 0.997)); e = d.normalized()
    if abs(D - d.length) > 1e-6: b2 = p0 + e * D; b3 = b2 - V(cano).normalized() * l3
    c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D); s = math.sqrt(max(0, 1 - c * c)); w = V(polo); w = (w - e * w.dot(e)).normalized(); mira(j[0], j[1], p0 + (e * c + w * s) * l1); mira(j[1], j[2], b2); mira(j[2], j[3], b3)
    R = Matrix.Rotation(gz, 3, 'Z') @ Matrix.Rotation(gy, 3, 'Y') @ Matrix.Rotation(gx, 3, 'X') @ pe0[j[3].name]
    if mole is not None: C = (M @ j[2].matrix).to_3x3().normalized() @ pe0[j[2].name].inverted(); R = Matrix.Rotation(mole, 3, C @ X_) @ C @ pe0[j[3].name]
    m = (M @ j[3].matrix); e_ = m.to_scale(); junta(e_, j[3], mole); T = Matrix.Translation(m.translation) @ R.to_4x4() @ Matrix.Diagonal((*e_, 1)); j[3].matrix = Mi @ T; bpy.context.view_layer.update()
def curva(bs, tot, eixo): [gira(b, tot / len(bs), eixo) for b in bs]
def cauda(elev, lado=0): # o rabo inteiro para uma direção; elev 0 = na horizontal, para trás
    p, f = onde(rabo0), onde(rabo[-1]); poe(rabo0, Matrix.Translation(p) @ (f - p).rotation_difference(V((math.sin(lado) * math.cos(elev), math.cos(lado) * math.cos(elev), math.sin(elev)))).to_matrix().to_4x4() @ Matrix.Translation(-p))
def rabo_reto(bs, d): # cada osso do rabo na direção d: rente ao chão, sem subir a ponta
    for b, f in zip(bs, bs[1:]): mira(b, f, onde(b) + V(d))
    if len(bs) > 1: poe(bs[-1], (lambda p: Matrix.Translation(p) @ ((M @ bs[-1].matrix).to_3x3() @ bs[-1].bone.matrix_local.to_3x3().inverted() @ (bs[-1].bone.head_local - bs[-2].bone.head_local)).rotation_difference(V(d)).to_matrix().to_4x4() @ Matrix.Translation(-p))(onde(bs[-1])))
def rabo_no_chao(): # desce até encostar, sem furar
    for _ in range(14):
        z = pele()[ponta][:, 2].min() - chao0
        if z > 0.03 * U: gira(rabo0, -0.12, eixo_rabo())
        elif z < -0.004 * U: gira(rabo0, 0.06, eixo_rabo())
        else: break
def eixo_rabo(): d = onde(rabo[-1]) - onde(rabo0); return V((d.y, -d.x, 0)).normalized() if d.xy.length > 1e-6 else V((1, 0, 0))
X, Y, Z = V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1)); z3 = lambda k: O0[k][3].z; nivela = lambda alvo=0.0: gira(pescoco[-1], alvo - inclina(), X)
nariz0 = None
def inclina(): d = (M @ pescoco[-1].matrix).to_3x3().normalized() @ pe0[pescoco[-1].name].inverted(); f = d @ V((0, -1, 0)); return -math.atan2(f.z, -f.y) # quanto a cabeça desce (+) em relação à de pé
lados = (('l', 1), ('r', -1)); ld = lambda k: [(O0[k][i + 1] - O0[k][i]).length for i in range(3)]; LIM = max((0.33 if acha('Head_Jaw') else 0.25) * U, (ld('lT')[1] - ld('lT')[0]) * 1.06) # mais baixo que isso a perna de trás não dobra
ancas = lambda: (onde(J['lT'][0]).z + onde(J['rT'][0]).z) / 2 - chao0
def sobe_ancas(m=1): # gato: a garupa é macia e se acomoda no chão
    if GATO and ancas() > LIM * 1.3: poe(RAIZ, Matrix.Translation(V((0, 0, -min(0.16 * U, ancas() - LIM * 1.3)))))
    d = LIM * m - ancas(); d > 0 and poe(RAIZ, Matrix.Translation(V((0, 0, d))))
def dobra_tras(l, s, atras, fora, polo=(0.35, -1, 0.75)): # jarrete no chão, pé chato para a frente, coxa ao lado da barriga
    k = l + 'T'; h = onde(J[k][0]); c = V((s * -0.1, 1, 0.1 if LAB else 0.3)).normalized(); jar = V((h.x + s * fora * U, h.y + atras * U, z3(k) + (0 if LAB else 0.012 * U))) + V((0, 0, c.z * ld(k)[2])); perna(k, jar - c * ld(k)[2], c, (s * polo[0], *polo[1:]), gz=s * 0.15)
def coxa(l, g=1.3): # dobrada, a coxa incha (o músculo junta); a canela não herda isso
    h, k = J[l + 'T'][0], J[l + 'T'][1]; d = h.bone.matrix_local.to_3x3().inverted() @ (k.bone.head_local - h.bone.head_local); e = max(range(3), key=lambda i: abs(d[i])); s = h.scale.copy()
    for i in range(3): s[i] *= 1.0 if i == e else g
    h.scale = s; bpy.context.view_layer.update()
def enrola(lado=1, tot=2.2): # o rabo sai rente ao chão, contorna a anca e vem para perto das patas
    cauda(-0.05, lado * 0.9); rabo_no_chao(); [gira(b, -lado * tot / max(1, len(rabo) - 1), Z) for b in rabo[1:]]
TG = (0.1, 0.1, (0.02, -1, 0.5)) if acha('Head_Jaw') else (-0.1, 0.12, (0.3, -1, 0.6))
def gato_sentado(): # fotos do usuário (27/12): patinhas da frente juntas e retas, costas redondas, pescoço em pé, rabo em volta
    for l, s in lados: o = onde(J[l + 'F'][0]); perna(l + 'F', (s * 0.075 * U, o.y - 0.02 * U, z3(l + 'F')), O0[l + 'F'][2] - O0[l + 'F'][3], (s * 0.25, 1, 0)); dobra_tras(l, s, *TG)
    curva(pescoco, -0.25, X); nivela(); enrola()
def pata_no_ar(k, dy, dz, x=0.03, mole=0.5, cano=(0, 0.35, -1)): o = onde(J[k][0]); perna(k, (x * U, o.y + dy * U, o.z + dz * U), V(cano), (0.3 if k[0] == 'l' else -0.3, 1, -0.5), mole=mole)
def lava(): # sentado, lambe a patinha: a cabeça desce até ela
    senta(); curva(pescoco, 0.55, X); nivela(0.75); gira(pescoco[-1], 0.25, Z); pata_no_ar('lF', -0.36, 0.1, 0.05, 1.1, (0, 0.7, -0.6))
def patinha(): # sentado, levanta a patinha para pegar
    senta(); curva(pescoco, -0.2, X); nivela(-0.35); pata_no_ar('rF', -0.62, 0.3, -0.05, -0.1, (0, 0.8, -0.6))
def empe(): # em pé nas patas de trás, pernas quase esticadas, o tronco inclinado, as mãos buscando no alto (fotos do usuário)
    zera(); pt = O0['lT'][3]; gira(RAIZ, -0.95, X); curva(costas, -0.1, X); h = (onde(J['lT'][0]) + onde(J['rT'][0])) / 2; poe(RAIZ, Matrix.Translation(V((0, pt.y - 0.1 * U - h.y, chao0 + 0.97 * U - h.z))))
    for l, s in lados: k = l + 'T'; perna(k, (s * 0.17 * U, pt.y - (0.05 if s > 0 else -0.12) * U, z3(k)), V((0, 1, 0.75)), (s * 0.1, -1, 0.2), gz=s * 0.1); o = onde(J[l + 'F'][0]); perna(l + 'F', (s * 0.12 * U, o.y - (0.72 if s > 0 else 0.6) * U, o.z + (0.55 if s > 0 else 0.25) * U), (0, 0.8, -0.6), (s * 0.3, 0.5, -1), mole=0.3)
    curva(pescoco, 0.35, X); nivela(-0.5); cauda(-0.5, 0.15); rabo_no_chao()
def salto(): # no ar: comprido, em arco suave; as mãos juntas à frente, os pés esticados atrás, o rabo erguido
    zera(); curva(costas, 0.12, X)
    for l, s in lados: o = onde(J[l + 'F'][0]); perna(l + 'F', (s * 0.09 * U, o.y - (0.8 if s > 0 else 0.68) * U, o.z - (0.3 if s > 0 else 0.42) * U), (0, 1, 0.35), (s * 0.3, 1, -0.6), mole=0.35); k = l + 'T'; h = onde(J[k][0]); perna(k, (h.x + s * 0.03 * U, h.y + (0.95 if s > 0 else 0.84) * U, h.z - (0.5 if s > 0 else 0.62) * U), (0, -1, 0.75), (s * 0.2, -1, -0.5), gx=0.9)
    curva(pescoco, 0.2, X); nivela(0.05); cauda(0.7, 0.1); curva(rabo[1:], -0.5, X)
def pao(): # pãozinho: tudo guardado embaixo do corpo
    alto, baixo = 0.5, -0.5
    for _ in range(9): # peito e garupa encostam juntos
        g = (alto + baixo) / 2; zera(); gira(RAIZ, -g, X); curva(costas, 0.3, X); assenta(); P = pele()[dono == 't']; m = (P[:, 1].min() + P[:, 1].max()) / 2
        if np.percentile(P[P[:, 1] < m][:, 2], 1) - chao0 > min(np.percentile(P[P[:, 1] > m][:, 2], 1) - chao0, ancas() - LIM * 1.3): alto = g
        else: baixo = g
    poe(RAIZ, Matrix.Translation(V((0, 0, -0.05 * U))))
    for l, s in lados: o = onde(J[l + 'F'][0]); fr = (O0[l + 'F'][2] - O0[l + 'F'][1]).length; perna(l + 'F', (s * 0.07 * U, o.y - 0.3 * fr, z3(l + 'F')), (0, -1, 0.1), (s * 0.2, 1, -0.3), mole=0.1); dobra_tras(l, s, *TG)
    curva(pescoco, -0.25, X); nivela(); enrola(1, 2.4)
def senta():
    alto, baixo = (1.75 if GATO else 1.25), 0.4 # quanto o tronco se ergue: até a perna da frente ficar reta
    for _ in range(9):
        g = (alto + baixo) / 2; zera(); gira(RAIZ, -g, X); curva(costas, (0.72 if GATO else 0.35) * g, X); assenta(); sobe_ancas(0.8 if LAB else 1)
        if onde(J['lF'][0]).z > LF * (1.16 if GATO else 1.0): alto = g
        else: baixo = g
    for l, s in lados: o = onde(J[l + 'F'][0]); perna(l + 'F', (O0[l + 'F'][3].x, o.y + (O0[l + 'F'][3].y - O0[l + 'F'][0].y) * 0.6, z3(l + 'F')), O0[l + 'F'][2] - O0[l + 'F'][3], (0, 1, 0)); dobra_tras(l, s, *((0.12, 0.09, (0.3, -1, 0.3)) if LAB else (-0.02, 0.1))); LAB and coxa(l, 1.12)
    if GATO: return gato_sentado()
    curva(pescoco, 0.12, X); nivela(-0.05); LAB and rabo_reto(rabo, (0.35, 1, -0.02)); LAB or cauda(-0.1, 0.35); rabo_no_chao()
def frente(l, s, abre=0.0, longe=0.0): # cotovelo no chão, antebraço para a frente
    k = l + 'F'; o = onde(J[k][0]); fr = (O0[k][2] - O0[k][1]).length; perna(k, (O0[k][3].x + s * abre * U, o.y - (0.86 + longe) * fr, z3(k)), (-s * abre * 0.7, 1, 0.12), (s * (0.15 + abre), 1, -0.75), gz=-s * -0.35 * abre)
def leao():
    alto, baixo = 0.5, -0.05
    for _ in range(8): # as ancas também descem
        g = (alto + baixo) / 2; zera(); gira(RAIZ, -g, X); curva(costas, 0.5 * g, X); assenta()
        if ancas() < LIM * 1.02: alto = g
        else: baixo = g
    sobe_ancas()
    for l, s in lados: frente(l, s, 0.03); dobra_tras(l, s, *((0.2, 0.2, (0.6, -1, 0.15)) if LAB else (0.06, 0.14)))
    curva(pescoco, -0.1, X); nivela(); cauda(-0.1, 0.5); rabo_no_chao()
def convite():
    alto, baixo = 1.0, 0.1; ce = (O0['lT'][0] + O0['rT'][0]) / 2
    for _ in range(9):
        g = (alto + baixo) / 2; zera(); poe(RAIZ, Matrix.Translation(V((0, 0, -0.04 * U)))); gira(RAIZ, g, X, em=(onde(J['lT'][0]) + onde(J['rT'][0])) / 2); curva(costas, -0.15 * g, X)
        z = np.percentile(pele()[dono == 't'][:, 2], 0.4) - chao0
        if z < (0.09 if GATO else 0.02) * U: alto = g
        else: baixo = g
    for l, s in lados: (perna(l + 'F', (s * 0.16 * U, onde(J[l + 'F'][0]).y - 0.93 * U, z3(l + 'F')), (0, 1, 0.22), (s * 0.5, 0.3, -1)) if GATO else frente(l, s, 0.12, 0.05)); k = l + 'T'; perna(k, (O0[k][3].x + s * 0.05 * U, O0[k][3].y + 0.06 * U, z3(k)), O0[k][2] - O0[k][3], (0, -1, 0.2))
    curva(pescoco, -g * 0.75, X); nivela(-0.05); cauda(1.05, 0.15); curva(rabo[1:], -1.0 if GATO else 0.35, X)
def arco(): # gato: acorda e se arqueia, costas para o alto, cabeça baixa, rabo em gancho
    zera(); gira(RAIZ, -0.5, X); curva(costas, 1.15, X); m = (onde(J['lF'][0]) + onde(J['lT'][0])) / 2; poe(RAIZ, Matrix.Translation(V((0, 0, (U + LF) / 2 * 0.97 - m.z))))
    for l, s in lados: f, t = l + 'F', l + 'T'; perna(f, (s * 0.1 * U, onde(J[f][0]).y + 0.05 * U, z3(f)), O0[f][2] - O0[f][3], (0, 1, 0)); perna(t, (s * 0.16 * U, onde(J[t][0]).y - 0.12 * U, z3(t)), O0[t][2] - O0[t][3], (0, -1, 0.2))
    curva(pescoco, 0.35, X); nivela(0.35); cauda(0.9, 0.1); curva(rabo[1:], -1.4, X)
def esticado():
    zera(); assenta()
    for l, s in lados: frente(l, s, 0.05); k = l + 'T'; h = onde(J[k][0]); perna(k, (h.x + s * 0.22 * U, h.y + 1.0 * U, chao0 + 0.05 * U), (-s * 0.08, -1, 0.03), (s * 0.9, -0.2, 0.2), gx=2.0 if LAB else 2.6)
    curva(pescoco, 0.25, X); nivela(0.1); assenta('tc'); cauda(0.1, 0.1); rabo_no_chao()
def apoio(): # roteiro do usuário (27/12), estágio 3: esfinge assimétrica. Quadril ainda deitado de lado, peito erguido pelas duas mãos plantadas, pernas de trás dobradas debaixo do corpo
    alto, baixo = 1.0, 0.0
    for _ in range(9): # ergue o tronco até os braços, abertos para a frente, ficarem quase esticados
        g = (alto + baixo) / 2; zera(); gira(RAIZ, 0.26, Y); gira(RAIZ, -g, X); e = ((M @ RAIZ.matrix).to_3x3().normalized() @ pe0[RAIZ.name].inverted()) @ Y; curva(costas, -0.24, e); curva(costas, 0.35 * g, X); assenta(); sobe_ancas(0.9 if LAB else 0.72)
        if (onde(J['lF'][0]).z + onde(J['rF'][0]).z) / 2 - chao0 > LF * 0.86: alto = g
        else: baixo = g
    b_ = min('lr', key=lambda l: onde(J[l + 'T'][0]).z)
    for l, s in lados: # as pernas de trás dobradas, pé inteiro no chão; a de baixo mais para dentro e para a frente
        k = l + 'F'; o = onde(J[k][0]); perna(k, (o.x + s * 0.13 * U, o.y - 0.3 * U, z3(k)), (-s * 0.12, 0.3, 1), (s * 0.3, 1, 0))
        em = l == b_; dobra_tras(l, s, *(((0.02 if em else 0.16), 0.16, (0.55, -1, 0.35)) if LAB else ((-0.06 if em else 0.08), 0.14, (0.5, -1, 0.6)))); LAB and coxa(l, 1.12)
    curva(pescoco, 0.22, X); nivela(0.0 if LAB else 0.3); cauda(-0.1, 0.35); rabo_no_chao() # o pescoço segue a linha dos ombros
def esfinge(): leao() # prancha do usuário: entre o meio-levantado e o de lado, o peito desce e ele fica deitado de cabeça erguida
def coca(): # sentado, a pata de trás coça atrás da orelha; a cabeça tomba para ela (prancha do usuário)
    senta(); k = 'lT'; s = 1 if onde(J['lT'][0]).x > onde(J['rT'][0]).x else -1; n = lambda v: V(v) * U
    gira(RAIZ, -s * 0.24, Y); curva(costas, 0.12 if LAB else 0.3, X); curva(costas, s * 0.55, Z); curva(costas, s * 0.2, Y); assenta(); curva(pescoco, 0.45, X); curva(pescoco, s * 0.35, Z); nivela(0.1); gira(pescoco[-1], s * 0.3, Y); gira(pescoco[-1], -s * 0.3, Z)
    for volta in range(3): # monta as pernas, mede o que passou do chão e sobe o corpo esse tanto
        for f, a in (('lF', 0.06), ('rF', 0.16)): o = onde(J[f][0]); t = s if f == 'lF' else -s; perna(f, (o.x + t * a * U, o.y - 0.12 * U, z3(f)), O0[f][2] - O0[f][3], (0, 1, 0))
        dobra_tras('r', -s, *((0.05, 0.12, (0.5, -1, 0.3)) if LAB else (-0.02, 0.1)))
        c = onde(pescoco[-1]); h = onde(J[k][0]); pe = c + n((s * (0.47 if LAB else 0.56), 0.1, -0.2)); perna(k, pe, (s * 0.3, 0.1, -1), (s * 1.0, 0.1, 0.4), mole=0.1)
        fundo = float(np.percentile(pele()[dono != 'r'][:, 2], 0.3)) - chao0
        if volta < 2: poe(RAIZ, Matrix.Translation(V((0, 0, -0.01 * U - fundo))))
    coxa('l', 1.08)
    print('COCA', LAB, 'fundo', round(fundo / U, 3), 'alvo', round((pe - h).length / U, 2), 'falta', round((onde(J[k][3]) - pe).length / U, 2), 'perna', [round(x / U, 2) for x in ld(k)], 'joelho', round(math.degrees((onde(J[k][0]) - onde(J[k][1])).angle(onde(J[k][2]) - onde(J[k][1])))))
    rabo_no_chao()
def delado():
    zera(); gira(RAIZ, math.pi / 2, Y); curva(costas, 0.05, Z); assenta('t')
    for l, s in lados: # l fica em cima ou embaixo conforme o giro
        for k, g, abre in ((l + 'F', -1, 0), (l + 'T', -1, 0)):
            o = onde(J[k][0]); baixo = onde(J['lF'][0]).z < onde(J['rF'][0]).z; meu = (l == 'l') == baixo; lado = -1 if onde(J['lF'][1]).x < onde(J['lF'][0]).x else 1; dobra = CAO; comp = U * ((0.6 if meu else 0.52) if 'F' in k else (0.76 if meu else 0.66 if LAB else 0.5)) if dobra else U * (0.82 if 'F' in k else 0.8); y = o.y + ((-0.3 if meu else -0.12) if 'F' in k else (0.04 if meu else 0.4)) * U if dobra else o.y + (-0.32 if 'F' in k else 0.18) * U * (1.25 if meu else 0.7) # as de trás não se cruzam: a de cima fica mais para trás
            perna(k, (o.x + lado * comp, y, chao0 + ((0.1 if LAB else 0.05) if meu else 0.06 if CAO and 'T' in k else 0.12) * U), (-lado, (0.45 if 'F' in k else 0.35 if meu else 0.05) if dobra else 0.1 if 'F' in k else -0.35, 0.02), (0, 1 if 'F' in k else -1, 0.1), mole=0.6)
    if CAO: curva(pescoco, lado * 0.45, Z) # queixo recolhido para o peito
    if CAO: # a lateral da cabeça e a orelha descansam no chão (usuário); antes a cabeça é que segurava o corpo no ar
        for _ in range(22): # desce pela base do pescoço e mantém o focinho rente ao chão, nem mergulhado nem empinado
            nivela(0.16); z = float(np.percentile(pele()[dono == 'c'][:, 2], 5)) - chao0 # a orelha de baixo fica amassada debaixo da cabeça
            if z < -0.02 * U: curva(pescoco[:-1], -0.05, X)
            elif z > 0.005 * U: curva(pescoco[:-1], 0.05, X)
            else: break
    else: curva(pescoco, 0.05, Z); assenta('tc')
    if CAO: print('ANGULOS', LAB, {k: round(math.degrees((onde(J[k][0]) - onde(J[k][1])).angle(onde(J[k][2]) - onde(J[k][1])))) for k in J})
    cauda(0, 0.3); rabo_no_chao()
def quadro(d, p): d = V(d).normalized(); p = V(p); p = (p - d * p.dot(d)).normalized(); return Matrix((d, p, d.cross(p))).transposed() # eixos: para onde aponta, para onde olha a palma
def palma(k, dire, olha, dobra): # a mão inteira virada: sola para o lado certo, sem torcer o pulso; dobra: quanto os dedos caem a mais
    j, o = J[k], O0[k]
    for b, d0, p0, d in ((j[2], o[3] - o[2], (0, 1, 0), V(dire)), (j[3], (0, -1, 0), (0, 0, -1), V(dire).normalized() + V(olha).normalized() * dobra)):
        m = M @ b.matrix; e = m.to_scale(); R = quadro(d, V(olha) - V(dire).normalized() * dobra * (b == j[3])) @ quadro(d0, p0).inverted() @ pe0[b.name]
        b.matrix = Mi @ Matrix.Translation(m.translation) @ R.to_4x4() @ Matrix.Diagonal((*e, 1)); bpy.context.view_layer.update()
def barriga_cao(l, s): # lado a lado com as fotos (27/12): perna de trás em Z (joelho para fora e para a cabeça, jarrete fechado); cotovelo nas costelas, antebraço deitado no peito, pulso dobrado
    k = l + 'F'; o = onde(J[k][0]); s2 = 1 if o.x > onde(J[('r' if s > 0 else 'l') + 'F'][0]).x else -1; l3 = ld(k)[2]; c = V((s2 * 0.3, -0.9, 0.3)).normalized(); w = o + V((s2 * 0.02, -0.2 if s > 0 else -0.12, 0.27)) * U; perna(k, w - c * l3, c, (s2 * 0.5, 1, 0.15), mole=0.5); palma(k, -c, (0, -0.15, -1), 0.5)
    k = l + 'T'; o = onde(J[k][0]); l3 = ld(k)[2]; alta = s > 0; d = V((s2 * 0.1, -0.45, 0.9)) if alta else V((s2 * 0.2, 0.9, 0.22)); d.normalize(); h = o + (V((s2 * 0.2, 0.13, 0.2)) if alta else V((s2 * 0.2, 0.15, 0.05))) * U; perna(k, h + d * l3, -d, ((s2 * 0.45, -1, 0.2) if LAB else (s2 * 0.9, -0.75, 0.0)) if alta else (s2 * 0.8, -1.1, -0.15), mole=0.35 if alta else 0.7); coxa(l, 1.18)
def barriga(): # fotos do usuário: o corpo torcido, uma perna de trás dobrada para o alto e a outra caída, bem abertas; mãos moles no peito; cabeça tombada
    zera(); gira(RAIZ, math.pi * (0.81 if CAO else 0.9), Y); curva(costas, -0.05 if LAB else -0.15, X); CAO and (curva(costas, 0.48, Y), curva(costas, 0.35 if LAB else 0.22, Z)); assenta('t')
    for l, s in lados:
        if CAO: barriga_cao(l, s); continue
        k = l + 'F'; o = onde(J[k][0]); s2 = 1 if o.x > onde(J[('r' if s > 0 else 'l') + 'F'][0]).x else -1; perna(k, (o.x + s2 * 0.08 * U, o.y + 0.1 * U, o.z + 0.24 * U), (0, -0.9, 0.35), (s2 * 0.6, 1, -0.1), mole=1.1)
        k = l + 'T'; o = onde(J[k][0]); alta = s > 0; perna(k, (o.x + s2 * (0.42 if alta else 0.66) * U, o.y + (0.12 if alta else 0.46) * U, o.z + (0.56 if alta else 0.1) * U), (-s2 * 0.35, -0.5, -0.6) if alta else (-s2 * 0.5, -0.8, 0.0), (s2 * 1.0, -0.9, 0.3), mole=0.8); LAB and coxa(l, 1.12)
    curva(pescoco, 0.25, X); (curva(costas[-2:], 0.1, Z), curva(pescoco, 0.2, Z), curva(pescoco, 0.1, Y)) if CAO else gira(pescoco[-1], 0.45, Y)
    for _ in range(16): # o corpo todo no chão; a cabeça só encosta
        z = pele()[dono == 'c'][:, 2].min() - chao0
        if z < -0.01 * U: curva(pescoco, -0.08, X)
        elif z > 0.03 * U: curva(pescoco, 0.04, X)
        else: break
    cauda(0, -0.4); rabo_no_chao()
def lado_de(b, v): d = (M @ b.matrix).to_3x3().normalized() @ pe0[b.name].inverted() @ V(v); d.z = 0; return d.normalized()
def rosca(): # deita de lado e se fecha: a barriga para dentro, o focinho junto das patas de trás, o rabo em volta
    zera(); gira(RAIZ, 1.25, Y); curva(costas, -2.7 if GATO else -2.2, Z); assenta('t')
    for l, s in lados:
        em_baixo = onde(J[l + 'T'][0]).z < onde(J[('r' if l == 'l' else 'l') + 'T'][0]).z; z = chao0 + (0.05 if em_baixo else 0.13) * U
        k = l + 'T'; h = onde(J[k][0]); v, f = lado_de(RAIZ, (0, 0, -1)), lado_de(RAIZ, (0, -1, 0)); t = h + v * 0.62 * U + f * 0.12 * U; perna(k, (t.x, t.y, z), (-v - f * 0.1), f + v * 0.2 + Z * (0 if em_baixo else 0.5), mole=0.3)
        k = l + 'F'; o = onde(J[k][0]); c = costas[-1]; v, f = lado_de(c, (0, 0, -1)), lado_de(c, (0, -1, 0)); t = o + v * 0.4 * U + f * (0.1 if em_baixo else 0.0) * U; perna(k, (t.x, t.y, z), (f * 0.6 - v * 0.8), -f + v * 0.3, mole=0.6)
    curva(pescoco, -1.9 if GATO else -1.6, Z)
    for _ in range(4 if LAB else 24): # a cabeça desce e descansa nas patas (o labrador a deixa por cima, à vista)
        if pele()[dono == 'c'][:, 2].min() - chao0 < 0.02 * U: break
        d = onde(pescoco[-1]) - onde(pescoco[0]); d.z = 0; [gira(b, 0.03, d.normalized().cross(-Z)) for b in pescoco]
    if GATO: gira(pescoco[-1], 0.4, lado_de(pescoco[-1], (0, -1, 0)).cross(-Z)) # o focinho se guarda
    cauda(0, -1.0); [gira(b, 0.42, Z) for b in rabo[1:]]; rabo_no_chao()
def quando(t, b, n): # ao levantar (o trecho anda para trás) a cabeça gira primeiro, depois o tórax, e o quadril por último
    if CAO and n in ('barriga', 'delado'): u = 1 - t; u = min(1, u * (1.7 if b in pescoco or 'Head' in b.name else 1.25 if b in costas[1:] else 1)); t = 1 - u
    return t * t * (3 - 2 * t)
DE = {'esticado': 'leao', 'esfinge': 'apoio', 'coca': 'senta', 'delado': 'esfinge' if CAO else 'leao', 'rosca': 'leao', 'barriga': 'delado', 'lava': 'senta', 'patinha': 'senta'}; QUADROS = 6 if GATO else 7; feita = {}
POSES = {f.__name__: f for f in ((senta, lava, patinha, empe, salto, pao, leao, convite, arco, esticado, *((coca, apoio, esfinge) if CAO else ()), delado, barriga, rosca) if GATO else (senta, leao, convite, esticado, coca, apoio, esfinge, delado, barriga, rosca)) if not (LAB and f is esticado)} # a perna do labrador não estica para trás sem afinar
if fotos:
    s = cena; s.render.engine = 'CYCLES'; s.cycles.samples = 4; s.cycles.max_bounces = 1; s.render.threads_mode = 'FIXED'; s.render.threads = 2; s.render.resolution_x = 600 if so else 300; s.render.resolution_y = 520 if so else 260; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.6, .6, .6, 1)
    l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); l.data.energy = 2.6; l.rotation_euler = (.9, .2, .9); s.collection.objects.link(l); c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(c); s.camera = c; c.data.type = 'ORTHO'; c.data.ortho_scale = U * 3.6; c.data.clip_end = U * 90; me = bpy.data.meshes.new('p'); me.from_pydata([(x * U * 9, y * U * 9, chao0) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [], [(0, 1, 2, 3)]); s.collection.objects.link(bpy.data.objects.new('p', me))
    for o in bpy.data.objects:
        if o.name.startswith('Icosphere') or 'hair' in o.name: o.hide_render = True
for n, f in POSES.items():
    if so and n not in so[0]: continue
    f(); P = pele(); print('POSE', n, 'min', round((P[:, 2].min() - chao0) / U, 3), 'alto', round((P[:, 2].max() - chao0) / U, 2)); ac = bpy.data.actions.get(n) or bpy.data.actions.new(n); ac.use_fake_user = True; a.animation_data.action = ac
    feita[n] = {b.name: b.matrix_basis.decompose() for b in B}; feita.setdefault(None, {k: m.decompose() for k, m in local.items()})
    if not so:
        d0, d1 = feita[DE.get(n)], feita[n]
        for f_ in range(QUADROS):
            t = f_ / (QUADROS - 1); t = t * t * (3 - 2 * t)
            for b in B:
                (l0, q0, s0), (l1_, q1, s1) = d0[b.name], d1[b.name]; t = quando(f_ / (QUADROS - 1), b, n); b.location = l0.lerp(l1_, t); b.rotation_quaternion = q0.slerp(q1 if q0.dot(q1) >= 0 else -q1, t); b.scale = s0.lerp(s1, t)
            bpy.context.view_layer.update()
            if 0 < f_ < QUADROS - 1: z = pele()[:, 2]; poe(RAIZ, Matrix.Translation(V((0, 0, chao0 - float(np.percentile(z, 0.1))))))
            for b in B: [b.keyframe_insert(c_, frame=f_) for c_ in ('rotation_quaternion', 'location', 'scale')]
    if fotos:
        m = V(((P[:, 0].min() + P[:, 0].max()) / 2, (P[:, 1].min() + P[:, 1].max()) / 2, chao0 + 0.45 * U))
        for i, d in enumerate((V((1, .5, .3)), V((.8, -.6, .35)), V((-.9, .1, .12)) if n not in ('rosca', 'esticado') else V((.02, -.1, 1))) if so else (V((1, -.1, .12)), V((.6, -.8, .45)), V((.05, -.1, 1)))): d.normalize(); c.location = m + d * U * 30; c.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = f'{fotos[0]}{n}{i}.png'; bpy.ops.render.render(write_still=True)
    a.animation_data.action = None
for b in B: b.matrix_basis = Matrix() # osso sem chave (o joelho novo) volta ao repouso
q = bpy.data.actions['parado']; a.animation_data.action = q; a.animation_data.action_slot = q.slots[0]; cena.frame_set(1) # sai com o esqueleto ligado: sem isto o bichos.py grava tudo congelado
if not fotos: bpy.ops.wm.save_as_mainfile(filepath=arq)

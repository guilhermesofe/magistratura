# ENSINA O PASSO a um modelo de quatro patas que só veio parado (esqueleto "Hip/Knee/Ankle…SHJnt", cabeça em -y no Blender).
#   python3 scripts/passo.py ARQUIVO.glb SAIDA.blend [conserta]   → ações "passo" e "trote" (24 quadros, em volta) ao lado da animação do modelo
# ARQUIVO também pode ser o .blend de scripts/ossos.py (esqueletos com outros nomes).
# cao: anda como cachorro (sem isso, como gato).
# conserta: o modelo veio com as pernas da frente presas aos ossos trocados (gato laranja): refaz os pesos pela altura das juntas e usa a pose de desenho nas pernas
# Passo lateral de cão e gato: cada pata toca o chão num quarto diferente da volta; 64% da volta apoiada e chata no chão, o resto dobrada no ar (a pata segue um ponto; as juntas são calculadas para chegar lá).
import bpy, sys, math
from mathutils import Matrix, Vector
arq, sai = sys.argv[1:3]
acha_ = lambda *p: next((b for b in a.pose.bones if all(q in b.name for q in p)), None)
bpy.ops.wm.open_mainfile(filepath=arq) if arq.endswith('.blend') else (bpy.ops.wm.read_factory_settings(use_empty=True), bpy.ops.import_scene.gltf(filepath=arq)); cena = bpy.context.scene
a = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); antes = a.animation_data.action
for t in list(a.animation_data.nla_tracks): a.animation_data.nla_tracks.remove(t)
a.animation_data.action = antes; antes.name = 'parado'; a.animation_data.action_slot = antes.slots[0]; cena.frame_set(1); bpy.context.view_layer.update()
if 'conserta' in sys.argv:
    pernas = [b for b in a.pose.bones if 'Leg' in b.name or 'Clavicle' in b.name]; poses = []
    for f in range(1, int(antes.frame_range[1]), 2): cena.frame_set(f); poses.append({b.name: b.matrix_basis.copy() for b in a.pose.bones})
    antes.name = 'velha'; antes = bpy.data.actions.new('parado'); a.animation_data.action = antes
    for k, q in enumerate(poses):
        for b in a.pose.bones:
            b.rotation_mode = 'QUATERNION'; b.matrix_basis = Matrix() if b in pernas else q[b.name]
            for c in ('rotation_quaternion', 'location', 'scale'): b.keyframe_insert(c, frame=1 + k * 2)
    cena.frame_set(1); bpy.context.view_layer.update(); L = lambda x, de, ate: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - de) / (ate - de))))
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)]:
        nome = {g.index: g.name for g in o.vertex_groups}; grupo = lambda n: o.vertex_groups.get(n) or o.vertex_groups.new(name=n)
        for v in o.data.vertices:
            p = o.matrix_world @ v.co; frente_ = [q for q in v.groups if 'FrontLeg' in nome[q.group] or 'Clavicle' in nome[q.group]]; coxa = L(p.y, -e * 0.1, e * 0.75) if any('HindLeg' in nome[q.group] and q.weight > 0.002 for q in v.groups) else 1 # a coxa solta a barriga aos poucos
            J = {n: next(b for b in a.data.bones if ('l_Front' if p.x > 0 else 'r_Front') in b.name and n in b.name) for n in ('Hip', 'Knee', 'Ankle', 'Ball')}; z = {n: (a.matrix_world @ b.head_local).z for n, b in J.items()}; e = z['Knee']; meio = L(abs(p.x), 0.004, 0.02)
            if not ((p.z < e * 0.85 and -e * 1.6 < p.y < -e * 0.4) or sum(q.weight for q in frente_) > 0.002 or coxa < 1): continue
            perna = 0 if coxa < 1 and p.y > -e * 0.1 else (1 - L(p.z, e * 0.8, e * 1.3)) * (meio if p.z > e * 0.7 else 1) * (1 - L(p.y, -e * 0.66, -e * 0.42)); resto = {nome[q.group]: q.weight * (coxa if 'HindLeg' in nome[q.group] else 1) for q in v.groups if q not in frente_ and not (p.z < e * 1.25 and 'Jaw' in nome[q.group])}; t = sum(resto.values())
            novo = {k: w / t * (1 - perna) for k, w in resto.items()} if t > 0.15 else {min((b for b in a.data.bones if 'Spine' in b.name), key=lambda b: abs((a.matrix_world @ b.head_local).y - p.y)).name: 1 - perna} # sem dono: a vértebra mais perto
            hip, tor, pe = L(p.z, e * 0.88, e * 1.12), 1 - L(p.z, z['Ankle'] * 0.6, z['Ankle'] * 1.75), 1 - L(p.z, z['Ankle'] * 0.3, z['Ankle'] * 0.75)
            for n, w in (('Hip', hip), ('Knee', (1 - hip) * (1 - tor)), ('Ankle', tor * (1 - pe)), ('Ball', tor * pe)): novo[J[n].name] = novo.get(J[n].name, 0) + w * perna
            for q in [q.group for q in v.groups]: o.vertex_groups[q].remove([v.index])
            for k, w in novo.items():
                if w > 0.001: grupo(k).add([v.index], w, 'REPLACE')
    bpy.context.view_layer.update()
base = {b.name: b.matrix.copy() for b in a.pose.bones}; local = {b.name: b.matrix_basis.copy() for b in a.pose.bones}
antes.use_fake_user = True; a.animation_data.action = None
for b in a.pose.bones: b.rotation_mode = 'QUATERNION'; b.matrix_basis = local[b.name]
def acha(*p): return next((b for b in a.pose.bones if all(q in b.name for q in p)), None)
Mw = a.matrix_world.to_3x3().normalized().to_4x4()
def gira(b, ang, eixo=(1, 0, 0)): # gira em torno de um eixo do MUNDO, na junta
    e = Mw.inverted().to_3x3() @ Vector(eixo); m = b.matrix.copy(); p = m.translation.copy(); b.matrix = Matrix.Translation(p) @ Matrix.Rotation(ang, 4, e) @ Matrix.Translation(-p) @ m; bpy.context.view_layer.update()
# o ombro não pode saltar: do alto da pata para cima, o peso passa para a espinha
for o in [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)]:
    alvo = o.vertex_groups.get(acha('Spine_Top').name)
    for lado in 'lr':
        z0 = (a.matrix_world @ acha(lado + '_Front', 'Hip').head).z; gs = {o.vertex_groups[b.name].index for b in a.pose.bones if (lado + '_Front' in b.name or lado + '_Clav' in b.name) and b.name in o.vertex_groups}
        for v in o.data.vertices:
            k = min(1, max(0, ((o.matrix_world @ v.co).z - z0 * 0.93) / (z0 * 0.2)))
            for g, w in [(q.group, q.weight) for q in v.groups if q.group in gs]:
                if k: o.vertex_groups[g].add([v.index], w * (1 - k), 'REPLACE'); alvo.add([v.index], w * k, 'ADD')
N = 24; LADO = {'l_Hind': 0, 'l_Front': 0.25, 'r_Hind': 0.5, 'r_Front': 0.75}; DIAGONAL = {'l_Hind': 0, 'r_Front': 0, 'r_Hind': 0.5, 'l_Front': 0.5}
def onde(b): q = a.matrix_world @ b.head; return Vector((q.y, q.z)) # plano de lado: y (para trás) e z
def rumo(b, alvo_, filho): v = onde(filho) - onde(b); w = alvo_ - onde(b); return math.atan2(v.x * w.y - v.y * w.x, v.dot(w)) # giro em +x leva y para z
PATAS = {}
for pata in LADO:
    n = ('Hip', 'Knee1', 'Knee2', 'Ankle') if 'Hind' in pata else ('Hip', 'Knee', 'Ankle', 'Ball'); J = [acha(pata, q) for q in n]; PATAS[pata] = (J, [onde(b) for b in J])
alt = PATAS['l_Hind'][1][0].y; suave = lambda x: x * x * (3 - 2 * x) # metade do passo para cada lado do quadril
raiz = acha('ROOT'); print('alt', alt, {k: (round((v[1][0].x - v[1][3].x) / alt, 2), round(v[1][0].y / alt, 2)) for k, v in PATAS.items()})
CAO = 'cao' in sys.argv # cachorro não pisa como gato: corpo alto, perna quase esticada no apoio, passada aberta e solta, a cabeça acompanha
MODOS = (('passo', 0.62, LADO, alt * 0.88, 0.05, -0.024, 0.15), ('trote', 0.45, DIAGONAL, alt * 0.86, 0.045, -0.025, 0.17), ('galope', 0.3, {'l_Hind': 0, 'r_Hind': 0.92, 'l_Front': 0.62, 'r_Front': 0.44}, alt * 1.18, 0.05, 0, 0.32)) if CAO else (('passo', 0.64, LADO, alt * 0.98, 0.075, 0.014, 0.13), ('trote', 0.42, DIAGONAL, alt * 1.12, 0.085, -0.025, 0.15), ('galope', 0.27, {'l_Hind': 0, 'r_Hind': 0.95, 'l_Front': 0.58, 'r_Front': 0.47}, alt * 1.4, 0.06, 0, 0.32))
DOBRA = 0.8 if CAO else 1 # quanto o calcanhar e os dedos dobram
for nome_, APOIO, FASE, PASSADA, baixa, balanca, sobe in MODOS:
    ac = bpy.data.actions.new(nome_); ac.use_fake_user = True; a.animation_data.action = ac
    for f in range(N + 1):
        for b in a.pose.bones: b.matrix_basis = local[b.name]
        bpy.context.view_layer.update(); T = 2 * math.pi * f / N
        m = raiz.matrix.copy(); m.translation += Mw.inverted().to_3x3() @ Vector((0, 0, alt * (-baixa + (balanca * math.cos(2 * T) if nome_ != 'galope' else 0.07 * math.cos(2 * T - 4 * math.pi * 0.91))))) / a.matrix_world.to_scale().x; raiz.matrix = m; bpy.context.view_layer.update() # o corpo baixa um dedo e balança
        G = nome_ == 'galope'; gira(acha('Spine_02'), 0.0 if G else 0.03 * math.sin(T), (0, 0, 1)); C = 0 if G else 1.9 if CAO else 1; gira(acha('Neck_01'), 0.04 * C * math.sin(2 * T)); gira(acha('Neck_Top'), -0.03 * C * math.sin(2 * T))
        if G: # galope: encolhe (os pés de trás entram debaixo do corpo), empurra e estica; um instante todo no ar em cada ponta
            q = math.cos(T - 2 * math.pi * 0.95); K = 1 if CAO else 1.5 if q > 0 else 0.12; gira(raiz, -0.13 * K * q); gira(acha('Spine_02'), 0.2 * K * q); # o gato se encolhe muito; esticado, as costas ficam retas, sem vinco
            gira(acha('Neck_01'), 0.3 - 0.1 * q); gira(acha('Neck_Top'), -0.2)
        elif CAO: # (fotos e a aula da AnimSchool, enviadas pelo usuário) o quadril desce com as pernas abertas e gira com elas; o peito balança menos e ao contrário; a espinha serpenteia e a cabeça segue reta, mais baixa andando
            A, B = (0.075, 0.06) if nome_ == 'passo' else (0.03, 0.03); gira(raiz, -A * math.cos(T), (0, 0, 1)); gira(acha('Spine_02'), A * math.cos(T) + B * math.sin(T), (0, 0, 1)); gira(acha('Neck_01'), -B * math.sin(T), (0, 0, 1))
            if nome_ == 'passo': gira(acha('Spine_02'), -0.03 * math.cos(2 * T)); gira(acha('Neck_01'), 0.2); gira(acha('Neck_Top'), -0.1)
        else: # gato (aula da Rusty Animator, enviada pelo usuário): o quadril e o peito giram ao contrário e sobem alternados; o pescoço desfaz o giro e a cabeça fica firme
            A = 0.055 if nome_ == 'passo' else 0.03; gira(raiz, -A * math.cos(T), (0, 0, 1)); gira(acha('Spine_02'), 1.7 * A * math.cos(T), (0, 0, 1)); gira(acha('Neck_01'), -0.7 * A * math.cos(T), (0, 0, 1)); gira(raiz, 0.018 * math.cos(2 * T)); gira(acha('Neck_01'), -0.018 * math.cos(2 * T))
        if CAO and acha('Tail_01_02'): # quem anda leva o rabo atrás, na linha das costas; quem corre, mais alto (fotos do usuário)
            c, d = acha('Tail_01_02'), next(x for x in (acha('Tail6'), acha('Tail_01_05')) if x); v = onde(d) - onde(c); gira(c, {'passo': 0.05, 'trote': 0.3, 'galope': 0.45 + 0.12 * math.sin(T)}[nome_] - math.atan2(v.y, v.x))
        for k, n in enumerate(('Tail_01_02', 'Tail_01_03', 'Tail_01_04')):
            c = acha(n); c and gira(c, 0.13 * math.sin(T - k * 0.7), (0, 0, 1))
        for pata, fase in FASE.items():
            u = (f / N + fase) % 1; J, R = PATAS[pata]; tras = 'Hind' in pata; solta = 0.38 if tras and nome_ == 'trote' else 0.85 if CAO and tras else 0.55; punho = 1.15 if CAO and not tras else 0.5; h = PASSADA / 2; y0 = R[3].x + ((-alt * 0.06 if nome_ == 'trote' else 0) if tras else alt * 0.02)
            if CAO: y0 += 0.65 * (R[0].x + alt * (0.1 if tras else 0.0) - R[3].x) # a passada fica centrada debaixo do quadril e do ombro, e não atrás do corpo
            else: y0 += 0.45 * (R[0].x + alt * (0.08 if tras else 0.0) - R[3].x) + (-alt * 0.24 if G and tras else 0) # gato: passada longa e macia (fotos do usuário), a pata de trás entra debaixo da barriga
            if u < APOIO: # apoiada: anda para trás na velocidade do chão; no fim o calcanhar sobe e a ponta fica
                s = u / APOIO; dy, dz, calc = h * (2 * s - 1), 0, solta * suave(max(0, (s - 0.7) / 0.3)); pe = calc
            else: # no ar: sai da ponta, dobra, estica à frente e chega chata
                s = (u - APOIO) / (1 - APOIO); dy = h * math.cos(math.pi * s); dz = alt * sobe * (0.7 if CAO and tras else 1) * math.sin(math.pi * s ** 0.8) ; calc = solta * (1 - suave(min(1, s / 0.75))) + ((0.35 if nome_ == 'passo' else 0.12) if tras else punho) * math.sin(math.pi * min(1, s / 0.8)); pe = solta * (1 - suave(min(1, s / 0.55))) + (0.12 if tras and not CAO else punho if nome_ == 'passo' or not tras else 0.3) * math.sin(math.pi * min(1, s / 0.7))
            if G and not tras and u >= APOIO: # galope: cada pata da frente dobra só o bastante e logo se estica, buscando o chão à frente (nunca pendurada)
                s = (u - APOIO) / (1 - APOIO); dy = h * math.cos(math.pi * s ** 0.72); dz = alt * 0.3 * math.sin(math.pi * s ** 0.85); pe = calc = solta * (1 - suave(min(1, s / 0.3))) + 0.62 * math.sin(math.pi * min(1, s / 0.62))
            if tras and not CAO and u >= APOIO: s = (u - APOIO) / (1 - APOIO); pe = solta + (1.25 - solta) * suave(min(1, s / 0.3)) if s < 0.3 else 1.25 * (1 - suave(min(1, (s - 0.3) / 0.6))) # gato: a pata de trás sai mole, com os dedos apontados para trás, e só endireita ao chegar à frente
            calc *= DOBRA; pe *= DOBRA; ponta = alt * 0.1; b3 = Vector((y0 + dy, R[3].y + dz)) + Vector((-ponta * (1 - math.cos(pe)), ponta * math.sin(pe))) # gira em volta da ponta dos dedos
            v = R[2] - R[3]; g = -calc * (0.7 if tras else 1); v = Vector((v.x * math.cos(g) - v.y * math.sin(g), v.x * math.sin(g) + v.y * math.cos(g))) # a canela inclina para a frente quando o calcanhar sobe
            b2 = b3 + v; b0 = onde(J[0]); l1, l2 = (R[1] - R[0]).length, (R[2] - R[1]).length; d = b2 - b0; D = min(d.length, (l1 + l2) * 0.998)
            c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D); an = math.acos(max(-1, min(1, c))); lado = 1 if (R[1] - R[0]).x * (R[2] - R[0]).y - (R[1] - R[0]).y * (R[2] - R[0]).x > 0 else -1; t = math.atan2(d.y, d.x) - lado * an
            gira(J[0], rumo(J[0], b0 + Vector((math.cos(t), math.sin(t))) * l1, J[1])); gira(J[1], rumo(J[1], b2, J[2])); gira(J[2], rumo(J[2], b3, J[3]))
            # a pata: mesma inclinação de quando está parada, mais a do calcanhar
            q0 = Mw.to_3x3() @ base[J[3].name].to_3x3().normalized() @ Vector((0, 1, 0)); q1 = Mw.to_3x3() @ J[3].matrix.to_3x3().normalized() @ Vector((0, 1, 0)); gira(J[3], math.atan2(q1.y * q0.z - q1.z * q0.y, q1.y * q0.y + q1.z * q0.z) + pe)
        for b in a.pose.bones: b.keyframe_insert('rotation_quaternion', frame=f); b.keyframe_insert('location', frame=f); b.keyframe_insert('scale', frame=f)
bpy.ops.wm.save_as_mainfile(filepath=sai); print('ok', sai)

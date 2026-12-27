# O JOELHO DO LABRADOR: o modelo veio sem joelho atrás (a coxa e a canela eram um osso só). Usado por passo.py (andar) e poses.py (sentar, deitar).
import bpy
from mathutils import Vector as V
def poe_joelho(a): # chamar com o bicho na pose 'parado'; devolve se pôs
    M = a.matrix_world.copy(); Mi = M.inverted(); acha = lambda *p: next((b for b in a.pose.bones if all(k in b.name for k in p)), None); onde = lambda b: M @ b.head
    if not acha('BackLeg.L') or acha('Joelho'): return False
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
    bpy.ops.object.mode_set(mode='OBJECT'); bpy.context.view_layer.update(); return True

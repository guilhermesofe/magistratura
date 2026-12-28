# GATO LARANJA: o tornozelo de trás dobra até 60° no passo/trote/galope e a pata vira um gancho fino (usuário, 28/12). Amortece a dobra.
#   python3 scripts/gato-tornozelo.py ENTRADA-p.blend SAIDA.blend [fator=0.35]
import bpy, sys
from mathutils import Quaternion
arq, saida, *r = sys.argv[1:]; k = float(r[0]) if r else 0.35; bpy.ops.wm.open_mainfile(filepath=arq)
for n in ('passo', 'trote', 'galope'):
    ac = bpy.data.actions[n]; fcs = {}
    for fc in ac.layers[0].strips[0].channelbags[0].fcurves:
        if 'HindLeg_Ankle' in fc.data_path and 'rotation_quaternion' in fc.data_path: fcs.setdefault(fc.data_path, {})[fc.array_index] = fc
    for dp, c in fcs.items():
        if len(c) < 4: continue
        for i in range(len(c[0].keyframe_points)):
            f = c[0].keyframe_points[i].co.x; q = Quaternion([c[j].evaluate(f) for j in range(4)]); ax, an = q.to_axis_angle(); q2 = Quaternion(ax, an * k)
            for j in range(4): c[j].keyframe_points[i].co.y = q2[j]; c[j].keyframe_points[i].handle_left.y = q2[j]; c[j].keyframe_points[i].handle_right.y = q2[j]
        for j in range(4): c[j].update()
    print('AJUSTADO', n, list(fcs))
a = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); p = bpy.data.actions['parado']; a.animation_data.action = p; a.animation_data.action_slot = p.slots[0]
bpy.ops.wm.save_as_mainfile(filepath=saida)

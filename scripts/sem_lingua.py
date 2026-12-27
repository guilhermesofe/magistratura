# O labrador veio com uma língua vermelha solta dentro da boca: sai, porque a que aparece no app é a de src/lingua.ts (senão ficam duas, uma sobre a outra).
#   python3 scripts/sem_lingua.py labP.blend      (depois do pelo.py; grava no mesmo arquivo)
import bpy, bmesh, sys
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); o = bpy.data.objects['Object_0']; b = bmesh.new(); b.from_mesh(o.data); visto, sai = set(), []
lugar = {}; [lugar.setdefault(tuple(round(c, 5) for c in v.co), []).append(v) for v in b.verts] # a malha vem aberta nas emendas da foto
for v0 in b.verts:
    if v0 in visto: continue
    ilha, fila = [], [v0]; visto.add(v0)
    while fila:
        v = fila.pop(); ilha.append(v)
        for w in lugar[tuple(round(c, 5) for c in v.co)] + [e.other_vert(v) for e in v.link_edges]:
            if w not in visto: visto.add(w); fila.append(w)
    P = [o.matrix_world @ v.co for v in ilha]
    if max(p.y for p in P) < -1.9 and min(p.z for p in P) > 1.9 and max(abs(p.x) for p in P) < 0.2: sai += ilha
print('língua:', len(sai), 'pontos'); bmesh.ops.delete(b, geom=sai, context='VERTS'); b.to_mesh(o.data); b.free(); bpy.ops.wm.save_as_mainfile(filepath=sys.argv[1])

# Bateria de posições do refletor em U (modelo de 30 cm): base no chão, corpo virado, base na parede, base inclinada.
import bpy, math, sys
from mathutils import Vector, Matrix
COR=sys.argv[-1]
ARQ=f"/home/user/magistratura/public/modelos/iluminacao/refletor-led/refletor-led-u-{COR}-30cm.glb"
E0=math.radians(35)
casos=[  # nome, giro do conjunto (base), elevação da tela (graus, a partir de +X do refletor), superfície
 ("chao-15", Matrix.Identity(4), 15, "chao"),
 ("chao-35", Matrix.Identity(4), 35, "chao"),
 ("chao-70", Matrix.Identity(4), 70, "chao"),
 ("virado-35", Matrix.Identity(4), 145, "chao"),                     # corpo girado para o outro lado do U
 ("parede-sobe-30", Matrix.Rotation(math.radians(90),4,"Y"), 90+30, "parede"),    # base na parede, tela para cima
 ("parede-desce-30", Matrix.Rotation(math.radians(90),4,"Y"), 90-30, "parede"),   # base na parede, tela para baixo
 ("inclinada-30", Matrix.Rotation(math.radians(-30),4,"Y"), 35+30, "inclinada"),  # base numa rampa de 30°, tela a 35°
 ("teto", Matrix.Rotation(math.radians(180),4,"Y"), 180+45, "teto"),               # base no teto, tela para baixo
]
for nome,G,el,sup in casos:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=ARQ)
    su=[o for o in bpy.data.objects if o.name.startswith("refletor_suporte")][0]; co=[o for o in bpy.data.objects if o.name.startswith("refletor_corpo")][0]
    co.parent=None; H=co.matrix_world.translation.copy()
    su.matrix_world=G; co.matrix_world=G@Matrix.Translation(H)@Matrix.Rotation(-math.radians(el)+E0,4,"Y")
    # superfície onde a base apoia
    if sup=="chao": loc,rot,esc=(0,0,-0.01),(0,0,0),(1.2,1.2,0.02)
    elif sup=="parede": loc,rot,esc=(0,0,-0.01),(0,0,0),(1.2,1.2,0.02)
    elif sup=="inclinada": loc,rot,esc=(0,0,-0.01),(0,0,0),(1.2,1.2,0.02)
    else: loc,rot,esc=(0,0,-0.01),(0,0,0),(1.2,1.2,0.02)
    bpy.ops.mesh.primitive_cube_add(size=1); s=bpy.context.object
    s.matrix_world=G@Matrix.Translation(Vector(loc))@Matrix.Diagonal((esc[0],esc[1],esc[2],1))
    m=bpy.data.materials.new("m"); m.use_nodes=True; m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value=(0.72,0.66,0.56,1); s.data.materials.append(m)
    sc=bpy.context.scene; sc.render.engine="CYCLES"; sc.cycles.samples=20; sc.cycles.device="CPU"; sc.render.resolution_x=420; sc.render.resolution_y=360
    w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(0.55,0.58,0.62,1)
    sol=bpy.data.objects.new("sol",bpy.data.lights.new("sol","SUN")); sc.collection.objects.link(sol); sol.data.energy=3; sol.rotation_euler=(0.7,0.2,0.9)
    cam=bpy.data.objects.new("cam",bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera=cam; cam.data.lens=45
    alvo=G@Vector((0,0,0.15))
    cam.location=alvo+Vector((0.9,1.1,-0.45 if sup=='teto' else 0.45)); cam.rotation_euler=(alvo-cam.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=f"pos-{COR}-{nome}.png"; bpy.ops.render.render(write_still=True)

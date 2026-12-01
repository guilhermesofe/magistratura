# Refletor (30 cm) preso no teto: virado para baixo e para os lados, em várias direções. Sala 4 x 4 x 2,8 m.
import bpy, sys, math
from mathutils import Vector, Matrix
sys.path.append("/home/user/magistratura/ferramentas/galeria/refletores")
import importlib, refletor_lib
casos=[
 ("reto para baixo",            (0,0,2.8),   (0,0,0),        "deitado"),
 ("para baixo, 45° à esquerda", (0,0,2.8),   (-2.0,0,0.8),   "deitado"),
 ("para baixo, 45° à direita",  (0,0,2.8),   (2.0,0,0.8),    "deitado"),
 ("para a parede do fundo",     (0,-0.8,2.8),(0,2.0,1.4),    "deitado"),
 ("rente ao teto (lavando o teto)",(0,-1.6,2.8),(0,2.0,2.7), "deitado"),
 ("em pé, foco estreito no chão",(0.8,0,2.8),(-1.2,0.6,0),   "em-pe"),
]
for i,(nome,pos,alvo,fmt) in enumerate(casos):
    importlib.reload(refletor_lib)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    def placa(loc,esc,cor=(0.78,0.76,0.72,1)):
        bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.matrix_world=Matrix.Translation(loc)@Matrix.Diagonal((*esc,1))
        m=bpy.data.materials.new("m"); m.use_nodes=True; m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value=cor; o.data.materials.append(m)
    placa((0,0,-0.01),(4,4,0.02)); placa((0,2,1.4),(4,0.02,2.8)); placa((-2,0,1.4),(0.02,4,2.8)); placa((2,0,1.4),(0.02,4,2.8)); placa((0,0,2.81),(4,4,0.02))
    su,co,luz,e=refletor_lib.colocar(pos,(0,0,-1),alvo,fmt,"preto","30cm",luz_w=250,nome="r")
    refletor_lib.limpar_modelos()
    luz.data.spot_blend=0.35
    sc=bpy.context.scene; sc.render.engine="CYCLES"; sc.cycles.samples=32; sc.cycles.device="CPU"; sc.render.resolution_x=560; sc.render.resolution_y=420
    w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(0.4,0.42,0.46,1); w.node_tree.nodes["Background"].inputs[1].default_value=0.25
    cam=bpy.data.objects.new("cam",bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera=cam; cam.data.lens=16
    cam.location=Vector((1.6,-1.95,1.2)); cam.rotation_euler=(Vector((-0.3,0.6,1.5))-cam.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=f"teto-{i}.png"; bpy.ops.render.render(write_still=True)
    print(nome, "báscula", round(e))

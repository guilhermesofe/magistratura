import bpy, sys, math
from mathutils import Vector, Matrix
sys.path.append("/home/user/magistratura/ferramentas/galeria/refletores")
from refletor_lib import colocar, limpar_modelos
bpy.ops.wm.read_factory_settings(use_empty=True)
# salinha 3 x 3 x 2,6 m (chão, parede do fundo, teto aberto em corte) e um "quadro" na parede da esquerda como alvo
def placa(loc,esc,cor=(0.75,0.72,0.66,1)):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.matrix_world=Matrix.Translation(loc)@Matrix.Diagonal((*esc,1))
    m=bpy.data.materials.new("m"); m.use_nodes=True; m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value=cor; o.data.materials.append(m)
placa((0,0,-0.01),(3,3,0.02)); placa((0,1.5,1.3),(3,0.02,2.6)); placa((-1.5,0,1.3),(0.02,3,2.6)); placa((0,0,2.61),(3,3,0.02))
placa((-1.48,0.3,1.4),(0.02,0.8,0.6),(0.2,0.25,0.5,1))     # quadro (alvo)
alvo=(-1.47,0.3,1.4)
print(colocar((0.6,-0.4,0),(0,0,1),alvo,"deitado","preto","30cm",nome="chao")[3])
print(colocar((0.9,1.49,1.6),(0,-1,0),alvo,"em-pe","branco","30cm",nome="parede")[3])
print(colocar((0.5,0.6,2.6),(0,0,-1),alvo,"deitado","branco","30cm",nome="teto")[3])
limpar_modelos()
sc=bpy.context.scene; sc.render.engine="CYCLES"; sc.cycles.samples=24; sc.cycles.device="CPU"; sc.render.resolution_x=900; sc.render.resolution_y=650
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(0.5,0.52,0.56,1); w.node_tree.nodes["Background"].inputs[1].default_value=0.5
cam=bpy.data.objects.new("cam",bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera=cam; cam.data.lens=18
cam.location=Vector((1.45,-1.45,1.5)); cam.rotation_euler=(Vector((-0.3,0.4,1.1))-cam.location).to_track_quat('-Z','Y').to_euler()
for o in bpy.data.objects:
    if o.type=="LIGHT": o.data.energy=60
sc.render.filepath="lib-teste.png"; bpy.ops.render.render(write_still=True)

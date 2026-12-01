# Foto em alta projetada sobre o escaneamento 3D (01/12)

Para trechos do teto embaçados no escaneamento: a forma 3D fica, só a textura vira a foto em alta.
1. Vista frontal sem perspectiva da região (`../buracos/vista_frontal.py`, 1 px = 1 mm).
2. `projetar.py` (bpy 5.3 + opencv): pontos em comum vista × foto (SIFT) → pontos 3D no escaneamento → câmera da foto
   (PnP, focal testada) → cor/brilho/temperatura da foto igualados ao escaneamento na região (Lab) → as faces da região
   que a foto enxerga recebem a foto (UV = projeção) num material `portal_foto_*` (sem iluminação, via `gt/unlit.mjs`).
   Uso: `projetar.py -- <foto> <vista.png> <y0 da vista> <z topo> <x do plano> "<y0,y1,z0,z1;...>" <material> <saída.glb>`
Feito: putti de GEMINI e de CANCER (oeste) com `Detail_of_the_Galerie_d'Apollon_(23).jpg` (3645 px): câmera com erro
mediano de 2,2 px, 1.347 faces. `2026-12-01-putti-gemini-cancer.jpg`. No PC: rodar sobre o .blend em vez do .glb.

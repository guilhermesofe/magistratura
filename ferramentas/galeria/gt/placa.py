# Placa de legenda de museu (padrão de todas as galerias): do tamanho do texto, letra grande.
# uso: python3 placa.py saida.jpg "Autor" "Local, nasc. – morte" "Título original" "Tradução" "Data" "Material e dimensões" "Onde está o original"
import sys
from PIL import Image, ImageDraw, ImageFont
saida, autor, vida, tit, trad, data, mat, onde = sys.argv[1:9]
L = '/usr/share/fonts/truetype/liberation/LiberationSerif-'
f = lambda s, b=False, i=False: ImageFont.truetype(L + ('Bold' if b else 'Italic' if i else 'Regular') + '.ttf', s)
linhas = [(autor, f(64, True), (25, 25, 25)), (vida, f(42), (85, 85, 85)), None, (tit, f(72, i=True), (25, 25, 25)), (trad, f(46), (60, 60, 60)), None,
          (data, f(44), (60, 60, 60)), (mat, f(44), (60, 60, 60)), (onde, f(44), (60, 60, 60)), None, ("Reprodução digital", f(38, i=True), (110, 110, 110))]
M = 56; t = ImageDraw.Draw(Image.new('RGB', (10, 10)))
W = max(t.textlength(l[0], font=l[1]) for l in linhas if l) + 2 * M
H = M * 2 + sum((l[1].size + 14) if l else 22 for l in linhas)
im = Image.new('RGB', (int(W), int(H)), (246, 243, 236)); d = ImageDraw.Draw(im); y = M
for l in linhas:
    if not l: y += 22; continue
    d.text((M, y), l[0], font=l[1], fill=l[2]); y += l[1].size + 14
im.save(saida, quality=92); print(im.size)

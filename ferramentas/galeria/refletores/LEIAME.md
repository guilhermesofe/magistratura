# Refletores na cornija e volta da Liberdade (Pavilhão II) — 01/12

Pedido do usuário: refletores pequenos e brancos (modelo `public/modelos/iluminacao/refletor-led/`) em cima da cornija,
virados para a abóbada como na Galerie d'Apollon, com luz fraca ("não pode atrapalhar"); e a Liberdade de Delacroix de volta.

- `acrescimos.py` (bpy 5.3): junta o refletor do arquivo original, pinta de branco, lente com brilho fraco (emissão 0,6), 5 cm.
- `montar.py`: no modelo novo (6f9afad, descomprimido com `gt/descomprime.mjs`) procura lugar livre na cornija (cota 2,879)
  e põe o suporte reto, corpo virado para o teto; tira a Liberdade do modelo anterior e a encosta na parede oeste nova
  (x −4,988 → −5,15). Gera `acrescimos.glb` (19 refletores + Liberdade).
- Problema visto: a beirada do teto escaneado cobre a parte de cima da cornija; os refletores ficam escondidos de quem está no chão,
  e em 5 pontos do lado oeste não há espaço nenhum.
- A luz de verdade sobre a abóbada só aparece depois de assar (bake) no PC.

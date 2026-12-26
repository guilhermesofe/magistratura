# Esferas dos conceitos: modelos enviados pelo usuário (26/12)

- `esfera-vidro.glb`: a esfera de vidro limpo, referência do visual. As outras (preta, lilás, azul leitosa, fumê e a "Glass Sphere" opaca) saíram a pedido dele: "exclua os modelos que não forem totalmente translúcidos".
- `ampulheta-original.glb`: o modelo inteiro. O app usa a versão leve `galerias/salas/ampulheta.glb` (`scripts/ampulheta.py`).

No app o vidro é refeito em `src/esferas.ts`: mesma aparência, sem redesenhar a sala por trás (o material do modelo pesa). Regras em `public/galerias/REGRAS.md`.

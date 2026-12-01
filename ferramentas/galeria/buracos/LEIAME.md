# Caça-buracos da galeria (01/12)

Fundo do mundo em magenta: onde o modelo tem furo, aparece magenta.

- `serv.mjs <pasta>`: serve o repositório e `ver.html` na porta 8766.
- `tirar.cjs '[["nome", x, z, yaw, pitch, fov, alturaOlho]]' "?f=/novo.glb&bg=%23ff00ff&so=teto_apollon"`: tira fotos (Playwright).
  `f` = arquivo .glb; `bg` = cor do fundo; `so` = mostra só as malhas cujo nome casa com a expressão.
- Os .glb comprimidos (meshopt) abrem no Blender depois de `node ../gt/descomprime.mjs entrada.glb saida.glb`.

Resultados de 01/12 (modelo do commit 6f9afad, não publicado):
- `2026-12-01-teto.jpg`: só o teto escaneado; amarelo = furos na beirada da abóbada, junto à cornija (os dois lados, entre medalhões e esculturas) e um recorte retangular grande no lado oeste. O fundo que tampava esses furos (`portal_teto_apollon_fundo`) sumiu no modelo novo.
- `2026-12-01-paredes.jpg`: amarelo = frestas novas ao lado dos batentes das janelas/portas (a parede alargada não encosta no batente).
- `lado-*.jpg`: anterior (esquerda) × novo (direita).

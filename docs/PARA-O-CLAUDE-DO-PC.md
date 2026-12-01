# Para o Claude do PC: Pavilhão II (01/12, sessão na nuvem)

Leia antes `docs/PASSAGEM.md` e `ferramentas/galeria/PROXIMO-GLB.md`. Branch `ccr-b5a87aa4-n1fyc3`. Faça `git pull` e `git lfs pull`.

## 1. Atenção: provavelmente o bake usou o teto ANTIGO
O bake de 30/11→01/12 (2h48) foi feito em `acervo/galerias/constitucional/trabalho/galeria-v4.blend`. O `.glb` gerado
(commit 6f9afad) **voltou a ter os furos do teto** que vocês já tinham resolvido aí no PC. O usuário acha que esse
`galeria-v4.blend` é de **antes** das correções. Antes de qualquer coisa:
- descubra qual `.blend` tem os furos tampados (e as outras correções) e use **esse** como base;
- confira com as fotos `ferramentas/galeria/buracos/2026-12-01-furo-folha-01..07.jpg` (27 furos numerados, com posição e
  tamanho em `2026-12-01-furos-numerados.json`): todos ficam logo acima da cornija (cota 3,0–3,3), embaixo dos medalhões.
- O `.glb` de 6f9afad **não foi publicado**: o anterior voltou para `public/galerias/constitucional-1.glb`.

## 2. O que fizemos na nuvem (Blender 5.3 via `pip install bpy`)
- **Vistoria** (`ferramentas/galeria/buracos/`): fundo magenta mostra furos; `achar_furos.py` acha as bordas abertas
  do `portal_teto_apollon`. Também achamos: frestas novas ao lado dos batentes das janelas/portas (sala alargada).
- **O que sumiu no .glb novo** (comparado com o anterior): a Liberdade de Delacroix com a moldura
  (`sculpture.200.tela/.moldura`), `sculpture.800.tela`, os refletores PAR do chão, `spot_quadro_0-2`,
  `portal_teto_apollon_fundo` (o fundo que tampava os furos) e a tampa do corte. Causa provável: o bake rodou sem
  `extras.py`/`anexo.py` antes e sem `troca.mjs`/`tampa.mjs` depois (ver `parte.sh`).
- **Cornija preta e branca**: os materiais `Ouro_envelhecido*`, `Ouro_fosco_bolo*`, `Pintura_marfim*` chegam no `.glb`
  como branco puro metálico (o dourado era procedural e se perde na exportação). O usuário quer a cornija **dourada e
  do mesmo tom do dourado do teto**. Medido no teto (`gt/ouro_do_teto.mjs`): sRGB **149,114,70** (médio),
  174,132,86 (realce), 133,96,52 (sombra). Correção depois do bake: `node cornija_fosca.mjs $P $P` (já no
  PROXIMO-GLB.md; `K_OURO` padrão 1,9 calibrado no visualizador). Melhor ainda: no Blender, dar essas cores à cornija
  (ou assar a cor dela) para não depender do pós-processo.
- **Liberdade de volta**: tirada do `.glb` anterior e encostada na parede oeste nova (x −4,988 → −5,15), em
  `public/modelos/obras/pavilhao-2/acrescimos-pav2.glb`.
- **Refletores como os originais do Louvre** (aprovados pelo usuário): modelo `public/modelos/iluminacao/refletor-led/`
  (original + versão branca de 5 cm feita por `ferramentas/galeria/refletores/refletor_em_pe.py`): **base do U inteira
  sobre a beirada, braços retos, tela de LED inclinada 35° para a sala/abóbada**. O movimento da tela sobre o U é
  **em báscula**: ela só gira em volta do parafuso da dobradiça (eixo horizontal, ao longo da parede); a base e os braços
  não se mexem. O ângulo depende de **para onde o usuário quer a luz**: o modelo tem duas peças (`refletor_suporte`, fixo, e
  `refletor_corpo`, com origem na dobradiça) e `refletores_originais.py` calcula a báscula de cada um pela variável
  `MIRA`: `abobada` (padrão, centro da abóbada acima), `oposto` (parede da frente, 1 m acima da cornija), um ângulo
  (ex.: `MIRA=40`) ou um ponto `x,y,z`. Pergunte ao usuário onde ele quer a luz antes do bake.
  Foto: `ferramentas/galeria/refletores/2026-12-01-bascula.jpg` (15°, 35°, 70°). Ficam na beirada em cima da cornija,
  na frente da base marfim, 3 por medalhão (lado de fora do medalhão, logo depois da plaquinha do mês, e entre os
  cativos), como na foto `public/modelos/obras/pavilhao-2/cornija/Medalhão_junho_Galeria_de_Apolo_Gervaise_Jacques.jpg`.
  Luz spot **fraca** (1,5 W cada, `REFLETOR_W`), o usuário pediu que não atrapalhe.
  Fotos: `ferramentas/galeria/refletores/2026-12-01-refletor-em-pe.jpg` e `...-refletores-no-lugar-dos-originais.jpg`.

## 3. O que precisa ser feito no PC (nesta ordem)
1. Abrir o `.blend` **com os furos já tampados** (ver item 1). Conferir as frestas dos batentes e o fundo do teto.
2. `blender -b <esse>.blend -P ferramentas/galeria/refletores/aplicar_no_blend.py` → põe a Liberdade (salva `...-v5.blend`).
3. `blender -b <...-v5>.blend -P ferramentas/galeria/refletores/refletores_originais.py` → tira os refletores
   anteriores e põe os 3 por medalhão com luz fraca (salva `...-refletores.blend`). **Confira no 3D** a lista
   `MEDALHOES` (y dos 12 medalhões e o lado dos cativos): foram estimados na nuvem pelos furos; o de junho (oeste
   y = 1,56) foi conferido com a foto. Na nuvem, 2 pontos do oeste ficaram sem apoio livre (o script avisa).
4. Rodar `extras.py`/`anexo.py` se ainda faltar o que eles põem (`sculpture.800.tela`, `spot_quadro_*`, refletores
   do Moisés etc.) — sem duplicar o que já existe.
5. Mostrar ao usuário as fotos de cada mudança **antes** do bake (regra dele: obra por obra, lado a lado).
6. Bake com o `.blend` final, depois os passos do `PROXIMO-GLB.md` (inclui `cornija_fosca.mjs`).
7. Conferir com `ferramentas/galeria/buracos/` (magenta) e comparar lado a lado com o anterior antes de subir.
8. Atualizar `docs/PASSAGEM.md`, commit e push na mesma branch, sem force push.

## 4. Na nuvem, só para referência
- Peça de teste do Furo 1 (`ferramentas/galeria/buracos/furo01/`): **não usar** se aí os furos já estão resolvidos.
